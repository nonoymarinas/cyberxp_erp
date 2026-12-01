import {
  Injectable,
  computed,
  inject,
  signal,
} from '@angular/core';

// ========================================
// Authentication
// ========================================

import {
  AuthenticationState,
} from '../../authentication/state/authentication.state';

// ========================================
// Platform Access Models
// ========================================

import {
  PlatformAccessContext,
} from '../models/platform-access-context.model';

// ========================================
// Platform Access Snapshot
// ========================================

interface PlatformAccessSnapshot {

  readonly sessionGuid: string | null;

  readonly context: PlatformAccessContext | null;

  readonly isLoading: boolean;

  readonly isLoaded: boolean;

  readonly error: string | null;

}

// ========================================
// Platform Access State
// ========================================

@Injectable({
  providedIn: 'root',
})
export class PlatformAccessState {

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly emptyCodes:
    readonly string[] = Object.freeze([]);

  // ======================================
  // Private State
  // ======================================

  private readonly _snapshot =
    signal<PlatformAccessSnapshot>(
      this.createEmptySnapshot(),
    );

  // ======================================
  // Current Session Validation
  // ======================================

  private readonly hasCurrentSession =
    computed(() => {

      const sessionGuid =
        this.authenticationState.sessionGuid();

      return (
        this.authenticationState.isAuthenticated() &&
        sessionGuid !== null &&
        sessionGuid === this._snapshot().sessionGuid
      );

    });

  // ======================================
  // Public State
  // ======================================

  readonly context = computed(() =>

    this.hasCurrentSession()
      ? this._snapshot().context
      : null,

  );

  readonly isLoading = computed(() =>

    this.hasCurrentSession() &&
    this._snapshot().isLoading,

  );

  readonly isLoaded = computed(() =>

    this.hasCurrentSession() &&
    this._snapshot().isLoaded,

  );

  readonly error = computed(() =>

    this.hasCurrentSession()
      ? this._snapshot().error
      : null,

  );

  // ======================================
  // Roles and Permissions
  // ======================================

  readonly roles = computed(() =>

    this.context()?.roles ??
    this.emptyCodes,

  );

  readonly permissions = computed(() =>

    this.context()?.permissions ??
    this.emptyCodes,

  );

  readonly totalRoles = computed(() =>
    this.roles().length,
  );

  readonly totalPermissions = computed(() =>
    this.permissions().length,
  );

  readonly hasPlatformAccess = computed(() =>

    this.isLoaded() &&
    this.roles().length > 0 &&
    this.permissions().length > 0,

  );

  // ======================================
  // Permission Lookups
  // ======================================

  private readonly roleLookup = computed(() =>
    new Set(this.roles()),
  );

  private readonly permissionLookup =
    computed(() =>
      new Set(this.permissions()),
    );

  // ======================================
  // Role Checking
  // ======================================

  hasRole(
    roleCode: string,
  ): boolean {

    return (
      this.isLoaded() &&
      this.authenticationState.hasValidSession() &&
      this.roleLookup().has(roleCode)
    );

  }

  // ======================================
  // Permission Checking
  // ======================================

  hasPermission(
    permissionCode: string,
  ): boolean {

    return (
      this.isLoaded() &&
      this.authenticationState.hasValidSession() &&
      this.permissionLookup().has(permissionCode)
    );

  }

  hasAnyPermission(
    permissionCodes: readonly string[],
  ): boolean {

    return permissionCodes.some(
      code => this.hasPermission(code),
    );

  }

  hasAllPermissions(
    permissionCodes: readonly string[],
  ): boolean {

    return (
      permissionCodes.length > 0 &&
      permissionCodes.every(
        code => this.hasPermission(code),
      )
    );

  }

  // ======================================
  // Set Loading
  // ======================================

  setLoading(
    sessionGuid: string,
  ): void {

    if (!this.isAuthenticatedSession(sessionGuid)) {
      return;
    }

    this._snapshot.set({

      sessionGuid,

      context: null,

      isLoading: true,

      isLoaded: false,

      error: null,

    });

  }

  // ======================================
  // Set Loaded
  // ======================================

  setLoaded(
    sessionGuid: string,
    context: PlatformAccessContext,
  ): void {

    if (!this.isAuthenticatedSession(sessionGuid)) {
      return;
    }

    this._snapshot.set({

      sessionGuid,

      context,

      isLoading: false,

      isLoaded: true,

      error: null,

    });

  }

  // ======================================
  // Set Error
  // ======================================

  setError(
    sessionGuid: string,
    error: string,
  ): void {

    if (!this.isAuthenticatedSession(sessionGuid)) {
      return;
    }

    this._snapshot.set({

      sessionGuid,

      context: null,

      isLoading: false,

      isLoaded: false,

      error,

    });

  }

  // ======================================
  // Reset State
  // ======================================

  reset(): void {

    this._snapshot.set(
      this.createEmptySnapshot(),
    );

  }

  // ======================================
  // Validate Session
  // ======================================

  private isAuthenticatedSession(
    sessionGuid: string,
  ): boolean {

    return (
      this.authenticationState.isAuthenticated() &&
      this.authenticationState.hasValidSession() &&
      this.authenticationState.sessionGuid() ===
        sessionGuid
    );

  }

  // ======================================
  // Empty Snapshot
  // ======================================

  private createEmptySnapshot():
    PlatformAccessSnapshot {

    return {

      sessionGuid: null,

      context: null,

      isLoading: false,

      isLoaded: false,

      error: null,

    };

  }

}