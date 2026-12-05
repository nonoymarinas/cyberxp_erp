import {
  RegistrationStatus,
} from './registration-status.model';

// ========================================
// Subscriber Registration Counts
// ========================================

export interface SubscriberRegistrationCounts {

  readonly total: number;

  readonly pending: number;

  readonly complied: number;

  readonly approved: number;

  readonly expired: number;

  readonly cancelled: number;
  readonly activeSubscriptions?: number | null;

}

// ========================================
// Subscriber Registration Item
// ========================================

export interface SubscriberRegistrationItem {

  readonly registrationGuid: string;

  readonly registrationReferenceCode: string;

  readonly subscriberName: string;

  readonly createdAt: string;

  readonly statusCode: RegistrationStatus;

}

// ========================================
// Subscriber Summary Result
// ========================================

export interface SubscriberSummaryResult {

  readonly pageNumber: number;

  readonly pageSize: number;

  readonly totalRecords: number;

  readonly totalPages: number;

  readonly summary: SubscriberRegistrationCounts;

  readonly items: readonly SubscriberRegistrationItem[];

}
