import {
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';

// ========================================
// Platform Permissions
// ========================================

const P =
  IAM_ADMIN_PERMISSIONS.platform;

// ========================================
// Menu Models
// ========================================

export interface AdminMenuItem {

  readonly label: string;

  readonly path: string;

  readonly permission: string;

  readonly enabled: boolean;

}

export interface AdminMenuGroup {

  readonly label: string;

  readonly children: readonly AdminMenuItem[];

}

// ========================================
// Administration Menu
// ========================================

export const MENU: readonly AdminMenuGroup[] = [

  {
    label: 'Subscriptions',

    children: [

      {
        label: 'New Subscriber',
        path: 'subscriptions/new-subscriber',
        permission: P.subscribers.create,
        enabled: true,
      },

      {
        label: 'Subscriber Summary',
        path: 'subscriptions/subscriber-summary',
        permission: P.subscribers.read,
        enabled: true,
      },

      {
        label: 'Subscriptions',
        path: 'subscriptions/subscriptions',
        permission: P.subscriptions.manage,
        enabled: false,
      },

      {
        label: 'Plans',
        path: 'subscriptions/plans',
        permission: P.subscriptionPlans.manage,
        enabled: false,
      },

      {
        label: 'Entitlements',
        path: 'subscriptions/entitlements',
        permission: P.entitlements.manage,
        enabled: false,
      },

      {
        label: 'Renewals',
        path: 'subscriptions/renewals',
        permission: P.subscriptions.manage,
        enabled: false,
      },

      {
        label: 'History',
        path: 'subscriptions/history',
        permission: P.billing.read,
        enabled: false,
      },

    ],
  },

  {
    label: 'Users',

    children: [

      {
        label: 'User Accounts',
        path: 'users/user-accounts',
        permission: P.users.update,
        enabled: false,
      },

      {
        label: 'Platform Administrators',
        path: 'users/platform-administrators',
        permission: P.administrators.assign,
        enabled: false,
      },

      {
        label: 'Subscriber Administrators',
        path: 'users/subscriber-administrators',
        permission: P.administrators.assign,
        enabled: false,
      },

      {
        label: 'Pending Activations',
        path: 'users/pending-activations',
        permission: P.users.update,
        enabled: false,
      },

    ],
  },

  {
    label: 'Roles & Permissions',

    children: [

      {
        label: 'Roles',
        path: 'roles-permissions/roles',
        permission: P.roles.manage,
        enabled: false,
      },

      {
        label: 'Permissions',
        path: 'roles-permissions/permissions',
        permission: P.permissions.assign,
        enabled: false,
      },

      {
        label: 'Role Assignments',
        path: 'roles-permissions/role-assignments',
        permission: P.administrators.assign,
        enabled: false,
      },

    ],
  },

  {
    label: 'Applications',

    children: [

      {
        label: 'Application Registry',
        path: 'applications/application-registry',
        permission: P.applications.manage,
        enabled: false,
      },

      {
        label: 'Modules',
        path: 'applications/modules',
        permission: P.applications.manage,
        enabled: false,
      },

      {
        label: 'Application Permissions',
        path: 'applications/application-permissions',
        permission: P.permissions.assign,
        enabled: false,
      },

    ],
  },

  {
    label: 'Security & Audit',

    children: [

      {
        label: 'Active Sessions',
        path: 'security-audit/active-sessions',
        permission: P.audit.read,
        enabled: false,
      },

      {
        label: 'Authentication Logs',
        path: 'security-audit/authentication-logs',
        permission: P.audit.read,
        enabled: false,
      },

      {
        label: 'Authorization Logs',
        path: 'security-audit/authorization-logs',
        permission: P.audit.read,
        enabled: false,
      },

      {
        label: 'Audit Logs',
        path: 'security-audit/audit-logs',
        permission: P.audit.read,
        enabled: false,
      },

      {
        label: 'Security Events',
        path: 'security-audit/security-events',
        permission: P.audit.read,
        enabled: false,
      },

    ],
  },

  {
    label: 'Settings',

    children: [

      {
        label: 'General Settings',
        path: 'settings/general-settings',
        permission: P.applications.manage,
        enabled: false,
      },

      {
        label: 'Security Policies',
        path: 'settings/security-policies',
        permission: P.roles.manage,
        enabled: false,
      },

      {
        label: 'Reference Data',
        path: 'settings/reference-data',
        permission: P.applications.manage,
        enabled: false,
      },

    ],
  },

];