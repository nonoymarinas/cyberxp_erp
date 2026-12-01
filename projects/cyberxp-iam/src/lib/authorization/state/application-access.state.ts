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
// Authorization Models
// ========================================

import {
  AvailableTenant,
} from '../models/available-tenant.model';

// ========================================
// Internal State Model
// ========================================

interface ApplicationAccessSnapshot {

  readonly sessionGuid: string | null;

  readonly tenants:
    readonly AvailableTenant[];

  readonly isLoading: boolean;

  readonly isLoaded: boolean;

  readonly error: string | null;

}

// ========================================
// Application Access State
// ========================================

@Injectable({
  providedIn: 'root',
})
export class ApplicationAccessState {

  // ======================================
  // Dependencies
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);

  // ======================================
  // Internal State
  // ======================================

  private readonly _state =
    signal<ApplicationAccessSnapshot>(
      this.createEmptyState()
    );

  // ======================================
  // Session Ownership
  // ======================================

  private readonly ownsCurrentSession =
    computed(() => {

      const sessionGuid =
        this.authenticationState.sessionGuid();

      return (
        this.authenticationState.isAuthenticated() &&
        sessionGuid !== null &&
        this._state().sessionGuid === sessionGuid
      );

    });

  // ======================================
  // Public State
  // ======================================

  readonly tenants = computed<
    readonly AvailableTenant[]
  >(() => {

    if (!this.ownsCurrentSession()) {
      return [];
    }

    return this._state().tenants;

  });

  readonly isLoading = computed(() =>

    this.ownsCurrentSession() &&
    this._state().isLoading

  );

  readonly isLoaded = computed(() =>

    this.ownsCurrentSession() &&
    this._state().isLoaded

  );

  readonly error = computed(() =>

    this.ownsCurrentSession()
      ? this._state().error
      : null

  );

  // ======================================
  // Tenant Summary
  // ======================================

  readonly totalTenants = computed(() =>

    this.tenants().length

  );

  // ======================================
  // Company Summary
  // ======================================

  readonly totalCompanies = computed(() =>

    this.tenants().reduce(
      (total, tenant) =>
        total + tenant.companies.length,
      0
    )

  );

  // ======================================
  // Application Summary
  // ======================================

  readonly totalApplications = computed(() =>

    this.tenants().reduce(

      (tenantTotal, tenant) =>

        tenantTotal +
        tenant.companies.reduce(

          (companyTotal, company) =>

            companyTotal +
            company.applications.length,

          0
        ),

      0
    )

  );

  readonly hasApplications = computed(() =>

    this.totalApplications() > 0

  );

  // ======================================
  // Begin Loading
  // ======================================

  beginLoading(
    sessionGuid: string
  ): boolean {

    if (!this.isCurrentSession(sessionGuid)) {
      return false;
    }

    if (this.isLoading()) {
      return false;
    }

    this._state.set({

      sessionGuid,

      tenants: [],

      isLoading: true,

      isLoaded: false,

      error: null,

    });

    return true;

  }

  // ======================================
  // Set Available Applications
  // ======================================

  setApplications(
    sessionGuid: string,
    tenants: readonly AvailableTenant[]
  ): boolean {

    if (!this.isCurrentSession(sessionGuid)) {
      return false;
    }

    if (
      this._state().sessionGuid !== sessionGuid ||
      !this._state().isLoading
    ) {
      return false;
    }

    this._state.set({

      sessionGuid,

      tenants: this.freezeTenants(tenants),

      isLoading: false,

      isLoaded: true,

      error: null,

    });

    return true;

  }

  // ======================================
  // Set Loading Error
  // ======================================

  setError(
    sessionGuid: string,
    error: string
  ): boolean {

    if (!this.isCurrentSession(sessionGuid)) {
      return false;
    }

    if (
      this._state().sessionGuid !== sessionGuid ||
      !this._state().isLoading
    ) {
      return false;
    }

    this._state.set({

      sessionGuid,

      tenants: [],

      isLoading: false,

      isLoaded: false,

      error,

    });

    return true;

  }

  // ======================================
  // Clear Application Access State
  // ======================================

  clear(): void {

    this._state.set(
      this.createEmptyState()
    );

  }

  // ======================================
  // Validate Current Session
  // ======================================

  private isCurrentSession(
    sessionGuid: string
  ): boolean {

    return (

      sessionGuid.length > 0 &&

      this.authenticationState.isAuthenticated() &&

      this.authenticationState.sessionGuid() ===
        sessionGuid

    );

  }

  // ======================================
  // Create Empty State
  // ======================================

  private createEmptyState():
    ApplicationAccessSnapshot {

    return {

      sessionGuid: null,

      tenants: [],

      isLoading: false,

      isLoaded: false,

      error: null,

    };

  }

  // ======================================
  // Protect Application Collection
  // ======================================

  private freezeTenants(
    tenants: readonly AvailableTenant[]
  ): readonly AvailableTenant[] {

    return Object.freeze(

      tenants.map(tenant =>

        Object.freeze({

          ...tenant,

          companies: Object.freeze(

            tenant.companies.map(company =>

              Object.freeze({

                ...company,

                applications: Object.freeze(

                  company.applications.map(
                    application =>

                      Object.freeze({
                        ...application,
                      })

                  )

                ),

              })

            )

          ),

        })

      )

    );

  }

}