// ========================================
// Administrative Tenant Model
// ========================================

export interface AdministrativeTenant {

  // ======================================
  // Tenant Identity
  // ======================================

  readonly tenantId: number;

  readonly tenantGuid: string;

  readonly tenantCode: string;

  readonly tenantName: string;


  // ======================================
  // Effective Administrative Permissions
  // ======================================

  readonly permissions: readonly string[];

}