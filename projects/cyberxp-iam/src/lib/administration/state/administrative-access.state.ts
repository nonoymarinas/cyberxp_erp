import {
  Injectable,
  computed,
  inject,
  signal,
} from '@angular/core';


// ========================================
// Authentication State
// ========================================

import {
  AuthenticationState,
} from '../../authentication/state/authentication.state';


// ========================================
// Administration Models
// ========================================

import {
  AdministrativeTenant,
} from '../models/administrative-tenant.model';


// ========================================
// Administrative Access Snapshot
// ========================================

interface AdministrativeAccessSnapshot {

  readonly sessionGuid: string | null;

  readonly tenants: readonly AdministrativeTenant[];

  readonly isLoading: boolean;

  readonly isLoaded: boolean;

  readonly error: string | null;

}


// ========================================
// Administrative Access State
// ========================================

@Injectable({
  providedIn: 'root',
})
export class AdministrativeAccessState {

  // ======================================
  // Dependencies
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);


  // ======================================
  // Empty Tenant Collection
  // ======================================

  private readonly emptyTenants:
    readonly AdministrativeTenant[] =
      Object.freeze([]);


  // ======================================
  // Internal State
  // ======================================

  private readonly _snapshot =
    signal<AdministrativeAccessSnapshot>({

      sessionGuid: null,

      tenants: this.emptyTenants,

      isLoading: false,

      isLoaded: false,

      error: null,

    });


  // ======================================
  // Current Authenticated Session
  // ======================================

  private readonly hasCurrentSession =
    computed(() => {

      const currentSessionGuid =
        this.authenticationState.sessionGuid();

      const snapshotSessionGuid =
        this._snapshot().sessionGuid;

      return (

        currentSessionGuid !== null &&

        currentSessionGuid ===
          snapshotSessionGuid

      );

    });


  // ======================================
  // Public Session Identity
  // ======================================

  readonly sessionGuid = computed(() =>

    this.hasCurrentSession()

      ? this._snapshot().sessionGuid

      : null,

  );


  // ======================================
  // Loading State
  // ======================================

  readonly isLoading = computed(() =>

    this.hasCurrentSession() &&

    this._snapshot().isLoading,

  );


  // ======================================
  // Loaded State
  // ======================================

  readonly isLoaded = computed(() =>

    this.hasCurrentSession() &&

    this._snapshot().isLoaded &&

    !this._snapshot().isLoading &&

    this._snapshot().error === null,

  );


  // ======================================
  // Error State
  // ======================================

  readonly error = computed(() =>

    this.hasCurrentSession()

      ? this._snapshot().error

      : null,

  );


  // ======================================
  // Administrative Tenants
  // ======================================

  readonly tenants = computed<
    readonly AdministrativeTenant[]
  >(() =>

    this.isLoaded()

      ? this._snapshot().tenants

      : this.emptyTenants,

  );


  // ======================================
  // Total Administrative Tenants
  // ======================================

  readonly totalTenants = computed(() =>

    this.tenants().length,

  );


  // ======================================
  // Has Administrative Tenants
  // ======================================

  readonly hasTenants = computed(() =>

    this.totalTenants() > 0,

  );


  // ======================================
  // Empty Administrative Context
  // ======================================

  readonly isEmpty = computed(() =>

    this.isLoaded() &&

    !this.hasTenants(),

  );


  // ======================================
  // Tenant Lookup
  // ======================================

  private readonly tenantLookup = computed(() => {

    const lookup =
      new Map<number, AdministrativeTenant>();

    for (const tenant of this.tenants()) {

      lookup.set(
        tenant.tenantId,
        tenant,
      );

    }

    return lookup;

  });


  // ======================================
  // Permission Lookup by Tenant
  // ======================================

  private readonly permissionLookup =
    computed(() => {

      const lookup =
        new Map<number, ReadonlySet<string>>();

      for (const tenant of this.tenants()) {

        lookup.set(

          tenant.tenantId,

          new Set(tenant.permissions),

        );

      }

      return lookup;

    });


  // ======================================
  // Effective Permission Lookup
  // ======================================

  private readonly effectivePermissionLookup =
    computed(() => {

      const permissions =
        new Set<string>();

      for (const tenant of this.tenants()) {

        for (const permission of tenant.permissions) {

          permissions.add(permission);

        }

      }

      return permissions;

    });


  // ======================================
  // Total Unique Effective Permissions
  // ======================================

  readonly totalPermissions = computed(() =>

    this.effectivePermissionLookup().size,

  );


  // ======================================
  // Get Administrative Tenant
  // ======================================

  getTenant(
    tenantId: number,
  ): AdministrativeTenant | null {

    if (
      !Number.isSafeInteger(tenantId) ||
      tenantId <= 0
    ) {

      return null;

    }

    return this.tenantLookup()
      .get(tenantId) ?? null;

  }


  // ======================================
  // Has Administrative Tenant
  // ======================================

  hasTenant(
    tenantId: number,
  ): boolean {

    return this.getTenant(tenantId) !== null;

  }


  // ======================================
  // Check Tenant Permission
  // ======================================

  hasPermission(

    tenantId: number,

    permissionCode: string,

  ): boolean {

    if (
      !this.isLoaded() ||

      !Number.isSafeInteger(tenantId) ||

      tenantId <= 0 ||

      typeof permissionCode !== 'string' ||

      permissionCode.length === 0
    ) {

      return false;

    }

    return this.permissionLookup()

      .get(tenantId)

      ?.has(permissionCode)

      ?? false;

  }


  // ======================================
  // Check Any Tenant Permission
  // ======================================

  hasAnyTenantPermission(
    permissionCode: string,
  ): boolean {

    if (
      !this.isLoaded() ||

      typeof permissionCode !== 'string' ||

      permissionCode.length === 0
    ) {

      return false;

    }

    return this.effectivePermissionLookup()

      .has(permissionCode);

  }


  // ======================================
  // Check All Required Tenant Permissions
  // ======================================

  hasAllPermissions(

    tenantId: number,

    permissionCodes: readonly string[],

  ): boolean {

    if (
      !this.isLoaded() ||

      !Array.isArray(permissionCodes) ||

      permissionCodes.length === 0
    ) {

      return false;

    }

    return permissionCodes.every(

      permissionCode =>
        this.hasPermission(
          tenantId,
          permissionCode,
        ),

    );

  }


  // ======================================
  // Get Tenants by Permission
  // ======================================

  getTenantsByPermission(
    permissionCode: string,
  ): readonly AdministrativeTenant[] {

    if (
      !this.isLoaded() ||

      typeof permissionCode !== 'string' ||

      permissionCode.length === 0
    ) {

      return this.emptyTenants;

    }

    return Object.freeze(

      this.tenants().filter(

        tenant =>
          this.hasPermission(

            tenant.tenantId,

            permissionCode,

          ),

      ),

    );

  }


  // ======================================
  // Begin Administrative Access Loading
  // ======================================

  setLoading(
    sessionGuid: string,
  ): boolean {

    if (!this.isAuthenticatedSession(sessionGuid)) {

      return false;

    }

    this._snapshot.set({

      sessionGuid,

      tenants: this.emptyTenants,

      isLoading: true,

      isLoaded: false,

      error: null,

    });

    return true;

  }


  // ======================================
  // Set Administrative Access Result
  // ======================================

  setLoaded(

    sessionGuid: string,

    tenants: readonly AdministrativeTenant[],

  ): boolean {

    if (
      !this.isAuthenticatedSession(sessionGuid) ||

      this._snapshot().sessionGuid !== sessionGuid ||

      !this._snapshot().isLoading
    ) {

      return false;

    }

    this._snapshot.set({

      sessionGuid,

      tenants: Object.freeze([...tenants]),

      isLoading: false,

      isLoaded: true,

      error: null,

    });

    return true;

  }


  // ======================================
  // Set Administrative Access Error
  // ======================================

  setError(

    sessionGuid: string,

    error: string,

  ): boolean {

    if (
      !this.isAuthenticatedSession(sessionGuid) ||

      this._snapshot().sessionGuid !== sessionGuid ||

      !this._snapshot().isLoading
    ) {

      return false;

    }

    this._snapshot.set({

      sessionGuid,

      tenants: this.emptyTenants,

      isLoading: false,

      isLoaded: false,

      error,

    });

    return true;

  }


  // ======================================
  // Reset Administrative Access
  // ======================================

  reset(): void {

    this._snapshot.set({

      sessionGuid: null,

      tenants: this.emptyTenants,

      isLoading: false,

      isLoaded: false,

      error: null,

    });

  }


  // ======================================
  // Validate Current Session
  // ======================================

  private isAuthenticatedSession(
    sessionGuid: string,
  ): boolean {

    return (

      typeof sessionGuid === 'string' &&

      sessionGuid.length > 0 &&

      this.authenticationState.sessionGuid() ===
        sessionGuid

    );

  }

}