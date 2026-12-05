import type { RegistrationStatus } from '../../../subscriber-summary/domain/models/registration-status.model';

export interface SubscriberRegistrationDetails {
  registrationGuid: string;
  registrationReferenceCode: string;
  createdAt: string;
  statusCode: RegistrationStatus;
  subscriberTypeName: string;
  subscriberName: string;
  subscriberCode: string | null;
  registrationSource?: 'PUBLIC_WEB' | 'PLATFORM_ADMIN' | null;
  publicMailboxVerified?: boolean | null;
  representativeFirstName: string;
  representativeMiddleName: string | null;
  representativeLastName: string;
  representativeSuffix: string | null;
  representativeDesignation: string | null;
  planName: string;
  billingInterval: 'MONTH' | 'YEAR';
  priceAmount: number;
  currencyCode: string;
  entitlements: Record<string, string | null>;
  ownerFullName: string;
  ownerEmail: string;
  officialEmailConflict?: boolean;
  ownerIsRepresentative: boolean;
  ownerAccountLinked?: boolean | null;
  reason: string | null;
}

export interface RegistrationVerificationRequirement {
    requirementId: number;
    code: string;
    categoryCode?: string | null;
    categoryName?: string | null;
    categoryDisplayOrder?: number | null;
    displayOrder?: number | null;
    actualValue?: string | null;
    classificationCode?: string | null;
    classificationName?: string | null;
    methodCode?: string | null;
    statusDisplayName?: string | null;
    permittedStatuses?: readonly string[] | null;
    availableActions?: readonly string[] | null;
    reviewOutcomes?: readonly string[] | null;
    overrideOutcomes?: readonly string[] | null;
    label: string;
    mandatory: boolean;
    result: string;
    allowsAdministrativeOverride?: boolean;
    evidenceReference: string | null;
    remarks: string | null;
    reviewerUserId: number | null;
    reviewedAt: string | null;
}

export interface RegistrationVerification {
  requirements: readonly RegistrationVerificationRequirement[];
  summary: { total: number; verified: number; pending: number; failed: number; overridden?: number };
}

export interface RegistrationEligibility {
  eligible: boolean;
  blockingReasons: string[];
}

export interface RegistrationActivity {
  guid: string;
  createdAt: string;
  category: string;
  activity: string;
  actorReference: string | null;
  reason: string | null;
  result?: string | null;
  eventCode?: string | null;
}

export interface RegistrationHistory {
  counts: {
    activities: number;
    modifications: number;
    verifications: number;
    communications: number;
  };
  totalRecords: number;
  items: RegistrationActivity[];
}
