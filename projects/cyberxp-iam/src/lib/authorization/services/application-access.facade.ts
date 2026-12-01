import {
  Injectable,
  computed,
  effect,
  inject,
  untracked,
  DestroyRef,
} from '@angular/core';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  Subscription,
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
// Authorization Services
// ========================================

import {
  ApplicationAccessService,
} from './application-access.service';

// ========================================
// Authorization State
// ========================================

import {
  ApplicationAccessState,
} from '../state/application-access.state';

// ========================================
// Application Access Facade
// ========================================

@Injectable({
  providedIn: 'root',
})
export class ApplicationAccessFacade {

  // ======================================
  // Dependencies
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly applicationAccessService =
    inject(ApplicationAccessService);

  private readonly applicationAccessState =
    inject(ApplicationAccessState);

  private readonly destroyRef =
    inject(DestroyRef);

  // ======================================
  // Request Configuration
  // ======================================

  private readonly requestTimeoutMs =
    15_000;

  // ======================================
  // Request Lifecycle
  // ======================================

  private activeRequest:
    Subscription | null = null;

  private requestVersion = 0;

  private observedSessionGuid:
    string | null = null;

  // ======================================
  // Public State
  // ======================================

  readonly tenants =
    this.applicationAccessState.tenants;

  readonly isLoading =
    this.applicationAccessState.isLoading;

  readonly isLoaded =
    this.applicationAccessState.isLoaded;

  readonly error =
    this.applicationAccessState.error;

  readonly hasApplications =
    this.applicationAccessState.hasApplications;

  readonly totalTenants =
    this.applicationAccessState.totalTenants;

  readonly totalCompanies =
    this.applicationAccessState.totalCompanies;

  readonly totalApplications =
    this.applicationAccessState.totalApplications;

  // ======================================
  // Derived State
  // ======================================

  readonly isEmpty = computed(() =>

    this.isLoaded() &&
    !this.isLoading() &&
    !this.hasApplications()

  );

  // ======================================
  // Constructor
  // ======================================

  constructor() {

    this.observedSessionGuid =
      this.getCurrentSessionGuid();

    // ====================================
    // Observe Authentication Lifecycle
    // ====================================

    effect(() => {

      const sessionGuid =
        this.getCurrentSessionGuid();

      untracked(() => {

        this.synchronizeSession(
          sessionGuid
        );

      });

    });

    // ====================================
    // Destroy Lifecycle
    // ====================================

    this.destroyRef.onDestroy(() => {

      this.cancelActiveRequest();

      this.applicationAccessState.clear();

    });

  }

  // ======================================
  // Load Available Applications
  // ======================================

  load(): void {

    const sessionGuid =
      this.getCurrentSessionGuid();

    this.synchronizeSession(
      sessionGuid
    );

    if (!sessionGuid) {
      return;
    }

    if (
      this.isLoading() ||
      this.isLoaded()
    ) {
      return;
    }

    this.executeRequest(
      sessionGuid
    );

  }

  // ======================================
  // Refresh Available Applications
  // ======================================

  refresh(): void {

    const sessionGuid =
      this.getCurrentSessionGuid();

    this.synchronizeSession(
      sessionGuid
    );

    if (!sessionGuid) {
      return;
    }

    this.cancelActiveRequest();

    this.applicationAccessState.clear();

    this.executeRequest(
      sessionGuid
    );

  }

  // ======================================
  // Clear Application Access
  // ======================================

  clear(): void {

    this.cancelActiveRequest();

    this.applicationAccessState.clear();

  }

  // ======================================
  // Execute Application Access Request
  // ======================================

  private executeRequest(
    sessionGuid: string
  ): void {

    if (
      !this.applicationAccessState
        .beginLoading(sessionGuid)
    ) {
      return;
    }

    const requestVersion =
      ++this.requestVersion;

    const request =
      new Subscription();

    this.activeRequest =
      request;

    request.add(

      this.applicationAccessService
        .getAvailableApplications()
        .pipe(

          timeout(
            this.requestTimeoutMs
          ),

          finalize(() => {

            if (
              this.requestVersion ===
                requestVersion &&
              this.activeRequest === request
            ) {

              this.activeRequest = null;

            }

          })

        )
        .subscribe({

          // ==============================
          // Successful Response
          // ==============================

          next: tenants => {

            if (
              !this.isCurrentRequest(
                sessionGuid,
                requestVersion
              )
            ) {
              return;
            }

            try {

              this.applicationAccessState
                .setApplications(
                  sessionGuid,
                  tenants
                );

            } catch {

              this.applicationAccessState
                .setError(
                  sessionGuid,
                  'Invalid application access data.'
                );

            }

          },

          // ==============================
          // Failed Response
          // ==============================

          error: error => {

            if (
              !this.isCurrentRequest(
                sessionGuid,
                requestVersion
              )
            ) {
              return;
            }

            this.applicationAccessState
              .setError(
                sessionGuid,
                this.resolveErrorMessage(error)
              );

          },

          // ==============================
          // Completed Without Data
          // ==============================

          complete: () => {

            if (
              this.isCurrentRequest(
                sessionGuid,
                requestVersion
              ) &&
              this.isLoading()
            ) {

              this.applicationAccessState
                .setError(
                  sessionGuid,
                  'No application access response was received.'
                );

            }

          },

        })

    );

  }

  // ======================================
  // Synchronize Authentication Session
  // ======================================

  private synchronizeSession(
    sessionGuid: string | null
  ): void {

    if (
      this.observedSessionGuid ===
        sessionGuid
    ) {
      return;
    }

    this.cancelActiveRequest();

    this.applicationAccessState.clear();

    this.observedSessionGuid =
      sessionGuid;

  }

  // ======================================
  // Cancel Active Request
  // ======================================

  private cancelActiveRequest(): void {

    // Invalidate previous request ownership
    // before cancelling the subscription.

    ++this.requestVersion;

    const request =
      this.activeRequest;

    this.activeRequest = null;

    request?.unsubscribe();

  }

  // ======================================
  // Get Current Authenticated Session
  // ======================================

  private getCurrentSessionGuid():
    string | null {

    if (
      !this.authenticationState
        .isAuthenticated()
    ) {
      return null;
    }

    return this.authenticationState
      .sessionGuid();

  }

  // ======================================
  // Validate Request Ownership
  // ======================================

  private isCurrentRequest(
    sessionGuid: string,
    requestVersion: number
  ): boolean {

    return (

      this.requestVersion ===
        requestVersion &&

      this.getCurrentSessionGuid() ===
        sessionGuid

    );

  }

  // ======================================
  // Resolve Error Message
  // ======================================

  private resolveErrorMessage(
    error: unknown
  ): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:

          return (
            'Unable to connect to the server.'
          );

        case 401:

          return (
            'Your session is no longer valid.'
          );

        case 403:

          return (
            'You are not authorized to retrieve application access.'
          );

        case 429:

          return (
            'Too many requests. Please try again later.'
          );

        default:

          return (
            'Unable to retrieve available applications.'
          );

      }

    }

    if (
      error instanceof Error &&
      error.name === 'TimeoutError'
    ) {

      return (
        'The application access request timed out.'
      );

    }

    return (
      'Unable to retrieve available applications.'
    );

  }

}