import {
  Injectable,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  Subject,
  EMPTY,
  of,
  timer,
  switchMap,
  catchError,
  tap,
} from 'rxjs';

// ========================================
// Domain Models
// ========================================

import {
  RegistrationFilter,
} from '../../domain/models/registration-status.model';

import {
  SubscriberSummaryRequest,
} from '../../domain/models/subscriber-summary-request.model';

import {
  SubscriberSummaryResult,
  SubscriberRegistrationCounts,
  SubscriberRegistrationItem,
} from '../../domain/models/subscriber-summary-result.model';

// ========================================
// Application Service
// ========================================

import {
  SubscriberSummaryService,
} from '../services/subscriber-summary.service';

// ========================================
// Summary Item
// ========================================

interface SummaryItem {

  readonly label: string;

  readonly status: RegistrationFilter;

  readonly count: number;

}

// ========================================
// Load Request
// ========================================

interface SummaryLoadRequest {

  readonly request: SubscriberSummaryRequest;

  readonly debounce: boolean;

}

// ========================================
// Empty Summary
// ========================================

const EMPTY_SUMMARY:
  SubscriberRegistrationCounts = {

    total: 0,

    complied: 0,
    approved: 0,

    pending: 0,

    expired: 0,

    cancelled: 0,

  };

// ========================================
// Subscriber Summary State
// ========================================

@Injectable()
export class SubscriberSummaryState {

  // ======================================
  // Dependencies
  // ======================================

  private readonly service =
    inject(SubscriberSummaryService);

  private readonly destroyRef =
    inject(DestroyRef);

  // ======================================
  // Configuration
  // ======================================

  private readonly searchDebounceMs = 300;

  readonly pageSize = 10;

  // ======================================
  // Request Stream
  // ======================================

  private readonly loadRequests =
    new Subject<SummaryLoadRequest>();

  // ======================================
  // Internal State
  // ======================================

  private readonly _result =
    signal<SubscriberSummaryResult | null>(null);

  private readonly _loading =
    signal(false);

  private readonly _error =
    signal<string | null>(null);

  private readonly _initialized =
    signal(false);

  private readonly _selectedStatus =
    signal<RegistrationFilter>('ALL');

  private readonly _searchText =
    signal('');

  private readonly _currentPage =
    signal(1);

  private readonly _selectedRegistration =
    signal<SubscriberRegistrationItem | null>(null);

  // ======================================
  // Public Readonly State
  // ======================================

  readonly result =
    this._result.asReadonly();

  readonly loading =
    this._loading.asReadonly();

  readonly error =
    this._error.asReadonly();

  readonly initialized =
    this._initialized.asReadonly();

  readonly selectedStatus =
    this._selectedStatus.asReadonly();

  readonly searchText =
    this._searchText.asReadonly();

  readonly currentPage =
    this._currentPage.asReadonly();

  readonly selectedRegistration =
    this._selectedRegistration.asReadonly();

  // ======================================
  // Registration Records
  // ======================================

  readonly registrations = computed(() =>

    this._result()?.items ?? [],

  );

  // ======================================
  // Summary Counts
  // ======================================

  readonly summary = computed(() =>

    this._result()?.summary ?? EMPTY_SUMMARY,

  );

  // ======================================
  // Summary Items
  // ======================================

  readonly summaryItems =
    computed<readonly SummaryItem[]>(() => {

      const summary = this.summary();

      return [

        {
          label: 'All Records',
          status: 'ALL',
          count: summary.total,
        },

        {
          label: 'Pending',
          status: 'PENDING',
          count: summary.pending,
        },

        {
          label: 'Complied',
          status: 'COMPLIED',
          count: summary.complied,
        },

        {
          label: 'Approved',
          status: 'APPROVED',
          count: summary.approved,
        },

        {
          label: 'Expired',
          status: 'EXPIRED',
          count: summary.expired,
        },

        {
          label: 'Cancelled',
          status: 'CANCELLED',
          count: summary.cancelled,
        },

      ];

    });

  // ======================================
  // Pagination
  // ======================================

  readonly totalRecords = computed(() =>

    this._result()?.totalRecords ?? 0,

  );

  readonly totalPages = computed(() =>

    Math.max(
      1,
      this._result()?.totalPages ?? 0,
    ),

  );

  readonly firstRecord = computed(() => {

    const result = this._result();

    if (
      !result ||
      result.items.length === 0
    ) {

      return 0;

    }

    return (
      (result.pageNumber - 1) *
      result.pageSize
    ) + 1;

  });

  readonly lastRecord = computed(() => {

    const result = this._result();

    if (
      !result ||
      result.items.length === 0
    ) {

      return 0;

    }

    return Math.min(

      this.firstRecord() +
        result.items.length - 1,

      result.totalRecords,

    );

  });

  // ======================================
  // Navigation Availability
  // ======================================

  readonly canPreviousPage = computed(() =>

    !this.loading() &&
    !this.error() &&
    this.currentPage() > 1,

  );

  readonly canNextPage = computed(() =>

    !this.loading() &&
    !this.error() &&
    this.currentPage() < this.totalPages(),

  );

  // ======================================
  // Empty State
  // ======================================

  readonly isEmpty = computed(() =>

    this.initialized() &&
    !this.loading() &&
    !this.error() &&
    this.registrations().length === 0,

  );

  // ======================================
  // Constructor
  // ======================================

  constructor() {

    this.initializeRequestStream();

  }

  // ======================================
  // Initialize Request Stream
  // ======================================

  private initializeRequestStream(): void {

    this.loadRequests

      .pipe(

        // ================================
        // Cancel Previous Request
        // ================================

        switchMap(loadRequest => {

          this._loading.set(true);

          this._error.set(null);

          // ==============================
          // Search Debounce
          // ==============================

          const trigger$ =
            loadRequest.debounce

              ? timer(this.searchDebounceMs)

              : of(0);

          // ==============================
          // Execute API Request
          // ==============================

          return trigger$.pipe(

            switchMap(() =>

              this.service.getSummary(
                loadRequest.request,
              ),

            ),

            // ============================
            // Successful Response
            // ============================

            tap(result => {

              this.applyResult(result);

            }),

            // ============================
            // Request Error
            // ============================

            catchError(error => {

              this.applyError(error);

              return EMPTY;

            }),

          );

        }),

        // ================================
        // Component Lifecycle
        // ================================

        takeUntilDestroyed(
          this.destroyRef,
        ),

      )

      .subscribe();

  }

  // ======================================
  // Initialize
  // ======================================

  initialize(): void {

    if (this._initialized()) {

      return;

    }

    this._initialized.set(true);

    this.requestLoad();

  }

  // ======================================
  // Select Registration Status
  // ======================================

  selectStatus(
    status: RegistrationFilter,
  ): void {

    if (
      this._selectedStatus() === status
    ) {

      return;

    }

    this._selectedStatus.set(status);

    this._currentPage.set(1);

    this._selectedRegistration.set(null);

    this.requestLoad();

  }

  // ======================================
  // Search
  // ======================================

  setSearchText(
    value: string,
  ): void {

    if (
      this._searchText() === value
    ) {

      return;

    }

    this._searchText.set(value);

    this._currentPage.set(1);

    this._selectedRegistration.set(null);

    this.requestLoad(true);

  }

  // ======================================
  // Clear Search
  // ======================================

  clearSearch(): void {

    if (!this._searchText()) {

      return;

    }

    this._searchText.set('');

    this._currentPage.set(1);

    this._selectedRegistration.set(null);

    this.requestLoad();

  }

  // ======================================
  // Previous Page
  // ======================================

  previousPage(): void {

    if (!this.canPreviousPage()) {

      return;

    }

    this._currentPage.update(
      page => page - 1,
    );

    this._selectedRegistration.set(null);

    this.requestLoad();

  }

  // ======================================
  // Next Page
  // ======================================

  nextPage(): void {

    if (!this.canNextPage()) {

      return;

    }

    this._currentPage.update(
      page => page + 1,
    );

    this._selectedRegistration.set(null);

    this.requestLoad();

  }

  // ======================================
  // Refresh
  // ======================================

  refresh(): void {

    this._selectedRegistration.set(null);

    this.requestLoad();

  }

  // ======================================
  // Retry
  // ======================================

  retry(): void {

    this.requestLoad();

  }

  // ======================================
  // Select Registration
  // ======================================

  toggleRegistration(
    registration: SubscriberRegistrationItem,
  ): void {

    if (
      this.loading() ||
      this.error()
    ) {

      return;

    }

    const current =
      this._selectedRegistration();

    this._selectedRegistration.set(

      current?.registrationGuid ===
        registration.registrationGuid

        ? null

        : registration,

    );

  }

  // ======================================
  // Close Registration
  // ======================================

  closeRegistration(): void {

    this._selectedRegistration.set(null);

  }

  // ======================================
  // Request Load
  // ======================================

  private requestLoad(
    debounce = false,
  ): void {

    const request: SubscriberSummaryRequest = {

      search: this._searchText(),

      status: this._selectedStatus(),

      pageNumber: this._currentPage(),

      pageSize: this.pageSize,

    };

    this.loadRequests.next({

      request,

      debounce,

    });

  }

  // ======================================
  // Apply Successful Result
  // ======================================

  private applyResult(
    result: SubscriberSummaryResult,
  ): void {

    this._result.set(result);

    this._currentPage.set(
      result.pageNumber,
    );

    this._error.set(null);

    // ====================================
    // Recover Out-of-Range Page
    // ====================================

    const lastAvailablePage =
      Math.max(1, result.totalPages);

    if (
      result.pageNumber > lastAvailablePage
    ) {

      this._currentPage.set(
        lastAvailablePage,
      );

      this.requestLoad();

      return;

    }

    this._loading.set(false);

  }

  // ======================================
  // Apply Error
  // ======================================

  private applyError(
    error: unknown,
  ): void {

    this._result.set(null);

    this._selectedRegistration.set(null);

    this._error.set(
      this.resolveErrorMessage(error),
    );

    this._loading.set(false);

  }

  // ======================================
  // Resolve Error Message
  // ======================================

  private resolveErrorMessage(
    error: unknown,
  ): string {

    if (
      error instanceof HttpErrorResponse
    ) {

      switch (error.status) {

        case 0:

          return (
            'Unable to connect to the server. ' +
            'Please check your connection.'
          );

        case 400:

          return (
            'Invalid subscriber summary request.'
          );

        case 401:

          return (
            'Your session has expired. ' +
            'Please sign in again.'
          );

        case 403:

          return (
            'You do not have permission to ' +
            'view subscriber registrations.'
          );

        case 429:

          return (
            'Too many requests. ' +
            'Please try again shortly.'
          );

        default:

          return (
            'Unable to retrieve subscriber ' +
            'registrations. Please try again.'
          );

      }

    }

    if (error instanceof Error) {

      return error.message;

    }

    return (
      'An unexpected error occurred while ' +
      'retrieving subscriber registrations.'
    );

  }

}
