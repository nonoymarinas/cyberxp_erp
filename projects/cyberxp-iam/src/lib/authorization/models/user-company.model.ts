// ========================================
// User Company
// ========================================

export interface UserCompany {

  readonly companyId: number;

  readonly companyGuid: string;

  readonly companyCode: string;

  readonly companyName: string;

  readonly employeeId: number | null;

  readonly effectiveDate: string | null;

  readonly endDate: string | null;

}
