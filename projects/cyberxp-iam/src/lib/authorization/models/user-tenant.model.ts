// ========================================
// User Tenant
// ========================================

export interface UserTenant {

  readonly tenantId: number;

  readonly tenantGuid: string;

  readonly tenantCode: string;

  readonly tenantName: string;

  readonly effectiveDate: string | null;

  readonly endDate: string | null;

}
