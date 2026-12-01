// ========================================
// IAM Administration Endpoints
// ========================================

export const IAM_ADMINISTRATION_ENDPOINTS = {

  // ======================================
  // Platform Access
  // ======================================

  getPlatformAccessContext:
    '/api/v1/iam/authorization/me',

  // ======================================
  // Administrative Tenant Access
  // ======================================

  getAdministrativeTenants:
    '/api/v1/iam/administration/tenants',

} as const;