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
  CreateUserRequest,
} from '../../domain/models/create-user-request.model';

import {
  CreateUserResult,
} from '../../domain/models/create-user-result.model';

import {
  CreateUserStatus,
} from '../../domain/models/create-user-status.model';


// ========================================
// Application Errors
// ========================================

import {
  CreateUserPreconditionError,
} from '../errors/create-user-precondition.error';


// ========================================
// Application Service
// ========================================

import {
  CreateUserService,
} from '../services/create-user.service';


// ========================================
// Create User Snapshot
// ========================================

interface CreateUserSnapshot {

  readonly sessionGuid: string | null;

  readonly tenantId: number | null;

  readonly status: CreateUserStatus;

  readonly result: CreateUserResult | null;

  readonly error: string | null;

  readonly errorCode: string | null;

}


// ========================================
// Create User State
// ========================================

@Injectable()
export class CreateUserState
  implements OnDestroy {

  // ======================================
  // Dependencies
  // ======================================

  private readonly service =
    inject(CreateUserService);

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
    30_000;

  private readonly createPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.create;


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
    signal<CreateUserSnapshot>(
      this.createInitialSnapshot(null),
    );


  // ======================================
  // Valid Authentication Session
  // ======================================

  private readonly validSessionGuid =
    computed<string | null>(() => {

      if (

        !this.authenticationState.initialized() ||

        !this.authenticationState.isAuthenticated() ||

        !this.authenticationState.hasValidSession()

      ) {

        return null;

      }

      return this.authenticationState.sessionGuid();

    });


  // ======================================
  // Authentication Context
  // ======================================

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

  readonly isTenantsLoading =
    this.administrativeAccessState.isLoading;

  readonly isTenantsLoaded =
    this.administrativeAccessState.isLoaded;

  readonly tenantsError =
    this.administrativeAccessState.error;


  // ======================================
  // Administrative Context
  // ======================================

  private readonly hasAdministrativeContext =
    computed(() => {

      const sessionGuid =
        this.validSessionGuid();

      return (

        this.hasCurrentSession() &&

        sessionGuid !== null &&

        this.administrativeAccessState.isLoaded() &&

        this.administrativeAccessState.sessionGuid() ===
          sessionGuid

      );

    });


  // ======================================
  // Authorized Tenants
  // ======================================

  readonly authorizedTenants = computed(() => {

    if (!this.hasAdministrativeContext()) {

      return [];

    }

    return this.administrativeAccessState
      .getTenantsByPermission(
        this.createPermission,
      );

  });


  // ======================================
  // Tenant Options
  // ======================================

  readonly tenantOptions = computed(() =>

    this.authorizedTenants().map(tenant => ({

      id: tenant.tenantId,

      name: tenant.tenantName,

      code: tenant.tenantCode,

      disabled: false,

    })),

  );


  // ======================================
  // Selected Tenant
  // ======================================

  readonly tenantId = computed(() =>

    this.hasCurrentSession()

      ? this._snapshot().tenantId

      : null,

  );

  readonly selectedTenant = computed(() => {

    const tenantId =
      this.tenantId();

    if (tenantId === null) {

      return null;

    }

    return this.authorizedTenants().find(

      tenant =>
        tenant.tenantId === tenantId,

    ) ?? null;

  });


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

          this.createPermission,

        )

      );

    });


  // ======================================
  // Public Status
  // ======================================

  readonly status =
    computed<CreateUserStatus>(() =>

      this.hasCurrentSession()

        ? this._snapshot().status

        : 'IDLE',

    );


  // ======================================
  // Derived Status
  // ======================================

  readonly isIdle = computed(() =>

    this.status() === 'IDLE',

  );

  readonly isSubmitting = computed(() =>

    this.status() === 'SUBMITTING',

  );

  readonly isSuccess = computed(() =>

    this.status() === 'SUCCESS',

  );

  readonly isFailed = computed(() =>

    this.status() === 'FAILED',

  );

  readonly isUncertain = computed(() =>

    this.status() === 'UNCERTAIN',

  );


  // ======================================
  // Submission Availability
  // ======================================

  readonly canSubmit = computed(() =>

    this.hasAuthorizedTenant() &&

    !this.isTenantsLoading() &&

    (

      this.isIdle() ||

      this.isFailed()

    ),

  );


  // ======================================
  // Tenant Selection Availability
  // ======================================

  readonly canSelectTenant = computed(() =>

    this.hasAdministrativeContext() &&

    !this.isTenantsLoading() &&

    (

      this.isIdle() ||

      this.isFailed()

    ),

  );


  // ======================================
  // Creation Result
  // ======================================

  readonly result = computed(() =>

    this.hasCurrentSession() &&

    this.hasAuthorizedTenant() &&

    this.isSuccess()

      ? this._snapshot().result

      : null,

  );


  // ======================================
  // Error State
  // ======================================

  readonly error = computed(() =>

    this.hasCurrentSession()

      ? this._snapshot().error

      : null,

  );

  readonly errorCode = computed(() =>

    this.hasCurrentSession()

      ? this._snapshot().errorCode

      : null,

  );


  // ======================================
  // Navigation Protection
  // ======================================

  readonly requiresNavigationConfirmation =
    computed(() =>

      this.isSubmitting() ||

      this.isUncertain(),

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

      const isTenantsLoading =
        this.isTenantsLoading();

      const isTenantsLoaded =
        this.isTenantsLoaded();

      const hasAuthorizedTenant =
        this.hasAuthorizedTenant();


      untracked(() => {

        if (this.destroyed) {

          return;

        }


        // ================================
        // Invalid Authentication
        // ================================

        if (sessionGuid === null) {

          this.clearSession();

          return;

        }


        // ================================
        // Authentication Session Changed
        // ================================

        if (
          snapshot.sessionGuid !== sessionGuid
        ) {

          this.synchronizeSession(
            sessionGuid,
          );

          return;

        }


        // ================================
        // Administrative Access Loading
        // ================================

        if (isTenantsLoading) {

          return;

        }


        // ================================
        // Administrative Context Unavailable
        // ================================

        if (!isTenantsLoaded) {

          return;

        }


        // ================================
        // Confirmed Permission Loss
        // ================================

        if (

          snapshot.tenantId !== null &&

          !hasAuthorizedTenant

        ) {

          this.handlePermissionLoss();

        }

      });

    });

  }


  // ======================================
  // Initialize
  // ======================================

  initialize(): void {

    if (this.destroyed) {

      return;

    }

    const sessionGuid =
      this.validSessionGuid();

    if (sessionGuid === null) {

      this.clearSession();

      return;

    }

    this.synchronizeSession(
      sessionGuid,
    );

    this.administrativeAccessFacade
      .ensureLoaded();

  }


  // ======================================
  // Select Tenant
  // ======================================

  selectTenant(
    tenantId: number | null,
  ): void {

    if (

      this.destroyed ||

      !this.canSelectTenant()

    ) {

      return;

    }


    // ====================================
    // Clear Tenant Selection
    // ====================================

    if (tenantId === null) {

      this.updateSnapshot({

        tenantId: null,

        status: 'IDLE',

        result: null,

        error: null,

        errorCode: null,

      });

      return;

    }


    // ====================================
    // Validate Tenant Identifier
    // ====================================

    if (

      !Number.isSafeInteger(tenantId) ||

      tenantId <= 0

    ) {

      return;

    }


    // ====================================
    // Validate Tenant Permission
    // ====================================

    if (!this.canAccessTenant(tenantId)) {

      return;

    }


    // ====================================
    // Ignore Existing Selection
    // ====================================

    if (this.tenantId() === tenantId) {

      return;

    }


    // ====================================
    // Update Selected Tenant
    // ====================================

    this.updateSnapshot({

      tenantId,

      status: 'IDLE',

      result: null,

      error: null,

      errorCode: null,

    });

  }


  // ======================================
  // Create User
  // ======================================

  submit(
    request: CreateUserRequest,
  ): void {

    if (

      this.destroyed ||

      !this.canSubmit() ||

      this.activeRequest !== null

    ) {

      return;

    }


    // ====================================
    // Capture Current Context
    // ====================================

    const tenantId =
      this.tenantId();

    const sessionGuid =
      this.validSessionGuid();

    if (

      tenantId === null ||

      sessionGuid === null ||

      !this.canAccessTenant(tenantId)

    ) {

      return;

    }


    // ====================================
    // Validate Request Context
    // ====================================

    if (

      !request ||

      typeof request !== 'object' ||

      Array.isArray(request) ||

      request.tenantId !== tenantId

    ) {

      this.setFailed(

        'The selected tenant does not match the request.',

        'INVALID_TENANT_CONTEXT',

      );

      return;

    }


    // ====================================
    // Capture Immutable Request
    // ====================================

    const submittedRequest: CreateUserRequest =
      Object.freeze({

        tenantId,

        username: request.username,

        displayName: request.displayName,

        email: request.email,

      });


    // ====================================
    // Capture Request Version
    // ====================================

    const version =
      ++this.requestVersion;


    // ====================================
    // Begin Submission
    // ====================================

    this.updateSnapshot({

      status: 'SUBMITTING',

      result: null,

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
    // Execute Create User Request
    // ====================================

    requestSubscription.add(

      defer(() =>

        this.service.createUser(
          submittedRequest,
        ),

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
        // Successful Creation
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


          // ==============================
          // Restrict Result Visibility
          // ==============================

          if (!this.canAccessTenant(tenantId)) {

            this.updateSnapshot({

              status: 'SUCCESS',

              result: null,

              error:

                'User creation succeeded, but the ' +

                'result is unavailable because ' +

                'administrative access changed.',

              errorCode:
                'RESULT_ACCESS_UNAVAILABLE',

            });

            return;

          }


          // ==============================
          // Store Creation Result
          // ==============================

          this.updateSnapshot({

            status: 'SUCCESS',

            result,

            error: null,

            errorCode: null,

          });

        },


        // ================================
        // Failed Submission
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

          this.handleSubmissionError(error);

        },


        // ================================
        // Request Completed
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

          if (this.isSubmitting()) {

            this.setUncertain(

              'No creation result was received. ' +

              'Verify whether the user was created.',

              'EMPTY_RESPONSE',

            );

          }

        },

      }),

    );

  }


  // ======================================
  // Handle Submission Error
  // ======================================

  private handleSubmissionError(
    error: unknown,
  ): void {

    // ====================================
    // Pre-Submission Validation Error
    // ====================================

    if (
      error instanceof CreateUserPreconditionError
    ) {

      this.setFailed(

        error.message,

        error.errorCode,

      );

      if (
        error.errorCode === 'ACCESS_DENIED'
      ) {

        this.administrativeAccessFacade
          .refresh();

      }

      return;

    }


    // ====================================
    // Request Timeout
    // ====================================

    if (error instanceof TimeoutError) {

      this.setUncertain(

        'The request timed out. The user may ' +

        'already have been created. Verify the ' +

        'account before submitting again.',

        'REQUEST_TIMEOUT',

      );

      return;

    }


    // ====================================
    // HTTP Errors
    // ====================================

    if (error instanceof HttpErrorResponse) {

      const errorCode =
        this.extractErrorCode(error);

      switch (error.status) {

        // ================================
        // Invalid Request
        // ================================

        case 400:

          if (errorCode === 'INVALID_REQUEST') {

            this.setFailed(

              'Invalid user information. ' +

              'Please review the entered values.',

              errorCode,

            );

            return;

          }

          break;


        // ================================
        // Unauthorized
        // ================================

        case 401:

          if (errorCode === 'UNAUTHORIZED') {

            this.setFailed(

              'Your authentication session ' +

              'is no longer valid.',

              errorCode,

            );

            return;

          }

          break;


        // ================================
        // Forbidden
        // ================================

        case 403:

          if (errorCode === 'ACCESS_DENIED') {

            this.setFailed(

              'You do not have permission to ' +

              'create users for this tenant.',

              errorCode,

            );

            this.administrativeAccessFacade
              .refresh();

            return;

          }

          if (

            errorCode === 'CSRF_VALIDATION_FAILED'

          ) {

            this.setFailed(

              'The request failed security validation.',

              errorCode,

            );

            return;

          }

          break;


        // ================================
        // Identity Conflict
        // ================================

        case 409:

          if (

            errorCode === 'USER_IDENTITY_CONFLICT'

          ) {

            this.setFailed(

              'The requested user identity ' +

              'is unavailable. Review the username ' +

              'and email address.',

              errorCode,

            );

            return;

          }

          break;

      }


      // ==================================
      // Unconfirmed HTTP Failure
      // ==================================

      this.setUncertain(

        'User creation could not be confirmed. ' +

        'Verify whether the account exists ' +

        'before submitting again.',

        errorCode ?? 'UNCONFIRMED_HTTP_ERROR',

      );

      return;

    }


    // ====================================
    // Unclassified Error
    // ====================================

    this.setUncertain(

      'The creation result could not be verified. ' +

      'Do not submit again until the account ' +

      'status has been checked.',

      'UNCONFIRMED_CREATION_RESULT',

    );

  }


  // ======================================
  // Extract Backend Error Code
  // ======================================

  private extractErrorCode(
    error: HttpErrorResponse,
  ): string | null {

    const response: unknown =
      error.error;

    if (

      !response ||

      typeof response !== 'object' ||

      Array.isArray(response)

    ) {

      return null;

    }

    const envelope =
      response as {

        success?: unknown;

        errorCode?: unknown;

      };

    if (

      envelope.success !== false ||

      typeof envelope.errorCode !== 'string' ||

      envelope.errorCode.length === 0

    ) {

      return null;

    }

    return envelope.errorCode;

  }


  // ======================================
  // Set Confirmed Failure
  // ======================================

  private setFailed(

    message: string,

    errorCode: string,

  ): void {

    this.updateSnapshot({

      status: 'FAILED',

      result: null,

      error: message,

      errorCode,

    });

  }


  // ======================================
  // Set Uncertain Outcome
  // ======================================

  private setUncertain(

    message: string,

    errorCode: string,

  ): void {

    this.updateSnapshot({

      status: 'UNCERTAIN',

      result: null,

      error: message,

      errorCode,

    });

  }


  // ======================================
  // Handle Permission Loss
  // ======================================

  private handlePermissionLoss(): void {

    const snapshot =
      this._snapshot();


    // ====================================
    // Permission Lost During Submission
    // ====================================

    if (snapshot.status === 'SUBMITTING') {

      this.cancelRequest();

      this.updateSnapshot({

        tenantId: null,

        status: 'UNCERTAIN',

        result: null,

        error:

          'Administrative access changed during ' +

          'submission. Verify whether the user ' +

          'was created.',

        errorCode: 'ACCESS_CONTEXT_CHANGED',

      });

      return;

    }


    // ====================================
    // Preserve Uncertain Outcome
    // ====================================

    if (snapshot.status === 'UNCERTAIN') {

      this.updateSnapshot({

        tenantId: null,

        result: null,

      });

      return;

    }


    // ====================================
    // Preserve Confirmed Success
    // ====================================

    if (snapshot.status === 'SUCCESS') {

      this.updateSnapshot({

        tenantId: null,

        result: null,

        error:

          'User creation succeeded, but the ' +

          'result is no longer available.',

        errorCode:
          'RESULT_ACCESS_UNAVAILABLE',

      });

      return;

    }


    // ====================================
    // Clear Unauthorized Tenant
    // ====================================

    this.updateSnapshot({

      tenantId: null,

      result: null,

    });

  }


  // ======================================
  // Retry Administrative Access
  // ======================================

  retryAdministrativeAccess(): void {

    if (

      this.destroyed ||

      !this.hasCurrentSession() ||

      this.isSubmitting() ||

      this.isTenantsLoading()

    ) {

      return;

    }

    this.administrativeAccessFacade
      .refresh();

  }


  // ======================================
  // Create Another User
  // ======================================

  createAnother(): void {

    if (

      this.destroyed ||

      !this.hasCurrentSession() ||

      !this.isSuccess() ||

      this.activeRequest !== null

    ) {

      return;

    }

    const tenantId =
      this.hasAuthorizedTenant()

        ? this.tenantId()

        : null;

    this.updateSnapshot({

      tenantId,

      status: 'IDLE',

      result: null,

      error: null,

      errorCode: null,

    });

  }


  // ======================================
  // Acknowledge Uncertain Outcome
  // ======================================

  acknowledgeUncertainOutcome(
    accountStatusVerified: boolean,
  ): void {

    if (

      this.destroyed ||

      !this.hasCurrentSession() ||

      !this.isUncertain() ||

      this.activeRequest !== null ||

      accountStatusVerified !== true

    ) {

      return;

    }

    const tenantId =
      this.hasAuthorizedTenant()

        ? this.tenantId()

        : null;

    this.updateSnapshot({

      tenantId,

      status: 'IDLE',

      result: null,

      error: null,

      errorCode: null,

    });

  }


  // ======================================
  // Validate Tenant Access
  // ======================================

  private canAccessTenant(
    tenantId: number,
  ): boolean {

    return (

      !this.destroyed &&

      this.hasAdministrativeContext() &&

      Number.isSafeInteger(tenantId) &&

      tenantId > 0 &&

      this.administrativeAccessState.hasPermission(

        tenantId,

        this.createPermission,

      )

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

    const snapshot =
      this._snapshot();

    return (

      !this.destroyed &&

      version === this.requestVersion &&

      this.hasCurrentSession() &&

      sessionGuid === snapshot.sessionGuid &&

      sessionGuid === this.validSessionGuid() &&

      tenantId === snapshot.tenantId

    );

  }


  // ======================================
  // Create Initial Snapshot
  // ======================================

  private createInitialSnapshot(
    sessionGuid: string | null,
  ): CreateUserSnapshot {

    return {

      sessionGuid,

      tenantId: null,

      status: 'IDLE',

      result: null,

      error: null,

      errorCode: null,

    };

  }


  // ======================================
  // Update Snapshot
  // ======================================

  private updateSnapshot(
    changes: Partial<CreateUserSnapshot>,
  ): void {

    this._snapshot.update(snapshot => ({

      ...snapshot,

      ...changes,

    }));

  }


  // ======================================
  // Synchronize Session
  // ======================================

  private synchronizeSession(
    sessionGuid: string,
  ): void {

    if (

      this._snapshot().sessionGuid ===
        sessionGuid

    ) {

      return;

    }

    this.cancelRequest();

    this._snapshot.set(

      this.createInitialSnapshot(
        sessionGuid,
      ),

    );

  }


  // ======================================
  // Clear Session
  // ======================================

  private clearSession(): void {

    const snapshot =
      this._snapshot();

    if (

      snapshot.sessionGuid === null &&

      snapshot.tenantId === null &&

      snapshot.status === 'IDLE' &&

      snapshot.result === null &&

      snapshot.error === null &&

      snapshot.errorCode === null &&

      this.activeRequest === null

    ) {

      return;

    }

    this.cancelRequest();

    this._snapshot.set(

      this.createInitialSnapshot(null),

    );

  }


  // ======================================
  // Cancel Request
  // ======================================

  private cancelRequest(): void {

    this.requestVersion++;

    const request =
      this.activeRequest;

    this.activeRequest = null;

    request?.unsubscribe();

  }


  // ======================================
  // Destroy
  // ======================================

  ngOnDestroy(): void {

    this.destroyed = true;

    this.clearSession();

  }

}