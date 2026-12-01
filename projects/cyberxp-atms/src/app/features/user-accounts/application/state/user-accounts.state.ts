import {
  Injectable,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  Subscription,
  TimeoutError,
  defer,
  finalize,
  take,
  timeout,
} from 'rxjs';


// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationState,
  AdministrativeAccessState,
  AdministrativeAccessFacade,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';


// ========================================
// Domain Models
// ========================================

import {
  GetUsersRequest,
  UserAccountStatusFilter,
} from '../../domain/models/get-users-request.model';

import {
  GetUsersResult,
} from '../../domain/models/get-users-result.model';

import {
  UserAccount,
} from '../../domain/models/user-account.model';


// ========================================
// Application Service
// ========================================

import {
  UserAccountsService,
} from '../services/user-accounts.service';


// ========================================
// User Accounts State
// ========================================

@Injectable()
export class UserAccountsState
  implements OnDestroy {

  // ======================================
  // Dependencies
  // ======================================

  private readonly service =
    inject(UserAccountsService);

  private readonly authentication =
    inject(AuthenticationState);

  private readonly administrativeAccess =
    inject(AdministrativeAccessState);

  private readonly administrativeAccessFacade =
    inject(AdministrativeAccessFacade);


  // ======================================
  // Configuration
  // ======================================

  private readonly defaultPageSize = 25;

  private readonly requestTimeout = 15_000;

  private readonly readPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.read;


  // ======================================
  // Request Management
  // ======================================

  private activeRequest:
    Subscription | null = null;

  private requestVersion = 0;

  private destroyed = false;


  // ======================================
  // Session State
  // ======================================

  private readonly _sessionGuid =
    signal<string | null>(null);


  // ======================================
  // Filter State
  // ======================================

  private readonly _tenantId =
    signal<number | null>(null);

  private readonly _search =
    signal<string | null>(null);

  private readonly _status =
    signal<UserAccountStatusFilter>('ALL');


  // ======================================
  // Pagination State
  // ======================================

  private readonly _pageNumber =
    signal<number>(1);

  private readonly _pageSize =
    signal<number>(this.defaultPageSize);


  // ======================================
  // Result State
  // ======================================

  private readonly _result =
    signal<GetUsersResult | null>(null);


  // ======================================
  // Request Status
  // ======================================

  private readonly _isLoading =
    signal<boolean>(false);

  private readonly _error =
    signal<string | null>(null);


  // ======================================
  // Session Context Validation
  // ======================================

  private readonly hasCurrentSession =
    computed(() => {

      const currentSessionGuid =
        this.authentication.sessionGuid();

      return (

        currentSessionGuid !== null &&

        currentSessionGuid ===
          this._sessionGuid() &&

        this.authentication.isAuthenticated() &&

        this.authentication.hasValidSession()

      );

    });


  // ======================================
  // Authorized Tenant Context
  // ======================================

  readonly hasAuthorizedTenant =
    computed(() => {

      const tenantId =
        this._tenantId();

      const sessionGuid =
        this._sessionGuid();

      if (

        !this.hasCurrentSession() ||

        tenantId === null ||

        sessionGuid === null ||

        !this.administrativeAccess.isLoaded() ||

        this.administrativeAccess.sessionGuid() !==
          sessionGuid

      ) {

        return false;

      }

      return this.administrativeAccess
        .hasPermission(

          tenantId,

          this.readPermission,

        );

    });


  // ======================================
  // Public Filter Signals
  // ======================================

  readonly tenantId = computed(() =>

    this.hasAuthorizedTenant()

      ? this._tenantId()

      : null,

  );

  readonly search = computed(() =>

    this.hasAuthorizedTenant()

      ? this._search()

      : null,

  );

  readonly status =
    computed<UserAccountStatusFilter>(() =>

      this.hasAuthorizedTenant()

        ? this._status()

        : 'ALL',

    );


  // ======================================
  // Public Pagination Signals
  // ======================================

  readonly pageNumber = computed(() =>

    this.hasAuthorizedTenant()

      ? this._pageNumber()

      : 1,

  );

  readonly pageSize = computed(() =>

    this.hasAuthorizedTenant()

      ? this._pageSize()

      : this.defaultPageSize,

  );


  // ======================================
  // Public Result Signals
  // ======================================

  readonly result = computed(() =>

    this.hasAuthorizedTenant()

      ? this._result()

      : null,

  );

  readonly items =
    computed<readonly UserAccount[]>(() =>

      this.result()?.items ?? [],

    );

  readonly summary = computed(() =>

    this.result()?.summary ?? null,

  );

  readonly totalRecords = computed(() =>

    this.result()?.totalRecords ?? 0,

  );

  readonly totalPages = computed(() =>

    this.result()?.totalPages ?? 0,

  );


  // ======================================
  // Public Request Status
  // ======================================

  readonly isLoading = computed(() =>

    this.hasAuthorizedTenant() &&

    this._isLoading(),

  );

  readonly isLoaded = computed(() =>

    this.result() !== null,

  );

  readonly error = computed(() =>

    this.hasAuthorizedTenant()

      ? this._error()

      : null,

  );


  // ======================================
  // Derived State
  // ======================================

  readonly hasItems = computed(() =>

    this.items().length > 0,

  );

  readonly isEmpty = computed(() =>

    this.isLoaded() &&

    !this.isLoading() &&

    !this.error() &&

    this.items().length === 0,

  );

  readonly hasPreviousPage = computed(() =>

    this.hasAuthorizedTenant() &&

    this.isLoaded() &&

    this.pageNumber() > 1 &&

    !this.isLoading(),

  );

  readonly hasNextPage = computed(() =>

    this.hasAuthorizedTenant() &&

    this.isLoaded() &&

    this.pageNumber() < this.totalPages() &&

    !this.isLoading(),

  );


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    effect(() => {

      const sessionGuid =
        this.authentication.sessionGuid();

      const isAuthenticated =
        this.authentication.isAuthenticated();

      const hasValidSession =
        this.authentication.hasValidSession();

      const tenantId =
        this._tenantId();

      const hasAuthorizedTenant =
        this.hasAuthorizedTenant();


      untracked(() => {

        if (this.destroyed) {

          return;

        }


        // ================================
        // Synchronize Authentication
        // ================================

        this.synchronizeSession(
          sessionGuid,
        );


        // ================================
        // Invalid Authentication
        // ================================

        if (

          !sessionGuid ||

          !isAuthenticated ||

          !hasValidSession

        ) {

          this.clearTenantContext();

          return;

        }


        // ================================
        // Administrative Permission Loss
        // ================================

        if (

          tenantId !== null &&

          this._tenantId() === tenantId &&

          !hasAuthorizedTenant

        ) {

          this.clearTenantContext();

        }

      });

    });

  }


  // ======================================
  // Select Tenant
  // ======================================

  selectTenant(
    tenantId: number | null,
  ): void {

    if (this.destroyed) {

      return;

    }

    this.synchronizeSession(

      this.authentication.sessionGuid(),

    );


    // ====================================
    // Clear Tenant Selection
    // ====================================

    if (tenantId === null) {

      this.clearTenantContext();

      return;

    }


    // ====================================
    // Validate Tenant Identifier
    // ====================================

    if (

      !Number.isSafeInteger(tenantId) ||

      tenantId <= 0

    ) {

      this.clearTenantContext();

      return;

    }


    // ====================================
    // Validate Administrative Permission
    // ====================================

    if (!this.canAccessTenant(tenantId)) {

      this.clearTenantContext();

      return;

    }


    // ====================================
    // Ignore Existing Selection
    // ====================================

    if (this._tenantId() === tenantId) {

      return;

    }


    // ====================================
    // Clear Previous Tenant Context
    // ====================================

    this.clearTenantContext();


    // ====================================
    // Set Selected Tenant
    // ====================================

    this._tenantId.set(tenantId);

    this.load();

  }


  // ======================================
  // Set Search
  // ======================================

  setSearch(
    search: string | null,
  ): void {

    if (!this.canLoad()) {

      return;

    }

    const normalizedSearch =
      search?.trim() || null;

    if (

      normalizedSearch !== null &&

      normalizedSearch.length > 200

    ) {

      return;

    }

    if (

      this._search() === normalizedSearch

    ) {

      return;

    }

    this._search.set(normalizedSearch);

    this._pageNumber.set(1);

    this.load();

  }


  // ======================================
  // Set Status
  // ======================================

  setStatus(
    status: UserAccountStatusFilter,
  ): void {

    if (!this.canLoad()) {

      return;

    }

    if (

      status !== 'ALL' &&

      status !== 'ACTIVE' &&

      status !== 'INACTIVE' &&

      status !== 'LOCKED'

    ) {

      return;

    }

    if (this._status() === status) {

      return;

    }

    this._status.set(status);

    this._pageNumber.set(1);

    this.load();

  }


  // ======================================
  // Set Page Number
  // ======================================

  setPageNumber(
    pageNumber: number,
  ): void {

    if (!this.canLoad()) {

      return;

    }

    const maximumPage =
      Math.max(1, this.totalPages());

    if (

      !Number.isInteger(pageNumber) ||

      pageNumber < 1 ||

      pageNumber > maximumPage

    ) {

      return;

    }

    if (

      this._pageNumber() === pageNumber

    ) {

      return;

    }

    this._pageNumber.set(pageNumber);

    this.load();

  }


  // ======================================
  // Set Page Size
  // ======================================

  setPageSize(
    pageSize: number,
  ): void {

    if (!this.canLoad()) {

      return;

    }

    if (

      !Number.isInteger(pageSize) ||

      pageSize < 1 ||

      pageSize > 100

    ) {

      return;

    }

    if (this._pageSize() === pageSize) {

      return;

    }

    this._pageSize.set(pageSize);

    this._pageNumber.set(1);

    this.load();

  }


  // ======================================
  // Previous Page
  // ======================================

  previousPage(): void {

    if (this.hasPreviousPage()) {

      this.setPageNumber(

        this._pageNumber() - 1,

      );

    }

  }


  // ======================================
  // Next Page
  // ======================================

  nextPage(): void {

    if (this.hasNextPage()) {

      this.setPageNumber(

        this._pageNumber() + 1,

      );

    }

  }


  // ======================================
  // Reset Filters
  // ======================================

  resetFilters(): void {

    if (!this.canLoad()) {

      return;

    }

    this._search.set(null);

    this._status.set('ALL');

    this._pageNumber.set(1);

    this.load();

  }


  // ======================================
  // Refresh
  // ======================================

  refresh(): void {

    if (

      !this.canLoad() ||

      this._isLoading()

    ) {

      return;

    }

    this.load();

  }


  // ======================================
  // Load User Accounts
  // ======================================

  private load(): void {

    if (this.destroyed) {

      return;

    }

    this.synchronizeSession(

      this.authentication.sessionGuid(),

    );

    if (!this.canLoad()) {

      this.clearTenantContext();

      return;

    }

    const tenantId =
      this._tenantId();

    const sessionGuid =
      this._sessionGuid();

    if (

      tenantId === null ||

      sessionGuid === null

    ) {

      return;

    }


    // ====================================
    // Cancel Previous Request
    // ====================================

    this.cancelRequest();

    const version =
      this.requestVersion;


    // ====================================
    // Prepare Request
    // ====================================

    const request: GetUsersRequest = {

      tenantId,

      search: this._search(),

      status: this._status(),

      pageNumber: this._pageNumber(),

      pageSize: this._pageSize(),

    };


    // ====================================
    // Initialize Request State
    // ====================================

    this._result.set(null);

    this._error.set(null);

    this._isLoading.set(true);


    // ====================================
    // Create Request Subscription
    // ====================================

    const requestSubscription =
      new Subscription();

    this.activeRequest =
      requestSubscription;


    // ====================================
    // Execute Request
    // ====================================

    requestSubscription.add(

      defer(() =>

        this.service.getUsers(request),

      ).pipe(

        timeout({

          first: this.requestTimeout,

        }),

        take(1),

        finalize(() => {

          if (

            this.activeRequest ===
              requestSubscription

          ) {

            this.activeRequest = null;

          }

          if (

            this.isCurrentRequest(

              version,

              sessionGuid,

              tenantId,

            )

          ) {

            this._isLoading.set(false);

          }

        }),

      ).subscribe({

        // ================================
        // Successful Response
        // ================================

        next: result => {

          if (

            !this.isCurrentRequest(

              version,

              sessionGuid,

              tenantId,

            )

          ) {

            return;

          }

          this._result.set(result);

          this._pageNumber.set(

            result.pageNumber,

          );

          this._pageSize.set(

            result.pageSize,

          );

        },


        // ================================
        // Failed Response
        // ================================

        error: (error: unknown) => {

          if (

            !this.isCurrentRequest(

              version,

              sessionGuid,

              tenantId,

            )

          ) {

            return;

          }

          this._result.set(null);


          // ==============================
          // Administrative Access Denied
          // ==============================

          if (

            error instanceof HttpErrorResponse &&

            error.status === 403

          ) {

            this.clearTenantContext();

            this.administrativeAccessFacade
              .refresh();

            return;

          }


          // ==============================
          // Other Request Errors
          // ==============================

          this._error.set(

            this.resolveError(error),

          );

        },


        // ================================
        // Empty Response
        // ================================

        complete: () => {

          if (

            !this.isCurrentRequest(

              version,

              sessionGuid,

              tenantId,

            )

          ) {

            return;

          }

          if (

            this._result() === null &&

            this._error() === null

          ) {

            this._error.set(

              'User accounts returned no response.',

            );

          }

        },

      }),

    );

  }


  // ======================================
  // Validate Request Context
  // ======================================

  private isCurrentRequest(

    version: number,

    sessionGuid: string,

    tenantId: number,

  ): boolean {

    return (

      !this.destroyed &&

      version === this.requestVersion &&

      sessionGuid === this._sessionGuid() &&

      sessionGuid ===
        this.authentication.sessionGuid() &&

      tenantId === this._tenantId() &&

      this.canAccessTenant(tenantId)

    );

  }


  // ======================================
  // Validate Tenant Access
  // ======================================

  private canAccessTenant(
    tenantId: number,
  ): boolean {

    const sessionGuid =
      this._sessionGuid();

    return (

      !this.destroyed &&

      this.hasCurrentSession() &&

      sessionGuid !== null &&

      Number.isSafeInteger(tenantId) &&

      tenantId > 0 &&

      this.administrativeAccess.isLoaded() &&

      this.administrativeAccess.sessionGuid() ===
        sessionGuid &&

      this.administrativeAccess.hasPermission(

        tenantId,

        this.readPermission,

      )

    );

  }


  // ======================================
  // Can Load
  // ======================================

  private canLoad(): boolean {

    return (

      !this.destroyed &&

      this.hasAuthorizedTenant()

    );

  }


  // ======================================
  // Cancel Request
  // ======================================

  private cancelRequest(): void {

    // Invalidate callbacks before
    // unsubscribing from the request.

    this.requestVersion++;

    const request =
      this.activeRequest;

    this.activeRequest = null;

    request?.unsubscribe();

    this._isLoading.set(false);

  }


  // ======================================
  // Synchronize Authentication Session
  // ======================================

  private synchronizeSession(
    sessionGuid: string | null,
  ): void {

    if (

      this._sessionGuid() === sessionGuid

    ) {

      return;

    }

    this.clearTenantContext();

    this._pageSize.set(

      this.defaultPageSize,

    );

    this._sessionGuid.set(sessionGuid);

  }


  // ======================================
  // Clear Tenant Context
  // ======================================

  private clearTenantContext(): void {

    this.cancelRequest();

    this._tenantId.set(null);

    this._search.set(null);

    this._status.set('ALL');

    this._pageNumber.set(1);

    this._result.set(null);

    this._error.set(null);

  }


  // ======================================
  // Resolve Error
  // ======================================

  private resolveError(
    error: unknown,
  ): string {

    if (error instanceof TimeoutError) {

      return (

        'The request timed out. ' +

        'Please try again.'

      );

    }

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:

          return 'Unable to connect to the server.';

        case 400:

          return 'Invalid user accounts request.';

        case 401:

          return 'Your session has expired.';

        case 403:

          return (

            'You do not have permission ' +

            'to view these user accounts.'

          );

        case 429:

          return (

            'Too many requests. ' +

            'Please try again later.'

          );

        case 503:

          return (

            'The user accounts service ' +

            'is temporarily unavailable.'

          );

        default:

          return 'Unable to retrieve user accounts.';

      }

    }

    return 'Unable to retrieve user accounts.';

  }


  // ======================================
  // Reset State
  // ======================================

  reset(): void {

    this.clearTenantContext();

    this._pageSize.set(

      this.defaultPageSize,

    );

    this._sessionGuid.set(null);

  }


  // ======================================
  // Destroy
  // ======================================

  ngOnDestroy(): void {

    this.destroyed = true;

    this.reset();

  }

}