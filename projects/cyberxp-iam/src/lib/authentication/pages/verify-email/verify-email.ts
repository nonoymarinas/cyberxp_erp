import { Location, ViewportScroller } from '@angular/common';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, isDevMode, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { IAM_CONFIG } from '../../../configuration/iam-config.token';
import { PrivacyPolicy } from '../../../legal/privacy-policy/privacy-policy';
import { TermsOfService } from '../../../legal/terms-of-service/terms-of-service';
import {
  CxpButton, CxpIconAuthorization, CxpIconContact, CxpIconCyberxpApp,
  CxpInputCheckbox, CxpInputText,
} from 'cyberxp-ui';

type VerificationResult =
  | 'VERIFIED' | 'ALREADY_VERIFIED' | 'INVALID' | 'EXPIRED' | 'REGISTRATION_CLOSED';
type VerificationState = VerificationResult | 'READY' | 'LOADING' | 'UNAVAILABLE' | 'INSPECTING' | 'INSPECTION_FAILED';
type ReviewOutcome = 'VERIFIED' | 'ADMINISTRATIVE_REVIEW_REQUIRED' | 'ALREADY_COMPLETED'
  | 'INVALID' | 'EXPIRED' | 'REGISTRATION_CLOSED';
const reviewFields = [
  { key: 'subscriberName', label: 'Subscriber name', limit: 200, required: true },
  { key: 'representativeFirstName', label: 'Representative first name', limit: 100, required: true },
  { key: 'representativeMiddleName', label: 'Representative middle name', limit: 100, required: false },
  { key: 'representativeLastName', label: 'Representative last name', limit: 100, required: true },
  { key: 'representativeDesignation', label: 'Representative designation', limit: 150, required: false },
] as const;
type ReviewField = typeof reviewFields[number]['key'];
type ReviewEdits = Record<ReviewField, string>;
interface RegistrationReview extends ReviewEdits {
  registrationReference: string;
  subscriberType: string;
  planName: string;
  ownerName: string;
  maskedEmail: string;
  username?: string;
  verificationStatus: string;
  version: string;
}

interface ReviewSubmission {
  outcome?: ReviewOutcome | 'CORRECTION_REQUIRED';
  reviewSession?: string;
  version?: string;
  emailVerified?: boolean;
  fieldErrors?: Partial<Record<ReviewField, string>>;
}

@Component({
  standalone: true,
  imports: [CxpButton, CxpIconAuthorization, CxpIconContact, CxpIconCyberxpApp,
    CxpInputCheckbox, CxpInputText, FormsModule,
    PrivacyPolicy, TermsOfService],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.css',
})
export class VerifyEmail {
  readonly copyrightYear = new Date().getFullYear();
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly destroyRef = inject(DestroyRef);
  private readonly origin = inject(IAM_CONFIG).apiBaseUrl.replace(/\/+$/, '');
  private readonly endpoint = this.origin + '/api/v1/public/subscriber-registrations/email-verification';
  private readonly route = inject(ActivatedRoute).snapshot;
  readonly legalPage = signal<'privacy' | 'terms' | null>(null);
  private readonly viewport = inject(ViewportScroller);
  private readonly fragment = this.route.fragment ?? '';
  readonly reviewPreview = isDevMode() && typeof window !== 'undefined'
    && window.location.hostname === 'localhost'
    && !this.fragment && this.route.queryParamMap.get('preview') === 'review';
  private token = new URLSearchParams(this.fragment).get('token');
  private reviewSession: string | null = null;
  readonly accuracyConfirmed = signal(false);
  readonly mailboxVerified = signal(false);
  readonly fieldErrors = signal<Partial<Record<ReviewField, string>>>({});
  readonly reviewFields = reviewFields;
  readonly review = signal<RegistrationReview | null>(null);
  readonly reviewEdits = signal<ReviewEdits | null>(null);
  readonly editingReview = signal(false);
  readonly submittingReview = signal(false);
  readonly reviewError = signal<string | null>(null);
  readonly reviewOutcome = signal<ReviewOutcome | null>(null);
  readonly reviewValid = computed(() => {
    const edits = this.reviewEdits();
    return !!edits && reviewFields.every(field => {
      const length = edits[field.key].trim().length;
      return length <= field.limit && (!field.required || length > 0);
    });
  });
  readonly state = signal<VerificationState>(
    this.token && /^[0-9a-fA-F]{64}$/.test(this.token) ? 'INSPECTING' : 'INVALID',
  );

  constructor() {
    if (this.reviewPreview) {
      const sample: RegistrationReview = {
        registrationReference: 'CXP-SUB-REG-2026-000001 (preview)',
        subscriberType: 'Individual',
        planName: 'Free',
        ownerName: 'Jordan Reyes',
        maskedEmail: 'j•••••@example.invalid',
        username: 'jordan.reyes',
        verificationStatus: 'Pending',
        version: '',
        subscriberName: 'Jordan Reyes',
        representativeFirstName: 'Jordan',
        representativeMiddleName: '',
        representativeLastName: 'Reyes',
        representativeDesignation: 'Owner',
      };
      this.review.set(sample);
      this.reviewEdits.set(sample);
      return;
    }
    if (this.fragment) {
      inject(Location).replaceState('/verify-email');
    }
    if (this.state() === 'INSPECTING') this.inspect();
  }

  showLegalPage(page: 'privacy' | 'terms' | null): void {
    this.legalPage.set(page);
    this.viewport.scrollToPosition([0, 0]);
  }

  inspect(): void {
    const token = this.token;
    if (!token) return;

    this.state.set('INSPECTING');
    this.http.post<{ data?: { outcome?: VerificationResult | 'READY'; review?: RegistrationReview } }>(
      this.endpoint + '/review/inspect', { token },
    ).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => {
        const data = response.data;
        if (data?.outcome === 'READY' && data.review) {
          this.review.set(data.review);
          this.reviewEdits.set(data.review);
          this.state.set('READY');
        } else if (data?.outcome === 'ALREADY_VERIFIED' || data?.outcome === 'INVALID'
            || data?.outcome === 'EXPIRED' || data?.outcome === 'REGISTRATION_CLOSED') {
          this.state.set(data.outcome);
          this.token = null;
        } else {
          this.state.set('INSPECTION_FAILED');
        }
      },
      error: () => this.state.set('INSPECTION_FAILED'),
    });
  }

  confirm(): void {
    const state = this.state();
    const token = this.token;
    if ((state !== 'READY' && state !== 'UNAVAILABLE') || !token) {
      return;
    }

    this.state.set('LOADING');
    this.http.post<{ data?: {
      outcome?: VerificationResult;
      reviewSession?: string;
      review?: RegistrationReview;
    } }>(
      this.endpoint + '/confirm',
      { token },
    ).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        switch (result.data?.outcome) {
          case 'VERIFIED':
          case 'ALREADY_VERIFIED':
          case 'INVALID':
          case 'EXPIRED':
          case 'REGISTRATION_CLOSED':
            this.state.set(result.data.outcome);
            this.token = null;
            if (result.data.outcome === 'VERIFIED' && result.data.reviewSession && result.data.review) {
              this.reviewSession = result.data.reviewSession;
              this.review.set(result.data.review);
              this.reviewEdits.set(result.data.review);
            }
            break;
          default:
            this.state.set('UNAVAILABLE');
        }
      },
      error: () => this.state.set('UNAVAILABLE'),
    });
  }

  changeReviewField(key: ReviewField, value: string): void {
    this.reviewEdits.update(edits => edits ? { ...edits, [key]: value } : null);
    this.fieldErrors.update(errors => ({ ...errors, [key]: undefined }));
    this.accuracyConfirmed.set(false);
  }

  submitReview(): void {
    const review = this.review();
    const edits = this.reviewEdits();
    const reviewSession = this.reviewSession;
    const token = this.token;
    if (!review || !edits || (!token && !reviewSession) || !this.reviewValid() || !this.accuracyConfirmed() ||
        this.submittingReview() || this.editingReview()) return;

    const changes = Object.fromEntries(reviewFields.map(({ key }) => [key, edits[key].trim()]));
    this.submittingReview.set(true);
    this.reviewError.set(null);
    this.fieldErrors.set({});
    this.http.post<{ data?: ReviewSubmission }>(
      this.endpoint + '/review/submit',
      { ...(reviewSession ? { reviewSession } : { token }), version: review.version, changes, confirmed: true },
    ).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: result => {
        this.submittingReview.set(false);
        const data = result.data;
        if (data?.emailVerified === true) this.mailboxVerified.set(true);
        switch (data?.outcome) {
          case 'CORRECTION_REQUIRED':
            if (data.reviewSession) {
              this.reviewSession = data.reviewSession;
              this.token = null;
            }
            if (data.version) this.review.set({ ...review, version: data.version });
            this.fieldErrors.set(data.fieldErrors ?? {});
            this.editingReview.set(true);
            this.accuracyConfirmed.set(false);
            this.reviewError.set('Correction required. Check the highlighted details and submit again.');
            break;
          case 'VERIFIED':
          case 'ADMINISTRATIVE_REVIEW_REQUIRED':
          case 'ALREADY_COMPLETED':
          case 'INVALID':
          case 'EXPIRED':
          case 'REGISTRATION_CLOSED':
            this.reviewOutcome.set(data.outcome);
            this.reviewSession = null;
            this.token = null;
            this.review.set(null);
            this.reviewEdits.set(null);
            break;
          default:
            this.reviewError.set('We could not confirm that your review was saved.');
        }
      },
      error: () => {
        this.submittingReview.set(false);
        this.reviewError.set('We could not confirm that your review was saved. Check the registration status before trying again.');
      },
    });
  }
}
