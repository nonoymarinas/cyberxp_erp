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
  AdministrativeAccessFacade,
  AdministrativeAccessState,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';


// ========================================
// Domain Models
// ========================================

import {
  GetUserDetailsRequest,
} from '../../domain/models/get-user-details-request.model';

import {
  GetUserDetailsResult,
} from '../../domain/models/get-user-details-result.model';


// ========================================
// Application Service
// ========================================

import {
  GetUserDetailsService,
} from '../services/get-user-details.service';


// ========================================
// User Account Details Status
// ========================================

type UserAccountDetailsStatus =
  | 'IDLE'
  | 'LOADING'
  | 'LOADED'
  | 'NOT_FOUND'
  | 'FAILED';


// ========================================
// User Account Details Snapshot
// ========================================

interface UserAccountDetailsSnapshot {

  readonly sessionGuid: string | null;

  readonly tenantId: number | null;

  readonly userGuid: string | null;

  readonly status: UserAccountDetailsStatus;

  readonly details: GetUserDetailsResult | null;

  readonly error: string | null;

  readonly errorCode: string | null;

}


// ========================================
// User Account Details State
// ========================================

@Injectable()
export class UserAccountDetailsState
  implements OnDestroy {

  // ======================================
  // Dependencies
  // ======================================

  private readonly service =
    inject(GetUserDetailsService);

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly administrativeAccessState =
    inject(AdministrativeAccessState);

  private readonly administrativeAccessFacade =
    inject(AdministrativeAccessFacade);


  // ======================================
  // Configuration
  // ======================================

  private readonly requestTimeoutMs =
    15_000;

  private readonly readPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.read;

  private readonly guidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private readonly emptyGuid =
    '00000000-0000-0000-0000-000000000000';


  // ======================================
  // Request Management
  // ======================================

  private activeRequest:
    Subscription | null = null;

  private requestVersion = 0;

  private destroyed = false;


  // ======================================
  // Internal State
  // ======================================

  private readonly _snapshot =
    signal<UserAccountDetailsSnapshot>(
      this.createInitialSnapshot(),
    );


  // ======================================
  // Authentication Context
  // ======================================

  private readonly validSessionGuid =
    computed(() => {

      if (

        !this.authenticationState.initialized() ||

        !this.authenticationState.isAuthenticated() ||

        !this.authenticationState.hasValidSession()

      ) {

        return null;

      }

      return this.authenticationState.sessionGuid();

    });


  private readonly hasCurrentSession =
    computed(() => {

      const sessionGuid =
        this.validSessionGuid();

      return (

        sessionGuid !== null &&

        sessionGuid ===
          this._snapshot().sessionGuid

      );

    });


  // ======================================
  // Administrative Access Status
  // ======================================

  readonly isAdministrativeAccessLoading =
    this.administrativeAccessState.isLoading;

  readonly isAdministrativeAccessLoaded =
    this.administrativeAccessState.isLoaded;

  readonly administrativeAccessError =
    this.administrativeAccessState.error;


  // ======================================
  // Administrative Context
  // ======================================

  readonly hasAdministrativeContext =
    computed(() => {

      const sessionGuid =
        this.validSessionGuid();

      return (

        this.hasCurrentSession() &&

        sessionGuid !== null &&

        !this.isAdministrativeAccessLoading() &&

        this.isAdministrativeAccessLoaded() &&

        this.administrativeAccessState.sessionGuid()
          === sessionGuid

      );

    });


  // ======================================
  // Selected Tenant
  // ======================================

  readonly tenantId =
    computed(() =>

      this.hasCurrentSession()
        ? this._snapshot().tenantId
        : null,

    );


  // ======================================
  // Selected User
  // ======================================

  readonly userGuid =
    computed(() =>

      this.hasCurrentSession()
        ? this._snapshot().userGuid
        : null,

    );


  // ======================================
  // Tenant Authorization
  // ======================================

  readonly hasAuthorizedTenant =
    computed(() => {

      const tenantId =
        this.tenantId();

      return (

        this.hasAdministrativeContext() &&

        tenantId !== null &&

        this.administrativeAccessState.hasPermission(
          tenantId,
          this.readPermission,
        )

      );

    });


  // ======================================
  // Selected Tenant Information
  // ======================================

  readonly selectedTenant =
    computed(() => {

      const tenantId =
        this.tenantId();

      if (

        tenantId === null ||

        !this.hasAuthorizedTenant()

      ) {

        return null;

      }

      return this.administrativeAccessState
        .getTenant(tenantId) ?? null;

    });


  // ======================================
  // Retrieval Status
  // ======================================

  readonly status =
    computed<UserAccountDetailsStatus>(() =>

      this.hasCurrentSession()
        ? this._snapshot().status
        : 'IDLE',

    );

  readonly isIdle =
    computed(() =>
      this.status() === 'IDLE',
    );

  readonly isLoading =
    computed(() =>
      this.status() === 'LOADING',
    );

  readonly isLoaded =
    computed(() =>

      this.status() === 'LOADED' &&

      this.hasAuthorizedTenant() &&

      this._snapshot().details !== null,

    );

  readonly isNotFound =
    computed(() =>
      this.status() === 'NOT_FOUND',
    );

  readonly isFailed =
    computed(() =>
      this.status() === 'FAILED',
    );


  // ======================================
  // User Account Details
  // ======================================

  readonly details =
    computed<GetUserDetailsResult | null>(() => {

      if (

        !this.hasCurrentSession() ||

        !this.hasAuthorizedTenant() ||

        this.status() !== 'LOADED'

      ) {

        return null;

      }

      return this._snapshot().details;

    });


  // ======================================
  // Error State
  // ======================================

  readonly error =
    computed(() =>

      this.hasCurrentSession()
        ? this._snapshot().error
        : null,

    );

  readonly errorCode =
    computed(() =>

      this.hasCurrentSession()
        ? this._snapshot().errorCode
        : null,

    );


  // ======================================
  // Refresh Availability
  // ======================================

  readonly canRefresh =
    computed(() =>

      this.hasCurrentSession() &&

      this.hasAuthorizedTenant() &&

      this.tenantId() !== null &&

      this.userGuid() !== null &&

      this.errorCode() !== 'ACCESS_DENIED' &&

      !this.isLoading(),

    );


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    effect(() => {

      const sessionGuid =
        this.validSessionGuid();

      const snapshot =
        this._snapshot();

      const isAccessLoading =
        this.isAdministrativeAccessLoading();

      const isAccessLoaded =
        this.isAdministrativeAccessLoaded();

      const hasAuthorizedTenant =
        this.hasAuthorizedTenant();


      untracked(() => {

        if (this.destroyed) {

          return;

        }


        // ================================
        // Authentication Invalidated
        // ================================

        if (

          sessionGuid === null ||

          (

            snapshot.sessionGuid !== null &&

            snapshot.sessionGuid !== sessionGuid

          )

        ) {

          this.clear();

          return;

        }


        // ================================
        // No Selected User
        // ================================

        if (

          snapshot.sessionGuid === null ||

          snapshot.tenantId === null ||

          snapshot.userGuid === null

        ) {

          return;

        }


        // ================================
        // Administrative Context Changed
        // ================================

        if (

          isAccessLoading ||

          !isAccessLoaded

        ) {

          if (

            snapshot.status === 'LOADING' ||

            snapshot.status === 'LOADED'

          ) {

            this.cancelRequest();

            this.setFailed(
              'Administrative access is unavailable.',
              'ADMINISTRATIVE_ACCESS_UNAVAILABLE',
            );

          }

          return;

        }


        // ================================
        // Tenant Permission Lost
        // ================================

        if (!hasAuthorizedTenant) {

          if (

            snapshot.errorCode !== 'ACCESS_DENIED' ||

            snapshot.details !== null

          ) {

            this.cancelRequest();

            this.setFailed(
              'You do not have permission to view ' +
              'user accounts within this tenant.',
              'ACCESS_DENIED',
            );

          }

        }

      });

    });

  }


  // ======================================
  // Load User Details
  // ======================================

  loadDetails(
    tenantId: number,
    userGuid: string,
  ): void {

    if (this.destroyed) {

      return;

    }


    // ====================================
    // Cancel Previous Request
    // ====================================

    this.cancelRequest();


    // ====================================
    // Resolve Authentication Context
    // ====================================

    const sessionGuid =
      this.validSessionGuid();

    if (sessionGuid === null) {

      this.clear();

      return;

    }


    // ====================================
    // Normalize Target User GUID
    // ====================================

    const normalizedUserGuid =

      typeof userGuid === 'string'

        ? userGuid.trim().toLowerCase()

        : '';


    // ====================================
    // Validate Request Context
    // ====================================

    if (

      !Number.isSafeInteger(tenantId) ||

      tenantId <= 0 ||

      !this.guidPattern.test(normalizedUserGuid) ||

      normalizedUserGuid === this.emptyGuid

    ) {

      this._snapshot.set({

        ...this.createInitialSnapshot(),

        sessionGuid,

        status: 'FAILED',

        error:
          'Invalid user account details request.',

        errorCode:
          'INVALID_REQUEST',

      });

      return;

    }


    // ====================================
    // Establish Selected User Context
    // ====================================

    this._snapshot.set({

      sessionGuid,

      tenantId,

      userGuid:
        normalizedUserGuid,

      status: 'IDLE',

      details: null,

      error: null,

      errorCode: null,

    });


    // ====================================
    // Validate Administrative Context
    // ====================================

    if (!this.hasAdministrativeContext()) {

      this.setFailed(
        'Administrative access is unavailable.',
        'ADMINISTRATIVE_ACCESS_UNAVAILABLE',
      );

      this.administrativeAccessFacade
        .ensureLoaded();

      return;

    }


    // ====================================
    // Validate Tenant Authorization
    // ====================================

    if (!this.hasAuthorizedTenant()) {

      this.setFailed(
        'You do not have permission to view ' +
        'user accounts within this tenant.',
        'ACCESS_DENIED',
      );

      return;

    }


    // ====================================
    // Construct Request
    // ====================================

    const request: GetUserDetailsRequest =
      Object.freeze({

        tenantId,

        userGuid:
          normalizedUserGuid,

      });


    // ====================================
    // Execute Retrieval
    // ====================================

    this.executeRequest(
      sessionGuid,
      request,
    );

  }


  // ======================================
  // Execute User Details Request
  // ======================================

  private executeRequest(
    sessionGuid: string,
    request: GetUserDetailsRequest,
  ): void {

    const version =
      ++this.requestVersion;


    // ====================================
    // Begin Loading
    // ====================================

    this.updateSnapshot({

      status: 'LOADING',

      details: null,

      error: null,

      errorCode: null,

    });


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
        this.service.getUserDetails(request),
      ).pipe(

        timeout({
          first: this.requestTimeoutMs,
        }),

        take(1),

        finalize(() => {

          if (

            this.activeRequest ===
              requestSubscription

          ) {

            this.activeRequest = null;

          }

        }),

      ).subscribe({

        // ================================
        // Successful Retrieval
        // ================================

        next: result => {

          if (

            !this.isCurrentRequest(
              version,
              sessionGuid,
              request,
            )

          ) {

            return;

          }


          // ==============================
          // Revalidate Tenant Authorization
          // ==============================

          if (!this.hasAuthorizedTenant()) {

            this.setFailed(
              'Administrative access changed ' +
              'during user details retrieval.',
              'ACCESS_CONTEXT_CHANGED',
            );

            return;

          }


          // ==============================
          // Validate Returned Identity
          // ==============================

          if (

            result.tenantId !==
              request.tenantId ||

            result.userGuid.toLowerCase() !==
              request.userGuid

          ) {

            this.setFailed(
              'The returned account does not ' +
              'match the requested user.',
              'INVALID_RESPONSE',
            );

            return;

          }


          // ==============================
          // Store Authorized Result
          // ==============================

          this.updateSnapshot({

            status: 'LOADED',

            details: result,

            error: null,

            errorCode: null,

          });

        },


        // ================================
        // Retrieval Failure
        // ================================

        error: (error: unknown) => {

          if (

            !this.isCurrentRequest(
              version,
              sessionGuid,
              request,
            )

          ) {

            return;

          }

          this.handleRequestError(error);

        },


        // ================================
        // Empty Observable Response
        // ================================

        complete: () => {

          if (

            this.isCurrentRequest(
              version,
              sessionGuid,
              request,
            ) &&

            this.isLoading()

          ) {

            this.setFailed(
              'The server returned no user details.',
              'EMPTY_RESPONSE',
            );

          }

        },

      }),

    );

  }


  // ======================================
  // Handle Request Error
  // ======================================

  private handleRequestError(
    error: unknown,
  ): void {

    // ====================================
    // Request Timeout
    // ====================================

    if (error instanceof TimeoutError) {

      this.setFailed(
        'User details retrieval timed out. ' +
        'Please try again.',
        'REQUEST_TIMEOUT',
      );

      return;

    }


    // ====================================
    // HTTP Errors
    // ====================================

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        // ================================
        // Network Failure
        // ================================

        case 0:

          this.setFailed(
            'Unable to connect to the server. ' +
            'Please try again.',
            'NETWORK_ERROR',
          );

          return;


        // ================================
        // Invalid Request
        // ================================

        case 400:

          this.setFailed(
            'Invalid user account details request.',
            'INVALID_REQUEST',
          );

          return;


        // ================================
        // Authentication Required
        // ================================

        case 401:

          this.setFailed(
            'Authentication is required.',
            'UNAUTHORIZED',
          );

          return;


        // ================================
        // Administrative Access Denied
        // ================================

        case 403:

          this.setFailed(
            'You do not have permission to view ' +
            'this user account.',
            'ACCESS_DENIED',
          );

          // Do not automatically refresh
          // administrative permissions here.
          //
          // Permission rechecking must be
          // explicitly initiated by the user.

          return;


        // ================================
        // User Not Found
        // ================================

        case 404:

          this.updateSnapshot({

            status: 'NOT_FOUND',

            details: null,

            error:
              'The requested user account ' +
              'was not found.',

            errorCode:
              'USER_NOT_FOUND',

          });

          return;


        // ================================
        // Unexpected HTTP Failure
        // ================================

        default:

          this.setFailed(
            'Unable to retrieve user details. ' +
            'Please try again.',
            'USER_DETAILS_REQUEST_FAILED',
          );

          return;

      }

    }


    // ====================================
    // Local Authentication Context Changed
    // ====================================

    if (!this.hasCurrentSession()) {

      this.clear();

      return;

    }


    // ====================================
    // Local Administrative Context Changed
    // ====================================

    if (!this.hasAdministrativeContext()) {

      this.setFailed(
        'Administrative access is unavailable.',
        'ADMINISTRATIVE_ACCESS_UNAVAILABLE',
      );

      return;

    }

    if (!this.hasAuthorizedTenant()) {

      this.setFailed(
        'Administrative permission denied.',
        'ACCESS_DENIED',
      );

      return;

    }


    // ====================================
    // Invalid or Unexpected Response
    // ====================================

    this.setFailed(
      'Unable to process the user details response.',
      'INVALID_RESPONSE',
    );

  }


  // ======================================
  // Refresh User Details
  // ======================================

  refresh(): void {

    if (

      this.destroyed ||

      !this.canRefresh()

    ) {

      return;

    }

    const tenantId =
      this.tenantId();

    const userGuid =
      this.userGuid();

    if (

      tenantId === null ||

      userGuid === null

    ) {

      return;

    }

    this.loadDetails(
      tenantId,
      userGuid,
    );

  }


  // ======================================
  // Retry Administrative Access
  // ======================================

  retryAdministrativeAccess(): void {

    if (

      this.destroyed ||

      this.validSessionGuid() === null ||

      this.isAdministrativeAccessLoading() ||

      this.isLoading()

    ) {

      return;

    }

    this.administrativeAccessFacade
      .refresh();

  }


  // ======================================
  // Validate Current Request
  // ======================================

  private isCurrentRequest(
    version: number,
    sessionGuid: string,
    request: GetUserDetailsRequest,
  ): boolean {

    const snapshot =
      this._snapshot();

    return (

      !this.destroyed &&

      version === this.requestVersion &&

      this.validSessionGuid() === sessionGuid &&

      snapshot.sessionGuid === sessionGuid &&

      snapshot.tenantId === request.tenantId &&

      snapshot.userGuid === request.userGuid

    );

  }


  // ======================================
  // Set Failed State
  // ======================================

  private setFailed(
    message: string,
    errorCode: string,
  ): void {

    this.updateSnapshot({

      status: 'FAILED',

      details: null,

      error: message,

      errorCode,

    });

  }


  // ======================================
  // Update Snapshot
  // ======================================

  private updateSnapshot(
    changes: Partial<UserAccountDetailsSnapshot>,
  ): void {

    this._snapshot.update(snapshot => ({

      ...snapshot,

      ...changes,

    }));

  }


  // ======================================
  // Create Initial Snapshot
  // ======================================

  private createInitialSnapshot():
    UserAccountDetailsSnapshot {

    return {

      sessionGuid: null,

      tenantId: null,

      userGuid: null,

      status: 'IDLE',

      details: null,

      error: null,

      errorCode: null,

    };

  }


  // ======================================
  // Cancel Active Request
  // ======================================

  private cancelRequest(): void {

    ++this.requestVersion;

    const request =
      this.activeRequest;

    this.activeRequest = null;

    request?.unsubscribe();

  }


  // ======================================
  // Clear State
  // ======================================

  clear(): void {

    const snapshot =
      this._snapshot();

    if (

      snapshot.sessionGuid === null &&

      snapshot.status === 'IDLE' &&

      this.activeRequest === null

    ) {

      return;

    }

    this.cancelRequest();

    this._snapshot.set(
      this.createInitialSnapshot(),
    );

  }


  // ======================================
  // Destroy State
  // ======================================

  ngOnDestroy(): void {

    this.destroyed = true;

    this.clear();

  }

}