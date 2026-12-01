// ========================================
// Get User Details Request Model
// ========================================

export interface GetUserDetailsRequest {

  // ======================================
  // Tenant Context
  // ======================================

  readonly tenantId: number;


  // ======================================
  // Target User Identity
  // ======================================

  readonly userGuid: string;

}