import {
  Injectable,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  Subscription,
  timeout,
} from 'rxjs';

// ========================================
// Subscriber Models
// ========================================

import {
  SubscriberList,
  SubscriberListRequest,
  SubscriberSummary,
} from '../../domain/models/subscriber-list.model';

// ========================================
// Subscriber Service
// ========================================

import {
  SubscriberListService,
} from '../Services/subscriber-list.service';

// ========================================
// Subscriber List State
// ========================================

@Injectable()
export class SubscriberListState
  implements OnDestroy {

  private readonly service =
    inject(SubscriberListService);

  private activeRequest:
    Subscription | null = null;

  private requestVersion = 0;

  // ======================================
  // Private State
  // ======================================

  private readonly _search =
    signal('');

  private readonly _status =
    signal('');

  private readonly _pageNumber =
    signal(1);

  private readonly _pageSize =
    signal(20);

  private readonly _data =
    signal<SubscriberList | null>(null);

  private readonly _isLoading =
    signal(false);

  private readonly _error =
    signal<string | null>(null);

  // ======================================
  // Public State
  // ======================================

  readonly search =
    this._search.asReadonly();

  readonly status =
    this._status.asReadonly();

  readonly pageNumber =
    this._pageNumber.asReadonly();

  readonly pageSize =
    this._pageSize.asReadonly();

  readonly isLoading =
    this._isLoading.asReadonly();

  readonly error =
    this._error.asReadonly();

  readonly data =
    this._data.asReadonly();

  // ======================================
  // Computed State
  // ======================================

  readonly items = computed(() =>

    this._data()?.items ?? [],

  );

  readonly summary =
    computed<SubscriberSummary>(() =>

      this._data()?.summary ?? {

        total: 0,

        active: 0,

        pending: 0,

        suspended: 0,

      },

    );

  readonly totalRecords = computed(() =>

    this._data()?.totalRecords ?? 0,

  );

  readonly totalPages = computed(() =>

    this._data()?.totalPages ?? 0,

  );

  readonly hasPreviousPage = computed(() =>

    !this.isLoading() &&
    this.data() !== null &&
    this.pageNumber() > 1,

  );

  readonly hasNextPage = computed(() =>

    !this.isLoading() &&
    this.pageNumber() < this.totalPages(),

  );

  readonly firstRecord = computed(() =>

    this.items().length === 0
      ? 0
      : (
          (this.pageNumber() - 1) *
          this.pageSize()
        ) + 1,

  );

  readonly lastRecord = computed(() =>

    this.items().length === 0
      ? 0
      : this.firstRecord() +
        this.items().length - 1,

  );

  // ======================================
  // Load Subscribers
  // ======================================

  load(): void {

    this.cancelRequest();

    const version =
      ++this.requestVersion;

    const request: SubscriberListRequest = {

      search: this.search(),

      status: this.status(),

      pageNumber: this.pageNumber(),

      pageSize: this.pageSize(),

    };

    this._isLoading.set(true);

    this._error.set(null);

    this._data.set(null);

    this.activeRequest =
      this.service
        .getSubscribers(request)
        .pipe(
          timeout(15000),
        )
        .subscribe({

          next: data => {

            if (
              version !== this.requestVersion
            ) {
              return;
            }

            // Handle a page that no longer exists.

            if (
              data.totalPages > 0 &&
              request.pageNumber > data.totalPages
            ) {

              this._pageNumber.set(
                data.totalPages,
              );

              this.load();

              return;

            }

            if (data.totalPages === 0) {

              this._pageNumber.set(1);

            }

            this._data.set(data);

            this._isLoading.set(false);

          },

          error: error => {

            if (
              version !== this.requestVersion
            ) {
              return;
            }

            this._data.set(null);

            this._error.set(
              this.resolveError(error),
            );

            this._isLoading.set(false);

          },

        });

  }

  // ======================================
  // Search
  // ======================================

  setSearch(
    value: string,
  ): void {

    const search =
      value.trim();

    if (search === this.search()) {
      return;
    }

    this._search.set(search);

    this._pageNumber.set(1);

    this.load();

  }

  // ======================================
  // Status Filter
  // ======================================

  setStatus(
    value: string,
  ): void {

    const status =
      value.trim().toUpperCase();

    if (status === this.status()) {
      return;
    }

    this._status.set(status);

    this._pageNumber.set(1);

    this.load();

  }

  // ======================================
  // Page Size
  // ======================================

  setPageSize(
    value: number,
  ): void {

    if (
      !Number.isSafeInteger(value) ||
      value < 1 ||
      value > 100 ||
      value === this.pageSize()
    ) {
      return;
    }

    this._pageSize.set(value);

    this._pageNumber.set(1);

    this.load();

  }

  // ======================================
  // Previous Page
  // ======================================

  previousPage(): void {

    if (!this.hasPreviousPage()) {
      return;
    }

    this._pageNumber.update(
      value => value - 1,
    );

    this.load();

  }

  // ======================================
  // Next Page
  // ======================================

  nextPage(): void {

    if (!this.hasNextPage()) {
      return;
    }

    this._pageNumber.update(
      value => value + 1,
    );

    this.load();

  }

  // ======================================
  // Reset Filters
  // ======================================

  resetFilters(): void {

    this._search.set('');

    this._status.set('');

    this._pageNumber.set(1);

    this.load();

  }

  // ======================================
  // Refresh
  // ======================================

  refresh(): void {

    this.load();

  }

  // ======================================
  // Cancel Active Request
  // ======================================

  private cancelRequest(): void {

    this.activeRequest?.unsubscribe();

    this.activeRequest = null;

  }

  // ======================================
  // Error Handling
  // ======================================

  private resolveError(
    error: unknown,
  ): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:

          return 'Unable to connect to the server.';

        case 400:

          return 'Invalid subscriber list parameters.';

        case 401:

          return 'Your session has expired. Please log in again.';

        case 403:

          return 'You do not have permission to view subscribers.';

        default:

          return 'Unable to retrieve subscribers.';

      }

    }

    return 'Unable to retrieve subscribers. Please try again.';

  }

  // ======================================
  // Destroy
  // ======================================

  ngOnDestroy(): void {

    ++this.requestVersion;

    this.cancelRequest();

    this._data.set(null);

    this._isLoading.set(false);

    this._error.set(null);

  }

}