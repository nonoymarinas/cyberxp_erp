import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
} from '@angular/router';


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
// Application State
// ========================================

import {
  UserAccountsState,
} from '../../../application/state/user-accounts.state';


// ========================================
// Domain Models
// ========================================

import {
  UserAccountStatusFilter,
} from '../../../domain/models/get-users-request.model';


// ========================================
// Presentation Components
// ========================================

import {
  UserAccountsSummary,
} from '../../components/user-accounts-summary/user-accounts-summary';

import {
  UserAccountsFilter,
} from '../../components/user-accounts-filter/user-accounts-filter';

import {
  UserAccountsTable,
} from '../../components/user-accounts-table/user-accounts-table';


// ========================================
// User Accounts Page
// ========================================

@Component({

  selector: 'app-user-accounts',

  standalone: true,

  imports: [

    UserAccountsSummary,

    UserAccountsFilter,

    UserAccountsTable,

  ],

  providers: [

    UserAccountsState,

  ],

  templateUrl: './user-accounts.html',

  styleUrl: './user-accounts.css',

  changeDetection: ChangeDetectionStrategy.OnPush,

})
export class UserAccounts {

  // ======================================
  // Router
  // ======================================

  private readonly router =
    inject(Router);

  private readonly route =
    inject(ActivatedRoute);


  // ======================================
  // Authentication State
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);


  // ======================================
  // Administrative Access
  // ======================================

  private readonly administrativeAccessFacade =
    inject(AdministrativeAccessFacade);

  private readonly administrativeAccessState =
    inject(AdministrativeAccessState);


  // ======================================
  // User Accounts State
  // ======================================

  readonly state =
    inject(UserAccountsState);


  // ======================================
  // Required Permissions
  // ======================================

  private readonly readPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.read;

  private readonly createPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.create;

  private readonly updatePermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.update;


  // ======================================
  // Validation Constants
  // ======================================

  private readonly guidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private readonly emptyGuid =
    '00000000-0000-0000-0000-000000000000';


  // ======================================
  // Tenant Selection Management
  // ======================================

  private currentSessionGuid:
    string | null = null;

  private initialTenantSelectionCompleted =
    false;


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
  // Authorized Tenants
  // ======================================

  readonly authorizedTenants = computed(() => {

    const sessionGuid =
      this.authenticationState.sessionGuid();

    if (

      !this.authenticationState.initialized() ||

      !this.authenticationState.isAuthenticated() ||

      !this.authenticationState.hasValidSession() ||

      !sessionGuid ||

      this.administrativeAccessState.isLoading() ||

      !this.administrativeAccessState.isLoaded() ||

      this.administrativeAccessState.sessionGuid()
        !== sessionGuid

    ) {

      return [];

    }

    return this.administrativeAccessState
      .getTenantsByPermission(
        this.readPermission,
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
  // Selected Administrative Tenant
  // ======================================

  readonly selectedTenant = computed(() => {

    const tenantId =
      this.state.tenantId();

    if (tenantId === null) {

      return null;

    }

    return this.authorizedTenants().find(

      tenant =>
        tenant.tenantId === tenantId,

    ) ?? null;

  });


  // ======================================
  // Read Permission
  // ======================================

  readonly canReadUsers = computed(() => {

    const tenant =
      this.selectedTenant();

    if (!tenant) {

      return false;

    }

    return this.administrativeAccessState
      .hasPermission(

        tenant.tenantId,

        this.readPermission,

      );

  });


  // ======================================
  // Create Permission
  // ======================================

  readonly canCreateUsers = computed(() => {

    const tenant =
      this.selectedTenant();

    if (

      !tenant ||

      !this.canReadUsers()

    ) {

      return false;

    }

    return this.administrativeAccessState
      .hasPermission(

        tenant.tenantId,

        this.createPermission,

      );

  });


  // ======================================
  // Update Permission
  // ======================================

  readonly canUpdateUsers = computed(() => {

    const tenant =
      this.selectedTenant();

    if (

      !tenant ||

      !this.canReadUsers()

    ) {

      return false;

    }

    return this.administrativeAccessState
      .hasPermission(

        tenant.tenantId,

        this.updatePermission,

      );

  });


  // ======================================
  // Feature Availability
  // ======================================

  readonly isAddUserAvailable = false;

  readonly isManageUserAvailable = false;


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    this.administrativeAccessFacade
      .ensureLoaded();


    // ====================================
    // Synchronize Administrative Context
    // ====================================

    effect(() => {

      const sessionGuid =
        this.authenticationState.sessionGuid();

      const isAuthenticated =
        this.authenticationState.isAuthenticated();

      const hasValidSession =
        this.authenticationState.hasValidSession();

      const isLoaded =
        this.isTenantsLoaded();

      const isLoading =
        this.isTenantsLoading();

      const administrativeSessionGuid =
        this.administrativeAccessState.sessionGuid();

      const tenants =
        this.authorizedTenants();


      // Observe selected tenant changes.

      const selectedTenantId =
        this.state.tenantId();


      untracked(() => {

        // ================================
        // Authentication Session Changed
        // ================================

        const sessionChanged =
          this.currentSessionGuid !== sessionGuid;

        if (sessionChanged) {

          this.currentSessionGuid =
            sessionGuid;

          this.initialTenantSelectionCompleted =
            false;

          this.state.selectTenant(null);

        }


        // ================================
        // Invalid Authentication
        // ================================

        if (

          !sessionGuid ||

          !isAuthenticated ||

          !hasValidSession

        ) {

          this.state.selectTenant(null);

          return;

        }


        // ================================
        // Administrative Context Unavailable
        // ================================

        if (

          !isLoaded ||

          isLoading ||

          administrativeSessionGuid !==
            sessionGuid

        ) {

          this.state.selectTenant(null);

          return;

        }


        // ================================
        // Validate Current Tenant
        // ================================

        const currentTenantId =

          sessionChanged

            ? this.state.tenantId()

            : selectedTenantId;

        const isSelectedTenantAvailable =
          tenants.some(

            tenant =>
              tenant.tenantId === currentTenantId,

          );

        if (

          currentTenantId !== null &&

          !isSelectedTenantAvailable

        ) {

          this.state.selectTenant(null);

        }


        // ================================
        // Initial Tenant Selection
        // ================================

        if (
          this.initialTenantSelectionCompleted
        ) {

          return;

        }

        this.initialTenantSelectionCompleted =
          true;


        // ================================
        // Restore Tenant From Route
        // ================================

        const requestedTenantId =
          this.getRequestedTenantId();

        if (requestedTenantId !== null) {

          const requestedTenant =
            tenants.find(

              tenant =>
                tenant.tenantId ===
                  requestedTenantId,

            );

          if (requestedTenant) {

            this.state.selectTenant(
              requestedTenant.tenantId,
            );

            return;

          }

        }


        // ================================
        // Automatically Select Single Tenant
        // ================================

        if (

          this.state.tenantId() === null &&

          tenants.length === 1

        ) {

          this.state.selectTenant(
            tenants[0].tenantId,
          );

        }

      });

    });

  }


  // ======================================
  // Read Requested Tenant From Route
  // ======================================

  private getRequestedTenantId():
    number | null {

    const values =
      this.route.snapshot.queryParamMap
        .getAll('tenantId');

    if (values.length !== 1) {

      return null;

    }

    const value =
      values[0];

    if (

      !value ||

      !/^[1-9][0-9]*$/.test(value)

    ) {

      return null;

    }

    const tenantId =
      Number(value);

    if (

      !Number.isSafeInteger(tenantId) ||

      tenantId <= 0

    ) {

      return null;

    }

    return tenantId;

  }


  // ======================================
  // Select Tenant
  // ======================================

  onTenantChange(
    tenantId: number | null,
  ): void {

    this.initialTenantSelectionCompleted =
      true;

    if (tenantId === null) {

      this.state.selectTenant(null);

      return;

    }

    if (

      !this.authenticationState.isAuthenticated() ||

      !this.authenticationState.hasValidSession() ||

      !this.administrativeAccessState.hasPermission(

        tenantId,

        this.readPermission,

      )

    ) {

      this.state.selectTenant(null);

      return;

    }

    const tenant =
      this.authorizedTenants().find(

        item =>
          item.tenantId === tenantId,

      );

    if (!tenant) {

      this.state.selectTenant(null);

      return;

    }

    this.state.selectTenant(
      tenant.tenantId,
    );

  }


  // ======================================
  // Search Users
  // ======================================

  onSearchChange(
    search: string | null,
  ): void {

    if (!this.canReadUsers()) {

      return;

    }

    this.state.setSearch(search);

  }


  // ======================================
  // Change Status Filter
  // ======================================

  onStatusChange(
    status: UserAccountStatusFilter,
  ): void {

    if (!this.canReadUsers()) {

      return;

    }

    this.state.setStatus(status);

  }


  // ======================================
  // Change Page Number
  // ======================================

  onPageChange(
    pageNumber: number,
  ): void {

    if (!this.canReadUsers()) {

      return;

    }

    this.state.setPageNumber(
      pageNumber,
    );

  }


  // ======================================
  // Change Page Size
  // ======================================

  onPageSizeChange(
    pageSize: number,
  ): void {

    if (!this.canReadUsers()) {

      return;

    }

    this.state.setPageSize(
      pageSize,
    );

  }


  // ======================================
  // Refresh User Accounts
  // ======================================

  onRefresh(): void {

    if (

      !this.canReadUsers() ||

      this.state.isLoading()

    ) {

      return;

    }

    this.state.refresh();

  }


  // ======================================
  // Reset Filters
  // ======================================

  onResetFilters(): void {

    if (!this.canReadUsers()) {

      return;

    }

    this.state.resetFilters();

  }


  // ======================================
  // Retry Administrative Tenant Retrieval
  // ======================================

  onRetryTenants(): void {

    if (

      !this.authenticationState.isAuthenticated() ||

      !this.authenticationState.hasValidSession() ||

      this.isTenantsLoading()

    ) {

      return;

    }

    this.initialTenantSelectionCompleted =
      false;

    this.state.selectTenant(null);

    this.administrativeAccessFacade.refresh();

  }


  // ======================================
  // View User Account Details
  // ======================================

  onViewUser(
    userGuid: string,
  ): void {

    // ====================================
    // Validate Current Authorization
    // ====================================

    if (

      !this.canReadUsers() ||

      this.state.isLoading() ||

      !this.state.isLoaded() ||

      this.state.error()

    ) {

      return;

    }


    // ====================================
    // Resolve Selected Tenant
    // ====================================

    const tenant =
      this.selectedTenant();

    if (!tenant) {

      return;

    }

    const tenantId =
      tenant.tenantId;

    if (

      !Number.isSafeInteger(tenantId) ||

      tenantId <= 0

    ) {

      return;

    }


    // ====================================
    // Normalize User Identifier
    // ====================================

    const normalizedUserGuid =

      typeof userGuid === 'string'

        ? userGuid.trim().toLowerCase()

        : '';


    // ====================================
    // Validate User Identifier
    // ====================================

    if (

      !this.guidPattern.test(
        normalizedUserGuid,
      ) ||

      normalizedUserGuid ===
        this.emptyGuid

    ) {

      return;

    }


    // ====================================
    // Verify User Exists In Current Result
    // ====================================

    const userExists =
      this.state.items().some(

        user =>
          user.userGuid.toLowerCase() ===
            normalizedUserGuid,

      );

    if (!userExists) {

      return;

    }


    // ====================================
    // Navigate To User Account Details
    // ====================================

    void this.router.navigate(

      [

        '/app/user-accounts',

        normalizedUserGuid,

      ],

      {

        queryParams: {

          tenantId,

        },

      },

    );

  }


  // ======================================
  // Add User
  // ======================================

  onAddUser(): void {

    if (

      !this.isAddUserAvailable ||

      !this.canCreateUsers()

    ) {

      return;

    }

    // Add User navigation will be
    // implemented separately.

  }

}