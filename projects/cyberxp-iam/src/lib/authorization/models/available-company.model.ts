import {
  AvailableApplication,
} from './available-application.model';

// ========================================
// Available Company
// ========================================

export interface AvailableCompany {

  readonly companyId: number;

  readonly companyGuid: string;

  readonly companyCode: string;

  readonly companyName: string;

  readonly applications: readonly AvailableApplication[];

}
