// ========================================
// Subscriber List Request
// ========================================

export interface SubscriberListRequest {

  readonly search: string;

  readonly status: string;

  readonly pageNumber: number;

  readonly pageSize: number;

}

// ========================================
// Subscriber Summary
// ========================================

export interface SubscriberSummary {

  readonly total: number;

  readonly active: number;

  readonly pending: number;

  readonly suspended: number;

}

// ========================================
// Subscriber List Item
// ========================================

export interface SubscriberListItem {

  readonly subscriberId: number;

  readonly subscriberGuid: string;

  readonly subscriberCode: string;

  readonly subscriberName: string;

  readonly legalName: string | null;

  readonly typeCode: string;

  readonly typeName: string;

  readonly statusCode: string;

  readonly statusName: string;

  readonly subscriptionId: number | null;

  readonly subscriptionStatus: string | null;

  readonly isSubscriptionValid: boolean;

  readonly planCode: string | null;

  readonly planName: string | null;

  readonly tenantCount: number;

  readonly companyCount: number;

  readonly createdAt: string;

}

// ========================================
// Subscriber List
// ========================================

export interface SubscriberList {

  readonly pageNumber: number;

  readonly pageSize: number;

  readonly totalRecords: number;

  readonly totalPages: number;

  readonly summary: SubscriberSummary;

  readonly items: readonly SubscriberListItem[];

}