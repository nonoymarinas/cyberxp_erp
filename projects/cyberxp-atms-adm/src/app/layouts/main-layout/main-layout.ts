import {
  Component,
  computed,
  inject,
} from '@angular/core';

// ========================================
// CyberXP IAM
// ========================================

import {
  CxpLogoutMenuItem,
  HeaderUserIcon,
  LogoutAction,
  PlatformAccessFacade,
} from 'cyberxp-iam';

// ========================================
// CyberXP UI Components
// ========================================

import {

  // Layout
  CxpLayoutMain,
  CxpMenuSidebarItem,

  // Input Components
  CxpInputSelect,

  // Header Icons
  CxpIconAppNav,

  // Dashboard
  CxpIconDashboard,

  // Subscriptions
  CxpIconSubscriptions,
  CxpIconSubscribers,
  CxpIconNewSubscriber,
  CxpIconSubscriberSummary,
  CxpIconSubscriptionPlans,
  CxpIconEntitlements,
  CxpIconRenewals,
  CxpIconMenuHistory,

  // Users
  CxpIconAccounts,
  CxpIconUserAccounts,
  CxpIconAdministrators,
  CxpIconMenuPending,

  // Roles and Permissions
  CxpIconAccessManagement,
  CxpIconRoles,
  CxpIconPermissions,
  CxpIconUserRoles,

  // Applications
  CxpIconApplications,
  CxpIconApplicationRegistry,
  CxpIconApplicationModules,
  CxpIconApplicationAccess,

  // Security and Audit
  CxpIconMySecurity,
  CxpIconActiveSessions,
  CxpIconAuthenticationLogs,
  CxpIconAuthorizationLogs,
  CxpIconAuditLogs,
  CxpIconSecurityEvents,

  // Settings
  CxpIconPlatformConfiguration,
  CxpIconSettingsNav,
  CxpIconSecurityPolicies,
  CxpIconReferenceData,

  // Account
  CxpIconMyAccount,

} from 'cyberxp-ui';

// ========================================
// Navigation
// ========================================

import {
  MENU,
} from '../../core/navigation/menu';

// ========================================
// Main Layout Component
// ========================================

@Component({

  selector: 'app-main-layout',

  standalone: true,

  imports: [

    // Layout
    CxpLayoutMain,
    HeaderUserIcon,
    CxpLogoutMenuItem,
    CxpMenuSidebarItem,

    // Input Components
    CxpInputSelect,

    // Header Icons
    CxpIconAppNav,

    // Dashboard
    CxpIconDashboard,

    // Subscriptions
    CxpIconSubscriptions,
    CxpIconSubscribers,
    CxpIconNewSubscriber,
    CxpIconSubscriberSummary,
    CxpIconSubscriptionPlans,
    CxpIconEntitlements,
    CxpIconRenewals,
    CxpIconMenuHistory,

    // Users
    CxpIconAccounts,
    CxpIconUserAccounts,
    CxpIconAdministrators,
    CxpIconMenuPending,

    // Roles and Permissions
    CxpIconAccessManagement,
    CxpIconRoles,
    CxpIconPermissions,
    CxpIconUserRoles,

    // Applications
    CxpIconApplications,
    CxpIconApplicationRegistry,
    CxpIconApplicationModules,
    CxpIconApplicationAccess,

    // Security and Audit
    CxpIconMySecurity,
    CxpIconActiveSessions,
    CxpIconAuthenticationLogs,
    CxpIconAuthorizationLogs,
    CxpIconAuditLogs,
    CxpIconSecurityEvents,

    // Settings
    CxpIconPlatformConfiguration,
    CxpIconSettingsNav,
    CxpIconSecurityPolicies,
    CxpIconReferenceData,

    // Account
    CxpIconMyAccount,

  ],

  templateUrl: './main-layout.html',

  styleUrl: './main-layout.css',

  providers: [LogoutAction],

})
export class MainLayout {
  private readonly logoutAction = inject(LogoutAction);
  readonly isLoggingOut = this.logoutAction.isLoggingOut;
  readonly logoutError = this.logoutAction.logoutError;

  logout(): void {
    this.logoutAction.logout(() => { this.sidebarOpen = false; });
  }


  // ======================================
  // Platform Access
  // ======================================

  readonly platformAccess =
    inject(PlatformAccessFacade);

  readonly roles =
    this.platformAccess.roles;

  readonly permissions =
    this.platformAccess.permissions;

  readonly isLoading =
    this.platformAccess.isLoading;

  readonly hasPlatformAccess =
    this.platformAccess.hasPlatformAccess;

  // ======================================
  // Authorized Navigation
  // ======================================

  readonly menu = computed(() =>

    MENU.map(group => ({

      ...group,

      children: group.children.filter(item =>

        item.enabled &&

        this.platformAccess.hasPermission(
          item.permission,
        ),

      ),

    })).filter(group =>

      group.children.length > 0,

    ),

  );

  // ======================================
  // Sidebar Configuration
  // ======================================

  sidebarOpen = false;

  sidebarWidth = 260;

  // ======================================
  // Icon Configuration
  // ======================================

  readonly iconStrokeWidth = 1;

  // ======================================
  // Theme Configuration
  // ======================================

  readonly themes = [

    {
      label: 'Dark',
      value: 'theme-dark',
    },

    {
      label: 'Light',
      value: 'theme-light',
    },

    {
      label: 'Blue',
      value: 'theme-blue',
    },

    {
      label: 'Green',
      value: 'theme-green',
    },

    {
      label: 'Red',
      value: 'theme-red',
    },

  ];

  theme = 'theme-dark';

  // ======================================
  // Theme Management
  // ======================================

  changeTheme(
    value: string | number | null,
  ): void {

    if (typeof value !== 'string') {
      return;
    }

    const isValidTheme =
      this.themes.some(
        theme => theme.value === value,
      );

    if (!isValidTheme) {
      return;
    }

    document.body.classList.remove(
      ...this.themes.map(
        theme => theme.value,
      ),
    );

    document.body.classList.add(value);

    this.theme = value;

  }

}