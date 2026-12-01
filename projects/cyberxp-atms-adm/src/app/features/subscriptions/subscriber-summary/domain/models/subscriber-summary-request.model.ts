import {
  RegistrationFilter,
} from './registration-status.model';

// ========================================
// Subscriber Summary Request
// ========================================

export interface SubscriberSummaryRequest {

  readonly search?: string;

  readonly status?: RegistrationFilter;

  readonly pageNumber: number;

  readonly pageSize: number;

}