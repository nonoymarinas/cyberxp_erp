import {
  AvailableCompany,
} from './available-company.model';

// ========================================
// Available Tenant
// ========================================

export interface AvailableTenant {

  readonly tenantId: number;

  readonly tenantGuid: string;

  readonly tenantCode: string;

  readonly tenantName: string;

  readonly companies: readonly AvailableCompany[];

}
