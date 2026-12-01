import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  NavigationEnd,
} from '@angular/router';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  filter,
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
// Application State
// ========================================

import {
  UserAccountDetailsState,
} from '../../../application/state/user-account-details.state';


// ========================================
// Domain Models
// ========================================

import {
  GetUserDetailsRequest,
} from '../../../domain/models/get-user-details-request.model';


// ========================================
// Account Components
// ========================================

import {
  AccountHeader,
} from './components/account-header/account-header';

import {
  AccountOverview,
} from './components/account-overview/account-overview';


// ========================================
// Account Details Tab
// ========================================

type AccountDetailsTab =
  | 'OVERVIEW'
  | 'SECURITY'
  | 'MEMBERSHIPS'
  | 'ACCESS_ROLES'
  | 'ACTIVITY';


// ========================================
// Account Details Tab Item
// ========================================

interface AccountDetailsTabItem {

  readonly id: AccountDetailsTab;

  readonly label: string;

}


// ========================================
// User Account Details Page
// ========================================

@Component({

  selector: 'app-user-account-details',

  standalone: true,

  imports: [
    AccountHeader,
    AccountOverview,
  ],

  providers: [
    UserAccountDetailsState,
  ],

  templateUrl:
    './user-account-details.html',

  styleUrl:
    './user-account-details.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class UserAccountDetails {

  // ======================================
  // Dependencies
  // ======================================

  private readonly router =
    inject(Router);

  private readonly route =
    inject(ActivatedRoute);

  private readonly destroyRef =
    inject(DestroyRef);

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly administrativeAccessFacade =
    inject(AdministrativeAccessFacade);

  private readonly administrativeAccessState =
    inject(AdministrativeAccessState);


  // ======================================
  // Page State
  // ======================================

  readonly state =
    inject(UserAccountDetailsState);


  // ======================================
  // Configuration
  // ======================================

  private readonly readPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.read;

  private readonly guidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private readonly emptyGuid =
    '00000000-0000-0000-0000-000000000000';


  // ======================================
  // Route Context
  // ======================================

  private readonly _routeContext =
    signal<GetUserDetailsRequest | null>(null);

  private readonly _routeError =
    signal<string | null>(null);

  readonly routeError =
    this._routeError.asReadonly();


  // ======================================
  // Request Coordination
  // ======================================

  private lastLoadKey:
    string | null = null;


  // ======================================
  // Account Details Tabs
  // ======================================

  readonly tabs:
    readonly AccountDetailsTabItem[] = [

      {
        id: 'OVERVIEW',
        label: 'Overview',
      },

      {
        id: 'SECURITY',
        label: 'Security',
      },

      {
        id: 'MEMBERSHIPS',
        label: 'Memberships',
      },

      {
        id: 'ACCESS_ROLES',
        label: 'Access & Roles',
      },

      {
        id: 'ACTIVITY',
        label: 'Activity',
      },

    ];

  private readonly _activeTab =
    signal<AccountDetailsTab>('OVERVIEW');

  readonly activeTab =
    this._activeTab.asReadonly();


  // ======================================
  // Authentication Context
  // ======================================

  readonly hasValidSession =
    computed(() =>

      this.authenticationState.initialized() &&

      this.authenticationState.isAuthenticated() &&

      this.authenticationState.hasValidSession() &&

      this.authenticationState.sessionGuid()
        !== null,

    );


  // ======================================
  // Administrative Context
  // ======================================

  readonly hasAdministrativeContext =
    computed(() => {

      const sessionGuid =
        this.authenticationState.sessionGuid();

      return (

        this.hasValidSession() &&

        !this.state.isAdministrativeAccessLoading() &&

        this.state.isAdministrativeAccessLoaded() &&

        this.administrativeAccessState.sessionGuid()
          === sessionGuid

      );

    });


  // ======================================
  // Requested Tenant Authorization
  // ======================================

  readonly hasRequestedTenantPermission =
    computed(() => {

      const context =
        this._routeContext();

      return (

        context !== null &&

        this.hasAdministrativeContext() &&

        this.administrativeAccessState.hasPermission(
          context.tenantId,
          this.readPermission,
        )

      );

    });


  // ======================================
  // Current User Details
  // ======================================

  readonly details =
    computed(() => {

      const context =
        this._routeContext();

      const details =
        this.state.details();

      if (

        context === null ||

        details === null ||

        !this.hasRequestedTenantPermission() ||

        details.tenantId !== context.tenantId ||

        details.userGuid.toLowerCase() !==
          context.userGuid

      ) {

        return null;

      }

      return details;

    });


  // ======================================
  // Tenant Name
  // ======================================

  readonly tenantName =
    computed(() => {

      const context =
        this._routeContext();

      if (

        context === null ||

        !this.hasRequestedTenantPermission()

      ) {

        return null;

      }

      return this.administrativeAccessState
        .getTenant(context.tenantId)
        ?.tenantName ?? null;

    });


  // ======================================
  // Backend Access Denial
  // ======================================

  readonly isAccessDenied =
    computed(() =>
      this.state.errorCode() === 'ACCESS_DENIED',
    );


  // ======================================
  // Refresh Availability
  // ======================================

  readonly canRefresh =
    computed(() =>

      this.hasRequestedTenantPermission() &&

      !this.isAccessDenied() &&

      this.state.canRefresh(),

    );


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    // ====================================
    // Initialize Administrative Access
    // ====================================

    this.administrativeAccessFacade
      .ensureLoaded();


    // ====================================
    // Read Initial Route Context
    // ====================================

    this.readRouteContext();


    // ====================================
    // Observe Completed Navigation
    // ====================================

    this.router.events.pipe(

      filter(
        event => event instanceof NavigationEnd,
      ),

      takeUntilDestroyed(
        this.destroyRef,
      ),

    ).subscribe(() => {

      this.readRouteContext();

    });


    // ====================================
    // Coordinate Authorized Retrieval
    // ====================================

    effect(() => {

      const context =
        this._routeContext();

      const sessionGuid =
        this.authenticationState.sessionGuid();

      const hasValidSession =
        this.hasValidSession();

      const hasAdministrativeContext =
        this.hasAdministrativeContext();

      const hasTenantPermission =
        this.hasRequestedTenantPermission();


      untracked(() => {

        // ================================
        // Invalid Authentication or Route
        // ================================

        if (

          !hasValidSession ||

          !sessionGuid ||

          context === null

        ) {

          this.lastLoadKey = null;

          this.state.clear();

          return;

        }


        // ================================
        // Administrative Access Unavailable
        // ================================

        if (!hasAdministrativeContext) {

          this.lastLoadKey = null;

          this.state.clear();

          return;

        }


        // ================================
        // Tenant Permission Denied
        // ================================

        if (!hasTenantPermission) {

          this.lastLoadKey = null;

          this.state.clear();

          return;

        }


        // ================================
        // Build Retrieval Identity
        // ================================

        const loadKey =
          `${sessionGuid}:` +
          `${context.tenantId}:` +
          context.userGuid;


        // ================================
        // Prevent Duplicate Retrieval
        // ================================

        if (this.lastLoadKey === loadKey) {

          return;

        }

        this.lastLoadKey = loadKey;


        // ================================
        // Retrieve User Details
        // ================================

        this.state.loadDetails(
          context.tenantId,
          context.userGuid,
        );

      });

    });

  }


  // ======================================
  // Read Route Context
  // ======================================

  private readRouteContext(): void {

    const userGuid =
      this.route.snapshot.paramMap
        .get('userGuid')
        ?.trim()
        .toLowerCase() ?? '';

    const tenantIdValues =
      this.route.snapshot.queryParamMap
        .getAll('tenantId');


    // ====================================
    // Validate User GUID
    // ====================================

    if (

      !this.guidPattern.test(userGuid) ||

      userGuid === this.emptyGuid

    ) {

      this.setInvalidRoute(
        'Invalid user identifier.',
      );

      return;

    }


    // ====================================
    // Reject Missing or Duplicate Tenant IDs
    // ====================================

    if (tenantIdValues.length !== 1) {

      this.setInvalidRoute(
        'Exactly one tenant identifier is required.',
      );

      return;

    }

    const tenantIdValue =
      tenantIdValues[0];


    // ====================================
    // Validate Tenant Identifier
    // ====================================

    if (

      !tenantIdValue ||

      !/^[1-9][0-9]*$/.test(tenantIdValue)

    ) {

      this.setInvalidRoute(
        'A valid tenant identifier is required.',
      );

      return;

    }

    const tenantId =
      Number(tenantIdValue);

    if (

      !Number.isSafeInteger(tenantId) ||

      tenantId <= 0

    ) {

      this.setInvalidRoute(
        'Invalid tenant identifier.',
      );

      return;

    }


    // ====================================
    // Prevent Duplicate Route Updates
    // ====================================

    const current =
      this._routeContext();

    if (

      current?.tenantId === tenantId &&

      current.userGuid === userGuid

    ) {

      return;

    }


    // ====================================
    // Clear Previous User Context
    // ====================================

    this.lastLoadKey = null;

    this.state.clear();

    this._activeTab.set('OVERVIEW');

    this._routeError.set(null);


    // ====================================
    // Set New Route Context
    // ====================================

    this._routeContext.set(

      Object.freeze({

        tenantId,

        userGuid,

      }),

    );

  }


  // ======================================
  // Invalid Route Context
  // ======================================

  private setInvalidRoute(
    message: string,
  ): void {

    this.lastLoadKey = null;

    this.state.clear();

    this._routeContext.set(null);

    this._routeError.set(message);

    this._activeTab.set('OVERVIEW');

  }


  // ======================================
  // Select Account Details Tab
  // ======================================

  onTabChange(
    tab: AccountDetailsTab,
  ): void {

    if (this.details() === null) {

      return;

    }

    if (

      !this.tabs.some(
        item => item.id === tab,
      )

    ) {

      return;

    }

    this._activeTab.set(tab);

  }


  // ======================================
  // Refresh User Details
  // ======================================

  onRefresh(): void {

    if (!this.canRefresh()) {

      return;

    }

    this.state.refresh();

  }


  // ======================================
  // Retry Administrative Access
  // ======================================

  onRetryAdministrativeAccess(): void {

    if (

      !this.hasValidSession() ||

      this.state.isAdministrativeAccessLoading() ||

      this.state.isLoading()

    ) {

      return;

    }

    this.lastLoadKey = null;

    this.state.clear();

    this.state.retryAdministrativeAccess();

  }


  // ======================================
  // Return to User Accounts
  // ======================================

  onBack(): void {

    const context =
      this._routeContext();

    const tenantId =
      context?.tenantId;

    void this.router.navigate(

      ['/app/user-accounts'],

      {

        queryParams:

          tenantId !== undefined &&

          this.hasRequestedTenantPermission()

            ? { tenantId }

            : {},

      },

    );

  }

}