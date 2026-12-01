import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  DatePipe,
} from '@angular/common';

import {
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

  readonly canCancel = signal(false);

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

  readonly selectedRegistration =
    this.state.selectedRegistration;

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

      case 'CANCEL':

        // Disabled until backend implementation.

        break;

    }

  }

  // ======================================
  // View Registration
  // ======================================

  private viewRegistration(
    registration: SubscriberRegistrationItem,
  ): void {

    this.state.closeRegistration();

    this.state.toggleRegistration(
      registration,
    );

  }

  // ======================================
  // Close Registration Details
  // ======================================

  closeRegistration(): void {

    this.state.closeRegistration();

  }

  // ======================================
  // Registration Status Label
  // ======================================

  getStatusLabel(
    status: RegistrationStatus,
  ): string {

    switch (status) {

      case 'COMPLETED':

        return 'Completed';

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

}