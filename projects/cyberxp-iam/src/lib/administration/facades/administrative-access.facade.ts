import {
  Injectable,
  OnDestroy,
  effect,
  inject,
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
  timeout,
} from 'rxjs';


// ========================================
// Authentication State
// ========================================

import {
  AuthenticationState,
} from '../../authentication/state/authentication.state';


// ========================================
// Administration Service
// ========================================

import {
  AdministrativeAccessService,
} from '../services/administrative-access.service';


// ========================================
// Administration State
// ========================================

import {
  AdministrativeAccessState,
} from '../state/administrative-access.state';


// ========================================
// Administrative Access Facade
// ========================================

@Injectable({
  providedIn: 'root',
})
export class AdministrativeAccessFacade
  implements OnDestroy {

  // ======================================
  // Dependencies
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly service =
    inject(AdministrativeAccessService);

  private readonly state =
    inject(AdministrativeAccessState);


  // ======================================
  // Configuration
  // ======================================

  private readonly requestTimeoutMs =
    15_000;


  // ======================================
  // Request Management
  // ======================================

  private activeRequest:
    Subscription | null = null;

  private requestVersion = 0;

  private currentSessionGuid:
    string | null = null;

  private destroyed = false;


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    // ====================================
    // Monitor Authentication Session
    // ====================================

    effect(() => {

      const sessionGuid =
        this.authenticationState.sessionGuid();

      untracked(() => {

        this.synchronizeSession(
          sessionGuid,
        );

      });

    });

  }


  // ======================================
  // Ensure Administrative Access Is Loaded
  // ======================================

  ensureLoaded(): void {

    if (this.destroyed) {

      return;

    }

    const sessionGuid =
      this.authenticationState.sessionGuid();

    this.synchronizeSession(
      sessionGuid,
    );

    if (!sessionGuid) {

      return;

    }

    if (
      this.state.isLoading() ||
      this.state.isLoaded()
    ) {

      return;

    }

    this.load(sessionGuid);

  }


  // ======================================
  // Refresh Administrative Access
  // ======================================

  refresh(): void {

    if (this.destroyed) {

      return;

    }

    const sessionGuid =
      this.authenticationState.sessionGuid();

    if (
      sessionGuid !==
        this.currentSessionGuid
    ) {

      this.synchronizeSession(
        sessionGuid,
      );

      return;

    }

    if (!sessionGuid) {

      this.reset();

      return;

    }

    this.load(sessionGuid);

  }


  // ======================================
  // Synchronize Authentication Session
  // ======================================

  private synchronizeSession(
    sessionGuid: string | null,
  ): void {

    if (this.destroyed) {

      return;

    }

    if (
      sessionGuid ===
        this.currentSessionGuid
    ) {

      return;

    }


    // ====================================
    // Cancel Previous Session Request
    // ====================================

    this.cancelActiveRequest();


    // ====================================
    // Clear Previous Administrative Context
    // ====================================

    this.state.reset();


    // ====================================
    // Store Current Session
    // ====================================

    this.currentSessionGuid =
      sessionGuid;


    // ====================================
    // Load Administrative Context
    // ====================================

    if (sessionGuid) {

      this.load(sessionGuid);

    }

  }


  // ======================================
  // Load Administrative Access
  // ======================================

  private load(
    sessionGuid: string,
  ): void {

    if (
      this.destroyed ||

      this.authenticationState
        .sessionGuid() !== sessionGuid ||

      this.currentSessionGuid !==
        sessionGuid
    ) {

      return;

    }


    // ====================================
    // Cancel Existing Request
    // ====================================

    this.cancelActiveRequest();


    // ====================================
    // Capture Request Version
    // ====================================

    const requestVersion =
      this.requestVersion;


    // ====================================
    // Begin Loading State
    // ====================================

    if (!this.state.setLoading(sessionGuid)) {

      return;

    }


    // ====================================
    // Create Request Subscription
    // ====================================

    const request =
      new Subscription();

    this.activeRequest = request;


    // ====================================
    // Execute Administrative Access Request
    // ====================================

    request.add(

      defer(() =>

        this.service
          .getAdministrativeTenants(),

      )
      .pipe(

        timeout({
          first: this.requestTimeoutMs,
        }),

        finalize(() => {

          if (
            this.activeRequest === request
          ) {

            this.activeRequest = null;

          }

        }),

      )
      .subscribe({

        // ================================
        // Successful Response
        // ================================

        next: tenants => {

          if (
            !this.isCurrentRequest(

              sessionGuid,

              requestVersion,

            )
          ) {

            return;

          }

          this.state.setLoaded(

            sessionGuid,

            tenants,

          );

        },


        // ================================
        // Failed Response
        // ================================

        error: error => {

          if (
            !this.isCurrentRequest(

              sessionGuid,

              requestVersion,

            )
          ) {

            return;

          }

          this.state.setError(

            sessionGuid,

            this.resolveError(error),

          );

        },


        // ================================
        // Request Completion
        // ================================

        complete: () => {

          if (
            !this.isCurrentRequest(

              sessionGuid,

              requestVersion,

            )
          ) {

            return;

          }

          if (this.state.isLoading()) {

            this.state.setError(

              sessionGuid,

              'Administrative access returned no response.',

            );

          }

        },

      }),

    );

  }


  // ======================================
  // Validate Current Request
  // ======================================

  private isCurrentRequest(

    sessionGuid: string,

    requestVersion: number,

  ): boolean {

    return (

      !this.destroyed &&

      this.requestVersion ===
        requestVersion &&

      this.currentSessionGuid ===
        sessionGuid &&

      this.authenticationState
        .sessionGuid() === sessionGuid

    );

  }


  // ======================================
  // Cancel Active Request
  // ======================================

  private cancelActiveRequest(): void {

    // Invalidate callbacks before
    // unsubscribing from the request.

    this.requestVersion++;


    const request =
      this.activeRequest;

    this.activeRequest = null;


    request?.unsubscribe();

  }


  // ======================================
  // Resolve Administrative Access Error
  // ======================================

  private resolveError(
    error: unknown,
  ): string {

    // ====================================
    // Request Timeout
    // ====================================

    if (error instanceof TimeoutError) {

      return (
        'Administrative access request timed out. ' +
        'Please try again.'
      );

    }


    // ====================================
    // HTTP Errors
    // ====================================

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        // Network Error

        case 0:

          return (
            'Unable to connect to the server. ' +
            'Please check your connection.'
          );


        // Bad Request

        case 400:

          return (
            'Invalid administrative access request.'
          );


        // Unauthorized

        case 401:

          return (
            'Your authentication session is no longer valid.'
          );


        // Forbidden

        case 403:

          return (
            'Administrative access is not authorized.'
          );


        // Too Many Requests

        case 429:

          return (
            'Too many requests. ' +
            'Please try again later.'
          );


        // Service Unavailable

        case 503:

          return (
            'The administrative access service ' +
            'is temporarily unavailable.'
          );


        // Other HTTP Errors

        default:

          return (
            'Unable to retrieve administrative access. ' +
            'Please try again.'
          );

      }

    }


    // ====================================
    // Unexpected Response or Mapping Error
    // ====================================

    return (
      'Unable to retrieve valid administrative access.'
    );

  }


  // ======================================
  // Reset Administrative Access
  // ======================================

  reset(): void {

    this.cancelActiveRequest();

    this.currentSessionGuid = null;

    this.state.reset();

  }


  // ======================================
  // Destroy Facade
  // ======================================

  ngOnDestroy(): void {

    this.destroyed = true;

    this.reset();

  }

}