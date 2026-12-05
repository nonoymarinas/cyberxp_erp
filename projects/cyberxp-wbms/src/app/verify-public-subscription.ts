import { describeSubscriberMfa } from 'cyberxp-iam';
import { Component, computed, inject, isDevMode, OnInit, signal } from '@angular/core';
import { CxpButton, CxpDisplayValue, CxpLabelField, CxpIconDocumentRequirements, CxpIconLockNav, CxpIconMySecurity, CxpIconDashboard } from 'cyberxp-ui';
import { PublicSubscriptionApi, VerificationDetails } from './public-subscription-api';

@Component({
  selector: 'app-verify-public-subscription',
  imports: [CxpButton, CxpDisplayValue, CxpLabelField, CxpIconDocumentRequirements, CxpIconLockNav, CxpIconMySecurity, CxpIconDashboard],
  templateUrl: './verify-public-subscription.html',
  styleUrls: ['./subscription-layout.css', './verify-public-subscription.css'],
})
export class VerifyPublicSubscription implements OnInit {
  private readonly api = inject(PublicSubscriptionApi);
  readonly guidance = computed(() => describeSubscriberMfa(this.review()?.authenticationGuidance));
  readonly preview = isDevMode() && location.hostname === 'localhost' && location.port === '4249'
    ? new URLSearchParams(location.search).get('preview') : null;
  private token = '';
  readonly review = signal<VerificationDetails | null>(null);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly verified = signal(false);
  readonly error = signal('');

  async ngOnInit(): Promise<void> {
    if (this.preview === 'optional' || this.preview === 'required') {
      const required = this.preview === 'required';
      this.review.set({
        reference: 'CXP-SUB-REG-2026-000001',
        maskedEmail: 's***@example.invalid',
        authenticationGuidance: {
          mfaRequired: required,
          mfaEnrolled: false,
          nextAuthenticationAction: required ? 'MFA_ENROLLMENT_REQUIRED' : 'CREATE_PASSWORD',
        },
      });
      this.loading.set(false);
      return;
    }
    this.token = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '';
    if (window.location.hash) history.replaceState(history.state, '', window.location.pathname + window.location.search);
    try {
      if (!/^[a-fA-F0-9]{64}$/.test(this.token)) {
        this.error.set('This verification link is unavailable.');
        return;
      }
      this.review.set(await this.api.details(this.token));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to load the verification link.');
    } finally {
      this.loading.set(false);
    }
  }

  async verifyEmail(): Promise<void> {
    if (!this.review() || !this.token || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const result = await this.api.confirmMailbox(this.token);
      this.token = '';
      this.review.set(null);
      const atms = location.origin === 'https://www-staging.cyberxp.ai'
        ? 'https://atms-staging.cyberxp.ai'
        : isDevMode() && location.hostname === 'localhost' ? 'https://localhost:4248' : null;
      if (result.outcome === 'ACTIVATION_REQUIRED' && atms && result.activationGrant
        && /^[a-fA-F0-9]{64}$/.test(result.activationGrant)) {
        location.replace(new URL('/create-password#activation=' + result.activationGrant, atms));
        return;
      }
      if (result.outcome === 'EXISTING_ACCOUNT' && atms) {
        location.replace(atms);
        return;
      }
      if (result.outcome === 'OWNERSHIP_REVIEW_REQUIRED') {
        this.error.set('Your email is verified. Your registration is pending ownership review.');
        return;
      }
      if (result.outcome !== 'VERIFIED') {
        this.error.set('Your email is verified. Account activation is unavailable. Contact CyberXP support.');
        return;
      }
      this.verified.set(true);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Unable to verify the email address.');
    } finally {
      this.busy.set(false);
    }
  }
}
