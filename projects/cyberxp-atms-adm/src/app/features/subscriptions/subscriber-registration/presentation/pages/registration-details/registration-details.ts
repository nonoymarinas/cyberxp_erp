import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, distinctUntilChanged, filter, finalize, map, of, pairwise, startWith, switchMap, timer } from 'rxjs';
import type { Observable } from 'rxjs';
import { IAM_ADMIN_PERMISSIONS, PlatformAccessFacade } from 'cyberxp-iam';

import {
  CxpButton,
  CxpIconAuthorization,
  CxpIconPencil,
  CxpDisplayValue,
  CxpIconAuthorizationLogs,
  CxpIconChevronLeft,
  CxpIconChevronRight,
  CxpIconCompanyAccess,
  CxpIconEllipsis,
  CxpIconEntitlements,
  CxpIconNewSubscriber,
  CxpIconReferenceData,
  CxpIconRefresh,
  CxpIconSearch,
  CxpIconStatusAll,
  CxpIconStatusCancelled,
  CxpIconStatusCompleted,
  CxpIconStatusPending,
  CxpIconSubscriberSummary,
  CxpIconSubscriptionPlans,
  CxpIconUserCircle,
  CxpIconUserAccounts,
  CxpInputSearch,
  CxpInputSelect,
  CxpInputText,
  CxpMenuDropdown,
  CxpModal,
  CxpSelectOption,
  CxpSelectValue,
} from 'cyberxp-ui';
import { SubscriberRegistrationService } from '../../../../new-subscriber/application/services/subscriber-registration.service';
import { RegistrationActivity, RegistrationVerificationRequirement } from '../../../domain/models/registration-details.model';
import { RegistrationDetailsTab, RegistrationDetailsTabItem } from '../../../domain/models/registration-details-tab.model';
import { ComplianceProgress } from './compliance-progress';
import { VerificationItemModal } from './verification-item-modal';

@Component({
  selector: 'app-registration-details',
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe, TitleCasePipe, RouterLink, ComplianceProgress, VerificationItemModal,
    CxpButton, CxpDisplayValue, CxpIconAuthorization, CxpIconAuthorizationLogs, CxpIconChevronLeft, CxpIconChevronRight,
    CxpIconEllipsis, CxpIconEntitlements, CxpIconNewSubscriber, CxpIconReferenceData,
    CxpIconPencil, CxpIconRefresh, CxpIconSearch, CxpIconStatusAll, CxpIconStatusCancelled, CxpIconStatusCompleted,
    CxpIconStatusPending, CxpIconSubscriberSummary, CxpIconSubscriptionPlans, CxpIconUserCircle,
    CxpIconCompanyAccess, CxpIconUserAccounts,
    CxpInputSearch, CxpInputSelect, CxpInputText, CxpMenuDropdown, CxpModal,
  ],
  templateUrl: './registration-details.html',
  styleUrl: './registration-details.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationDetails {
  private readonly verificationLabels: Readonly<Record<string, string>> = {
    COMPLIED: 'Complied', VERIFIED: 'Verified', OVERRIDDEN: 'Overridden', FAILED: 'Failed', PENDING: 'Pending',
    UNDER_REVIEW: 'Under Review', NOT_APPLICABLE: 'Not Applicable', UNCONFIGURED: 'Unconfigured',
  };
  private readonly defaultVerificationCategories = [
    { code: 'IDENTITY_CONTACT', label: 'Identity & Contact Verification' },
    { code: 'BUSINESS', label: 'Business Verification' },
    { code: 'SECURITY', label: 'Security Screening' },
    { code: 'COMMERCIAL', label: 'Commercial Verification' },
  ];
  // Older development API builds omit categoryCode from otherwise valid catalog rows.
  private readonly legacyVerificationCategories = new Map<string, string>([
    ['EMAIL_OWNERSHIP', 'IDENTITY_CONTACT'],
    ['MOBILE_OWNERSHIP', 'IDENTITY_CONTACT'],
    ['SUBSCRIBER_IDENTITY', 'IDENTITY_CONTACT'],
    ['SUBSCRIPTION_OWNER_IDENTITY', 'IDENTITY_CONTACT'],
    ['BUSINESS_REGISTRATION', 'BUSINESS'],
    ['REPRESENTATIVE_AUTHORITY', 'BUSINESS'],
    ['DUPLICATE_SCREENING', 'SECURITY'],
    ['BLOCKLIST_SCREENING', 'SECURITY'],
    ['PAYMENT_CONFIRMATION', 'COMMERCIAL'],
  ]);
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(SubscriberRegistrationService);
  private readonly access = inject(PlatformAccessFacade);
  private readonly destroyRef = inject(DestroyRef);
  private readonly revision = signal(0);
  private readonly guid = toSignal(this.route.paramMap.pipe(
    map(params => params.get('registrationGuid')),
    distinctUntilChanged(),
  ), { initialValue: null });

  private readonly recordQuery = computed(() => ({
    guid: this.guid(), revision: this.revision(),
  }));

  readonly selectedTab = signal<RegistrationDetailsTab>(this.initialTab());
  readonly tabs: readonly RegistrationDetailsTabItem[] = [
    { code: 'OVERVIEW', label: 'Review', disabled: false },
    { code: 'VERIFICATION', label: 'Verification', disabled: false },
    { code: 'HISTORY', label: 'History', disabled: false },
  ];

  private readonly verificationQuery = computed(() =>
    this.selectedTab() === 'VERIFICATION' ? this.recordQuery() : null,
  );
  readonly verification = toSignal(toObservable(this.verificationQuery).pipe(
    startWith(null),
    pairwise(),
    switchMap(([previous, query]) => query?.guid
        ? this.service.getVerification(query.guid).pipe(
          map(verification => ({
            data: {
              requirements: verification.requirements.map(item => ({
                code: item.code,
                label: item.label,
                category: item.categoryCode ?? this.legacyVerificationCategories.get(item.code) ?? null,
                status: this.verificationLabels[item.result] ?? 'Unknown',
                evidence: item.evidenceReference,
                item,
              })),
              mandatory: verification.requirements.filter(item => item.mandatory).length,
              mandatoryVerified: verification.requirements.filter(item => item.mandatory
                && (item.result === 'VERIFIED' || item.result === 'OVERRIDDEN')).length,
              overridden: verification.summary.overridden ?? null,
              verified: verification.summary.verified,
              pending: verification.summary.pending,
              failed: verification.summary.failed,
            },
            assessment: null,
            remarks: null,
            error: null, loading: false,
          })),
          startWith({ data: null, assessment: null, remarks: null, error: null, loading: true }),
          filter(state => !state.loading || previous?.guid !== query.guid),
          catchError(error => of({ data: null, assessment: null, remarks: null, error: this.errorMessage(error, 'registration verification'), loading: false })),
        )
        : of({ data: null, assessment: null, remarks: null, error: null, loading: false })),
  ), { initialValue: { data: null, assessment: null, remarks: null, error: null, loading: false } });

  readonly verificationCategories = computed(() => {
    const configured = this.verification().data?.requirements ?? [];
    return this.defaultVerificationCategories.map((category, index) => {
      const item = configured.find(check => check.category === category.code)?.item;
      return { code: category.code, label: item?.categoryName ?? category.label, order: item?.categoryDisplayOrder ?? index + 1 };
    }).sort((a, b) => a.order - b.order);
  });

  readonly compliance = computed(() => {
    const data = this.verification().data;
    if (!data) return null;
    const counts = { verified: 0, overridden: 0, total: 0 };
    const counted = new Set<number>();
    for (const { item, status } of data.requirements) {
      if (!item || (item.classificationCode ? item.classificationCode !== 'MANDATORY' : !item.mandatory)
          || status === 'Not Applicable' || counted.has(item.requirementId)) continue;
      counted.add(item.requirementId);
      counts.total++;
      if (status === 'Verified') counts.verified++;
      else if (status === 'Overridden') counts.overridden++;
    }
    const satisfied = counts.verified + counts.overridden;
    const percent = counts.total ? Math.floor(satisfied * 1000 / counts.total) / 10 : 0;
    return { ...counts, outstanding: counts.total - satisfied, satisfied, percent };
  });

  checksForCategory(code: string) {
    return this.verification().data?.requirements.filter(check => check.category === code) ?? [];
  }

  readonly hasUnconfiguredChecks = computed(() =>
    this.verification().data?.requirements.some(check => check.status === 'Unconfigured') ?? false,
  );

  readonly verificationMethod = computed(() => {
    const progress = this.compliance();
    if (!progress?.total || progress.satisfied !== progress.total) return null;
    return progress.overridden ? 'With administrative exceptions' : 'Standard verification';
  });

  readonly hasUncategorizedChecks = computed(() =>
    (this.verification().data?.requirements.some(check => !check.category) ?? false),
  );

  readonly eligibility = toSignal(toObservable(this.verificationQuery).pipe(
    startWith(null),
    pairwise(),
    switchMap(([previous, query]) => query?.guid
      ? this.service.getEligibility(query.guid).pipe(
        map(result => ({
          assessment: result.eligible ? 'Eligible' : 'Not eligible',
          remarks: result.blockingReasons.map(reason => reason.replaceAll('_', ' ').toLowerCase()).join(', '),
        })),
        catchError(() => of({ assessment: 'Unavailable', remarks: 'Approval eligibility could not be loaded.' })),
        startWith(null),
        filter(state => state !== null || previous?.guid !== query.guid),
      )
      : of(null)),
  ), { initialValue: null });

  private initialTab(): RegistrationDetailsTab {
    const tab = this.route.snapshot.queryParamMap.get('tab');
    return tab === 'verification' ? 'VERIFICATION' : tab === 'history' ? 'HISTORY' : 'OVERVIEW';
  }

  readonly record = toSignal(toObservable(this.recordQuery).pipe(
    startWith(null),
    pairwise(),
    switchMap(([previous, query]) => {
      const guid = query?.guid;
      return guid ? this.service.getDetails(guid).pipe(
      map(details => ({ details, loading: false, error: null })),
      catchError(error => of({ details: null, loading: false, error: this.errorMessage(error, 'registration details') })),
      startWith({ details: null, loading: true, error: null }),
      filter(state => !state.loading || previous?.guid !== guid),
    ) : of({ details: null, loading: false, error: 'Registration was not found.' });
    }),
  ), { initialValue: { details: null, loading: true, error: null } });

  readonly representativeName = computed(() => {
    const details = this.record().details;
    return [details?.representativeFirstName, details?.representativeMiddleName,
      details?.representativeLastName, details?.representativeSuffix]
      .filter(part => part?.trim()).join(' ') || null;
  });

  readonly historySearch = signal('');
  readonly historyCategory = signal('');
  readonly historyPage = signal(1);
  readonly historyPageSize = 10;
  readonly historyCategories: CxpSelectOption[] = [
    { value: '', label: 'All categories' },
    ...['Registration', 'Modification', 'Communication', 'Verification', 'Screening', 'Approval', 'Activation']
      .map(label => ({ value: label.toUpperCase(), label })),
  ];

  private readonly historyQuery = computed(() => this.selectedTab() === 'HISTORY' ? {
    ...this.recordQuery(),
    search: this.historySearch(),
    category: this.historyCategory(),
    page: this.historyPage(),
  } : null);

  readonly history = toSignal(toObservable(this.historyQuery).pipe(
    startWith(null),
    pairwise(),
    switchMap(([previous, query]) => query?.guid ? timer(200).pipe(
      switchMap(() => this.service.getHistory(
        query.guid!, query.search.trim(), query.category, query.page, this.historyPageSize,
      )),
      map(data => ({ data, loading: false, error: null })),
      catchError(error => of({ data: null, loading: false, error: this.errorMessage(error, 'activity history') })),
      startWith({ data: null, loading: true, error: null }),
      filter(state => !state.loading || previous?.guid !== query.guid
        || previous?.search !== query.search || previous?.category !== query.category || previous?.page !== query.page),
    ) : of({ data: null, loading: false, error: null })),
  ), { initialValue: { data: null, loading: false, error: null } });

  readonly historyTotalPages = computed(() =>
    Math.max(1, Math.ceil((this.history().data?.totalRecords ?? 0) / this.historyPageSize)),
  );
  readonly openMenu = signal<string | null>(null);
  readonly selectedActivity = signal<RegistrationActivity | null>(null);
  readonly selectedRequirement = signal<RegistrationVerificationRequirement | null>(null);
  readonly action = signal<'purpose' | 'cancel' | 'view' | null>(null);
  private readonly actionGuid = signal<string | null>(null);
  readonly reason = signal('');
  readonly purpose = signal('');
  readonly evidence = signal('');
  readonly result = signal<'VERIFIED' | 'FAILED' | 'UNDER_REVIEW' | 'OVERRIDDEN' | ''>('');
  readonly editingEvidence = signal(false);
  readonly resultOptions = computed<CxpSelectOption[]>(() => {
    const item = this.selectedRequirement();
    const outcomes = this.usesStatusOverride() ? [...(item?.overrideOutcomes ?? [])]
      : this.canEditRequirement() ? [...(item?.reviewOutcomes ?? [])] : [];
    if (!this.usesStatusOverride() && this.canOverride() && item?.availableActions?.includes('OVERRIDE') && item.evidenceReference?.trim()) {
      outcomes.push('OVERRIDDEN');
    }
    return [...new Set(outcomes)].filter(value => value !== item?.result)
      .map(value => ({ value, label: this.verificationLabels[value] ?? value }));
  });
  readonly itemStatusOptions = computed<CxpSelectOption[]>(() => {
    const item = this.selectedRequirement();
    if (!item) return [];
    const available = this.resultOptions();
    // Legacy API responses omit the catalog. Show the email outcome for reference only.
    const permitted = new Set(item.permittedStatuses ?? (item.code === 'EMAIL_OWNERSHIP' ? ['VERIFIED'] : []));
    return [
      { value: item.result, label: item.statusDisplayName ?? this.verificationLabels[item.result] ?? item.result },
      ...available,
      ...[...permitted].filter(value => value !== item.result && !available.some(option => option.value === value))
        .map(value => ({ value, label: this.verificationLabels[value] ?? value, disabled: true })),
    ];
  });
  readonly itemDisplayValue = computed(() => {
    const item = this.selectedRequirement();
    const details = this.record().details;
    if (!item) return null;
    if (item.actualValue != null) return item.actualValue;
    switch (item.code) {
      case 'EMAIL_OWNERSHIP': return details?.ownerEmail ?? null;
      case 'SUBSCRIBER_IDENTITY': return details?.subscriberName ?? null;
      case 'SUBSCRIPTION_OWNER_IDENTITY': return details?.ownerIsRepresentative ? this.representativeName() : details?.ownerFullName ?? null;
      case 'REPRESENTATIVE_AUTHORITY': return this.representativeName();
      default: return null;
    }
  });
  readonly saving = signal(false);
  readonly actionError = signal<string | null>(null);
  readonly feedback = signal<string | null>(null);
  private readonly openStatus = computed(() => {
    const record = this.record().details;
    return !!record && record.registrationGuid === this.guid()
      && (record.statusCode === 'PENDING' || record.statusCode === 'COMPLIED');
  });
  readonly canUpdate = computed(() => this.openStatus()
    && this.access.hasPermission(IAM_ADMIN_PERMISSIONS.platform.subscribers.update));
  readonly resendingEmail = signal(false);
  readonly canResendEmail = computed(() => this.openStatus()
    && !!this.record().details?.ownerEmail
    && this.verification().data?.requirements.some(item =>
      item.code === 'EMAIL_OWNERSHIP' && item.status !== 'Verified')
    && this.access.hasPermission(IAM_ADMIN_PERMISSIONS.platform.subscribers.create));
  readonly canVerify = computed(() => this.openStatus()
    && this.access.hasPermission('admin.platform.subscribers.verify'));
  readonly canOverride = computed(() => this.openStatus()
    && this.access.hasPermission(IAM_ADMIN_PERMISSIONS.platform.subscribers.overrideVerification));
  readonly usesStatusOverride = computed(() =>
    this.canOverride() && !!this.selectedRequirement()?.overrideOutcomes?.length,
  );
  readonly canEditRequirement = computed(() =>
    this.usesStatusOverride() || (this.canVerify() && !!this.selectedRequirement()?.availableActions?.includes('REVIEW')),
  );
  readonly canSave = computed(() => {
    const reason = this.reason().trim();
    if (this.saving() || this.actionGuid() !== this.guid() || !reason || reason.length > 1000) return false;
    if (this.selectedRequirement()) {
      const result = this.result();
      const evidence = this.evidence().trim();
      return this.resultOptions().some(option => option.value === result) && evidence.length <= 500
        && (!this.usesStatusOverride() || !!evidence)
        && (result !== 'VERIFIED' || !!evidence)
        && (result !== 'OVERRIDDEN' || evidence === this.selectedRequirement()?.evidenceReference?.trim());
    }
    return this.canUpdate() && this.purpose().trim().length <= 1000;
  });

  refresh(): void {
    this.revision.update(value => value + 1);
    this.openMenu.set(null);
  }

  resendVerificationEmail(): void {
    const guid = this.guid();
    if (!guid || !this.canResendEmail() || this.resendingEmail()) return;

    this.feedback.set(null);
    this.resendingEmail.set(true);
    this.service.resendVerificationEmail(guid).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.resendingEmail.set(false)),
    ).subscribe({
      next: result => {
        if (guid !== this.guid()) return;
        this.feedback.set(result.queued ? 'Verification email queued for delivery.' : 'Verification email was not queued.');
        if (result.queued) this.refresh();
      },
      error: (error: HttpErrorResponse) => {
        if (guid === this.guid()) this.feedback.set(error.error?.message ?? 'Unable to resend the verification email.');
      },
    });
  }

  editRequirement(): void {
    if (this.canEditRequirement() && !this.saving()) this.editingEvidence.set(true);
  }

  viewRequirement(item: RegistrationVerificationRequirement): void {
    this.openMenu.set(null);
    this.selectedRequirement.set(item);
    this.result.set('');
    this.evidence.set(item.evidenceReference ?? '');
    this.reason.set('');
    this.editingEvidence.set(false);
    this.actionError.set(null);
    this.actionGuid.set(this.guid());
    this.action.set('view');
  }

  beginUpdate(action: 'purpose' | 'cancel'): void {
    if (!this.canUpdate()) return;
    this.reason.set('');
    this.purpose.set(action === 'purpose' ? this.record().details?.reason ?? '' : '');
    this.actionError.set(null);
    this.actionGuid.set(this.guid());
    this.action.set(action);
  }

  closeAction(): void {
    if (this.saving()) return;
    this.action.set(null);
    this.actionGuid.set(null);
    this.selectedRequirement.set(null);
  }

  setResult(value: CxpSelectValue): void {
    const allowed = value === 'VERIFIED' || value === 'FAILED' || value === 'UNDER_REVIEW' || value === 'OVERRIDDEN';
    this.result.set(allowed && this.resultOptions().some(option => option.value === value) ? value : '');
  }

  saveAction(): void {
    const guid = this.guid();
    const action = this.action();
    const requirement = this.selectedRequirement();
    if (!guid || !action || !this.canSave()) return;
    const reason = this.reason().trim();
    const result = this.result();
    const request: Observable<unknown> | null = action === 'purpose'
      ? this.service.updatePurpose(guid, this.purpose().trim() || null, reason)
      : action === 'cancel' ? this.service.cancel(guid, reason)
      : requirement && result && this.usesStatusOverride() ? this.service.overrideItem(guid, requirement.requirementId, {
        targetStatus: result, expectedStatus: requirement.result,
        evidenceReference: this.evidence().trim() || null, reason,
      })
      : requirement && result ? this.service.recordVerification(guid, {
        requirementId: requirement.requirementId,
        result,
        evidenceReference: result === 'OVERRIDDEN' ? null : this.evidence().trim() || null,
        remarks: reason || null,
      }) : null;
    if (!request) return;
    this.saving.set(true);
    this.actionError.set(null);
    this.feedback.set(null);
    request.pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.action.set(null);
        this.actionGuid.set(null);
        this.selectedRequirement.set(null);
        this.feedback.set(action === 'cancel' ? 'Registration cancelled.' : 'Changes saved.');
        this.refresh();
      },
      error: (error: unknown) => this.actionError.set(
        error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
          ? error.error.message : 'Changes could not be saved. Refresh before trying again.',
      ),
    });
  }

  selectTab(tab: RegistrationDetailsTab): void {
    if (tab !== 'OVERVIEW' && this.action() === 'purpose') this.closeAction();
    this.selectedTab.set(tab);
    this.openMenu.set(null);
    this.selectedActivity.set(null);
  }

  setHistorySearch(search: string): void {
    this.historySearch.set(search.slice(0, 200));
    this.changePage(1);
  }

  setHistoryCategory(value: CxpSelectValue): void {
    this.historyCategory.set(typeof value === 'string' ? value : '');
    this.changePage(1);
  }

  resetHistory(): void {
    this.historySearch.set('');
    this.historyCategory.set('');
    this.changePage(1);
  }

  changePage(page: number): void {
    this.historyPage.set(page);
    this.openMenu.set(null);
    this.selectedActivity.set(null);
  }

  viewActivity(activity: RegistrationActivity): void {
    this.openMenu.set(null);
    this.selectedActivity.update(current => current?.guid === activity.guid ? null : activity);
  }

  private errorMessage(error: unknown, subject: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 401) return 'Your session has expired. Please sign in again.';
      if (error.status === 403) return `You do not have permission to view ${subject}.`;
      if (error.status === 404) return 'Registration was not found.';
    }

    return `Unable to load ${subject}.`;
  }
}
