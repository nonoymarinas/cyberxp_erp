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
  firstValueFrom,
  filter,
  timeout,
} from 'rxjs';

import {
  toObservable,
} from '@angular/core/rxjs-interop';

// ========================================
// Authentication
// ========================================

import {
  AuthenticationState,
} from '../../authentication/state/authentication.state';

// ========================================
// Administration
// ========================================

import {
  AdministrativeAccessService,
} from '../services/administrative-access.service';

import {
  PlatformAccessState,
} from '../state/platform-access.state';

// ========================================
// Platform Access Facade
// ========================================

@Injectable({
  providedIn: 'root',
})
export class PlatformAccessFacade
  implements OnDestroy {

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly service =
    inject(AdministrativeAccessService);

  private readonly state =
    inject(PlatformAccessState);

  private readonly requestTimeoutMs =
    15000;

  private activeRequest:
    Subscription | null = null;

  private requestVersion = 0;

  private currentSessionGuid:
    string | null = null;

  // ======================================
  // Public State
  // ======================================

  readonly context =
    this.state.context;

  readonly roles =
    this.state.roles;

  readonly permissions =
    this.state.permissions;

  readonly isLoading =
    this.state.isLoading;

  readonly isLoaded =
    this.state.isLoaded;

  readonly error =
    this.state.error;

  readonly hasPlatformAccess =
    this.state.hasPlatformAccess;

  readonly totalRoles =
    this.state.totalRoles;

  readonly totalPermissions =
    this.state.totalPermissions;

  private readonly loadingChanges =
    toObservable(this.isLoading);

  // ======================================
  // Constructor
  // ======================================

  constructor() {

    effect(() => {

      const initialized =
        this.authenticationState.initialized();

      const authenticated =
        this.authenticationState.isAuthenticated();

      const sessionGuid =
        this.authenticationState.sessionGuid();

      untracked(() => {

        if (
          !initialized ||
          !authenticated ||
          !sessionGuid
        ) {

          this.reset();

          return;

        }

        this.ensureLoaded();

      });

    });

  }

  // ======================================
  // Ensure Access Is Loaded
  // ======================================

  ensureLoaded(): void {

    const sessionGuid =
      this.authenticationState.sessionGuid();

    if (
      !sessionGuid ||
      !this.authenticationState.hasValidSession()
    ) {

      this.reset();

      return;

    }

    if (
      this.currentSessionGuid !== sessionGuid
    ) {

      this.reset();

      this.currentSessionGuid =
        sessionGuid;

    }

    if (
      this.state.isLoaded() ||
      this.state.isLoading()
    ) {

      return;

    }

    this.load(sessionGuid);

  }

  // ======================================
  // Wait for Authorization Initialization
  // ======================================

  async ensureReady(): Promise<boolean> {

    this.ensureLoaded();

    if (this.state.isLoading()) {

      try {

        await firstValueFrom(

          this.loadingChanges.pipe(

            filter(loading => !loading),

            timeout(this.requestTimeoutMs + 1000),

          ),

        );

      } catch {

        return false;

      }

    }

    return (
      this.state.isLoaded() &&
      this.authenticationState.hasValidSession()
    );

  }

  // ======================================
  // Refresh
  // ======================================

  refresh(): void {

    const sessionGuid =
      this.authenticationState.sessionGuid();

    if (
      !sessionGuid ||
      !this.authenticationState.hasValidSession()
    ) {

      this.reset();

      return;

    }

    this.reset();

    this.currentSessionGuid =
      sessionGuid;

    this.load(sessionGuid);

  }

  // ======================================
  // Load Platform Access
  // ======================================

  private load(
    sessionGuid: string,
  ): void {

    this.cancelActiveRequest();

    const version =
      ++this.requestVersion;

    this.state.setLoading(
      sessionGuid,
    );

    this.activeRequest =
      this.service
        .getPlatformAccessContext()
        .pipe(
          timeout(this.requestTimeoutMs),
        )
        .subscribe({

          next: context => {

            if (
              !this.isCurrentRequest(
                version,
                sessionGuid,
              )
            ) {

              return;

            }

            this.state.setLoaded(
              sessionGuid,
              context,
            );

          },

          error: error => {

            if (
              !this.isCurrentRequest(
                version,
                sessionGuid,
              )
            ) {

              return;

            }

            this.state.setError(
              sessionGuid,
              this.resolveError(error),
            );

          },

        });

  }

  // ======================================
  // Role Checking
  // ======================================

  hasRole(
    roleCode: string,
  ): boolean {

    return this.state.hasRole(
      roleCode,
    );

  }

  // ======================================
  // Permission Checking
  // ======================================

  hasPermission(
    permissionCode: string,
  ): boolean {

    return this.state.hasPermission(
      permissionCode,
    );

  }

  hasAnyPermission(
    permissionCodes: readonly string[],
  ): boolean {

    return this.state.hasAnyPermission(
      permissionCodes,
    );

  }

  hasAllPermissions(
    permissionCodes: readonly string[],
  ): boolean {

    return this.state.hasAllPermissions(
      permissionCodes,
    );

  }

  // ======================================
  // Validate Current Request
  // ======================================

  private isCurrentRequest(
    version: number,
    sessionGuid: string,
  ): boolean {

    return (
      version === this.requestVersion &&
      sessionGuid === this.currentSessionGuid &&
      sessionGuid ===
        this.authenticationState.sessionGuid() &&
      this.authenticationState.hasValidSession()
    );

  }

  // ======================================
  // Cancel Active Request
  // ======================================

  private cancelActiveRequest(): void {

    this.activeRequest?.unsubscribe();

    this.activeRequest = null;

  }

  // ======================================
  // Resolve Error
  // ======================================

  private resolveError(
    error: unknown,
  ): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 401:

          return 'Authentication required.';

        case 403:

          return 'Platform access denied.';

        case 0:

          return 'Unable to connect to the server.';

      }

    }

    return 'Unable to retrieve platform access.';

  }

  // ======================================
  // Reset
  // ======================================

  reset(): void {

    ++this.requestVersion;

    this.cancelActiveRequest();

    this.currentSessionGuid = null;

    this.state.reset();

  }

  // ======================================
  // Destroy
  // ======================================

  ngOnDestroy(): void {

    this.reset();

  }

}