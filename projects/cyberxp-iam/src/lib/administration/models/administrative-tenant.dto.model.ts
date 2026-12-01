// ========================================
// Administrative Tenant DTO
// ========================================

export interface AdministrativeTenantDto {

  // ======================================
  // Tenant Identity
  // ======================================

  tenantId: number;

  tenantGuid: string;

  tenantCode: string;

  tenantName: string;


  // ======================================
  // Effective Administrative Permissions
  // ======================================

  permissions: string[];

}