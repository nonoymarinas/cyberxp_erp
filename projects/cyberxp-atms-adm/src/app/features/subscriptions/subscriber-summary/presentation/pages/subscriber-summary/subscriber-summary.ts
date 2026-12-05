import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { SubscriberRegistrationService } from '../../../../new-subscriber/application/services/subscriber-registration.service';

import {
  DatePipe,
} from '@angular/common';

import {
  Router,
  RouterLink,
} from '@angular/router';

// ========================================
// CyberXP IAM
// ========================================

import {
  PlatformAccessFacade,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpButton,
  CxpInputText,
  CxpModal,
  CxpIconReferenceData,
  CxpInputSearch,

  CxpIconSubscriberSummary,

  CxpIconStatusAll,
  CxpIconStatusCompleted,
  CxpIconStatusPending,
  CxpIconStatusExpired,
  CxpIconStatusCancelled,

  CxpIconSearch,
  CxpIconPlus,
  CxpIconRefresh,
  CxpIconChevronLeft,
  CxpIconChevronRight,
} from 'cyberxp-ui';

// ========================================
// Application State
// ========================================

import {
  SubscriberSummaryState,
} from '../../../application/state/subscriber-summary.state';

// ========================================
// Domain Models
// ========================================

import {
  RegistrationStatus,
  RegistrationFilter,
} from '../../../domain/models/registration-status.model';

import {
  RegistrationAction,
} from '../../../domain/models/registration-action.model';

import {
  SubscriberRegistrationItem,
} from '../../../domain/models/subscriber-summary-result.model';

// ========================================
// Presentation Components
// ========================================

import {
  RegistrationActionMenu,
} from '../../components/registration-action-menu/registration-action-menu';

// ========================================
// Subscriber Summary Component
// ========================================

@Component({

  selector: 'app-subscriber-summary',

  standalone: true,

  imports: [
    CxpInputText,
    CxpModal,
    CxpIconReferenceData,

    DatePipe,
    RouterLink,

    CxpButton,
    CxpInputSearch,

    CxpIconSubscriberSummary,

    CxpIconStatusAll,
    CxpIconStatusCompleted,
    CxpIconStatusPending,
    CxpIconStatusExpired,
    CxpIconStatusCancelled,

    CxpIconSearch,
    CxpIconPlus,
    CxpIconRefresh,
    CxpIconChevronLeft,
    CxpIconChevronRight,

    RegistrationActionMenu,

  ],

  providers: [

    SubscriberSummaryState,

  ],

  templateUrl: './subscriber-summary.html',

  styleUrl: './subscriber-summary.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class SubscriberSummary implements OnInit {

  // ======================================
  // Dependencies
  // ======================================

  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly registrationService = inject(SubscriberRegistrationService);

  private readonly platformAccess =
    inject(PlatformAccessFacade);

  private readonly state =
    inject(SubscriberSummaryState);

  // ======================================
  // Authorization
  // ======================================

  readonly canRead = computed(() =>

    this.platformAccess.hasPermission(
      IAM_ADMIN_PERMISSIONS
        .platform
        .subscribers
        .read,
    ),

  );

  readonly canCreate = computed(() =>

    this.platformAccess.hasPermission(
      IAM_ADMIN_PERMISSIONS
        .platform
        .subscribers
        .create,
    ),

  );

  // ======================================
  // Pending Backend Permissions
  // ======================================

  readonly canEdit = signal(false);

  readonly canCancel = computed(() =>
    this.platformAccess.hasPermission(IAM_ADMIN_PERMISSIONS.platform.subscribers.update),
  );
  readonly cancellationTarget = signal<SubscriberRegistrationItem | null>(null);
  readonly cancellationReason = signal('');
  readonly cancellationError = signal<string | null>(null);
  readonly cancelling = signal(false);

  // ======================================
  // Registration Action Menu
  // ======================================

  private readonly _openMenuRegistrationGuid =
    signal<string | null>(null);

  readonly openMenuRegistrationGuid =
    this._openMenuRegistrationGuid.asReadonly();

  // ======================================
  // Loading and Error State
  // ======================================

  readonly loading =
    this.state.loading;

  readonly error =
    this.state.error;

  readonly initialized =
    this.state.initialized;

  readonly isEmpty =
    this.state.isEmpty;

  // ======================================
  // Summary
  // ======================================

  readonly summary =
    this.state.summary;

  readonly summaryItems =
    this.state.summaryItems;

  // ======================================
  // Search and Status Filter
  // ======================================

  readonly selectedStatus =
    this.state.selectedStatus;

  readonly searchText =
    this.state.searchText;

  // ======================================
  // Registration Records
  // ======================================

  readonly registrations =
    this.state.registrations;

  readonly visibleRegistrations =
    this.state.registrations;

  // ======================================
  // Pagination
  // ======================================

  readonly currentPage =
    this.state.currentPage;

  readonly pageSize =
    this.state.pageSize;

  readonly totalRecords =
    this.state.totalRecords;

  readonly totalPages =
    this.state.totalPages;

  readonly firstRecord =
    this.state.firstRecord;

  readonly lastRecord =
    this.state.lastRecord;

  readonly canPreviousPage =
    this.state.canPreviousPage;

  readonly canNextPage =
    this.state.canNextPage;

  // ======================================
  // Initialization
  // ======================================

  ngOnInit(): void {

    if (this.canRead()) {

      this.state.initialize();

    }

  }

  // ======================================
  // Select Registration Status
  // ======================================

  selectStatus(
    status: RegistrationFilter,
  ): void {

    if (!this.canRead()) {

      return;

    }

    this.closeActionMenu();

    this.state.selectStatus(status);

  }

  // ======================================
  // Search
  // ======================================

  onSearchChange(
    value: string,
  ): void {

    if (!this.canRead()) {

      return;

    }

    this.closeActionMenu();

    this.state.setSearchText(value);

  }

  // ======================================
  // Clear Search
  // ======================================

  clearSearch(): void {

    if (!this.canRead()) {

      return;

    }

    this.closeActionMenu();

    this.state.clearSearch();

  }

  // ======================================
  // Previous Page
  // ======================================

  previousPage(): void {

    if (!this.canRead()) {

      return;

    }

    this.closeActionMenu();

    this.state.previousPage();

  }

  // ======================================
  // Next Page
  // ======================================

  nextPage(): void {

    if (!this.canRead()) {

      return;

    }

    this.closeActionMenu();

    this.state.nextPage();

  }

  // ======================================
  // Refresh
  // ======================================

  refresh(): void {

    if (!this.canRead()) {

      return;

    }

    this.closeActionMenu();

    this.state.refresh();

  }

  // ======================================
  // Retry
  // ======================================

  retry(): void {

    if (!this.canRead()) {

      return;

    }

    this.closeActionMenu();

    this.state.retry();

  }

  // ======================================
  // Toggle Registration Action Menu
  // ======================================

  toggleActionMenu(
    registrationGuid: string,
  ): void {

    if (
      !this.canRead() ||
      this.loading() ||
      this.error()
    ) {

      return;

    }

    const current =
      this._openMenuRegistrationGuid();

    this._openMenuRegistrationGuid.set(

      current === registrationGuid

        ? null

        : registrationGuid,

    );

  }

  // ======================================
  // Close Registration Action Menu
  // ======================================

  closeActionMenu(
    registrationGuid?: string,
  ): void {

    if (
      registrationGuid !== undefined &&
      this._openMenuRegistrationGuid() !== registrationGuid
    ) {

      return;

    }

    this._openMenuRegistrationGuid.set(null);

  }

  // ======================================
  // Registration Action Selected
  // ======================================

  onRegistrationAction(
    action: RegistrationAction,
    registration: SubscriberRegistrationItem,
  ): void {

    this.closeActionMenu();

    if (
      !this.canRead() ||
      this.loading() ||
      this.error()
    ) {

      return;

    }

    const currentRegistration =
      this.registrations().find(

        item =>
          item.registrationGuid ===
          registration.registrationGuid,

      );

    if (!currentRegistration) {

      return;

    }

    switch (action) {

      case 'VIEW':

        this.viewRegistration(
          currentRegistration,
        );

        break;

      case 'EDIT':

        // Disabled until backend implementation.

        break;

      case 'REVIEW_VERIFICATION':
        this.viewRegistration(currentRegistration, 'verification');
        break;

      case 'VIEW_HISTORY':
        this.viewRegistration(currentRegistration, 'history');
        break;

      case 'CANCEL':
        if (this.canCancel() && (currentRegistration.statusCode === 'PENDING' || currentRegistration.statusCode === 'COMPLIED')) {
          this.cancellationReason.set('');
          this.cancellationError.set(null);
          this.cancellationTarget.set(currentRegistration);
        }
        break;

    }

  }

  // ======================================
  // View Registration
  // ======================================

  private viewRegistration(
    registration: SubscriberRegistrationItem,
    tab?: 'verification' | 'history',
  ): void {

    void this.router.navigate([
      '/app/subscriptions/subscriber-registration',
      registration.registrationGuid,
    ], { queryParams: tab ? { tab } : undefined });

  }

  // ======================================
  // Registration Status Label
  // ======================================

  getStatusLabel(
    status: RegistrationStatus,
  ): string {

    switch (status) {

      case 'APPROVED':

        return 'Approved';

      case 'COMPLIED':

        return 'Complied';

      case 'PENDING':

        return 'Pending';

      case 'EXPIRED':

        return 'Expired';

      case 'CANCELLED':

        return 'Cancelled';

      default:

        return 'Unknown';

    }

  }

  closeCancellation(): void {
    if (!this.cancelling()) this.cancellationTarget.set(null);
  }

  confirmCancellation(): void {
    const registration = this.cancellationTarget();
    const reason = this.cancellationReason().trim();
    if (!registration || !reason || reason.length > 1000 || !this.canCancel() || this.cancelling()) return;
    this.cancelling.set(true);
    this.cancellationError.set(null);
    this.registrationService.cancel(registration.registrationGuid, reason).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cancelling.set(false)),
    ).subscribe({
      next: () => {
        this.cancellationTarget.set(null);
        this.state.refresh();
      },
      error: (error: unknown) => this.cancellationError.set(
        error instanceof HttpErrorResponse && typeof error.error?.message === 'string'
          ? error.error.message : 'Registration could not be cancelled.',
      ),
    });
  }

}
