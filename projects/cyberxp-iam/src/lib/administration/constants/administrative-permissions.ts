// ========================================
// IAM Administrative Permissions
// ========================================

export const IAM_ADMIN_PERMISSIONS = {

  // ======================================
  // Platform Administration
  // ======================================

  platform: {

    administrators: {

      assign:
        'admin.platform.administrators.assign',

    },

    applications: {

      manage:
        'admin.platform.applications.manage',

    },

    audit: {

      read:
        'admin.platform.audit.read',

    },

    entitlements: {

      manage:
        'admin.platform.entitlements.manage',

    },

    permissions: {

      assign:
        'admin.platform.permissions.assign',

    },

    roles: {

      manage:
        'admin.platform.roles.manage',

    },

    subscribers: {

      read:
        'admin.platform.subscribers.read',

      create:
        'admin.platform.subscribers.create',

      update:
        'admin.platform.subscribers.update',

      suspend:
        'admin.platform.subscribers.suspend',

      reactivate:
        'admin.platform.subscribers.reactivate',

      overrideVerification:
        'admin.platform.subscribers.override.verification',

      overrideApprove:
        'admin.platform.subscribers.override.approve',

    },

    tenants: {

      create:
        'admin.platform.tenants.create',

      update:
        'admin.platform.tenants.update',

      suspend:
        'admin.platform.tenants.suspend',

    },

    users: {

      create:
        'admin.platform.users.create',

      update:
        'admin.platform.users.update',

    },

    // ====================================
    // Billing
    // ====================================

    billing: {

      read:
        'admin.platform.billing.read',

    },

    billingInvoices: {

      manage:
        'admin.platform.billing-invoices.manage',

    },

    billingPayments: {

      record:
        'admin.platform.billing-payments.record',

      verify:
        'admin.platform.billing-payments.verify',

      allocate:
        'admin.platform.billing-payments.allocate',

    },

    subscriptions: {

      manage:
        'admin.platform.subscriptions.manage',

    },

    subscriptionPlans: {

      manage:
        'admin.platform.subscription-plans.manage',

    },

  },

  // ======================================
  // Tenant Administration
  // ======================================

  tenant: {

    administrators: {

      assign:
        'admin.tenant.administrators.assign',

    },

    audit: {

      read:
        'admin.tenant.audit.read',

    },

    companies: {

      create:
        'admin.tenant.companies.create',

      update:
        'admin.tenant.companies.update',

      suspend:
        'admin.tenant.companies.suspend',

    },

    entitlements: {

      manage:
        'admin.tenant.entitlements.manage',

    },

    memberships: {

      manage:
        'admin.tenant.memberships.manage',

    },

    permissions: {

      assign:
        'admin.tenant.permissions.assign',

    },

    roles: {

      manage:
        'admin.tenant.roles.manage',

    },

    users: {

      read:
        'admin.tenant.users.read',

      create:
        'admin.tenant.users.create',

      update:
        'admin.tenant.users.update',

    },

  },

} as const;
