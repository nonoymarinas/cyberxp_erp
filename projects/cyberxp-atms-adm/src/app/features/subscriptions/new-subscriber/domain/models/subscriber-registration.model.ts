// ========================================
// Registration Steps
// ========================================

export type SubscriberRegistrationStep =
  | 1
  | 2
  | 3
  | 4
  | 5;

// ========================================
// Subscriber Information
// ========================================

export interface SubscriberInformation {

  subscriberTypeCode: string;

  subscriberName: string;

  subscriberEmail: string;

}

// ========================================
// Person Information
// ========================================

export interface RegistrationPerson {

  firstName: string;

  middleName: string;

  lastName: string;

  suffixId: number | null;

}

// ========================================
// Authorized Representative
// ========================================

export interface SubscriberRepresentative
  extends RegistrationPerson {

  designation: string;

}

// ========================================
// Subscription Plan
// ========================================

export type BillingInterval =
  | 'MONTH'
  | 'YEAR';

export interface SubscriberSubscription {

  planPriceId: number | null;

  billingInterval: BillingInterval;

}

// ========================================
// Subscription Owner
// ========================================

export interface SubscriberOwner
  extends RegistrationPerson {

  isRepresentative: boolean;

  email: string;

}

// ========================================
// Registration Review
// ========================================

export interface SubscriberRegistrationReview {

  subscriberCode: string;

  reason: string;

  confirmed: boolean;

}

// ========================================
// Registration Draft
// ========================================

export interface SubscriberRegistrationDraft {

  subscriber: SubscriberInformation;

  representative: SubscriberRepresentative;

  subscription: SubscriberSubscription;

  owner: SubscriberOwner;

  review: SubscriberRegistrationReview;

}

// ========================================
// Reference Models
// ========================================

export interface SubscriberTypeReference {

  id: number;

  code: string;

  name: string;

}

export interface SubscriberSuffixReference {

  id: number;

  name: string;

}

export interface SubscriptionEntitlementReference {

  code: string;

  name: string;

  displayValue: string;

}

export interface SubscriptionPlanReference {

  planPriceId: number;

  planCode: string;

  planName: string;

  billingInterval: BillingInterval;

  priceAmount: number;

  currencyCode: string;

  entitlements:
    readonly SubscriptionEntitlementReference[];

}

export interface SubscriberRegistrationReferences {

  subscriberTypes:
    readonly SubscriberTypeReference[];

  suffixes:
    readonly SubscriberSuffixReference[];

  plans:
    readonly SubscriptionPlanReference[];

}

// ========================================
// Subscriber Code
// ========================================

export interface SubscriberCodeSuggestion {

  subscriberName: string;

  subscriberCode: string;

  isAvailable: boolean;

  isReserved: boolean;

  message: string;

}

export interface SubscriberCodeAvailability {

  subscriberCode: string;

  isValid: boolean;

  isAvailable: boolean;

  message: string;

}

// ========================================
// Registration Request
// ========================================

export interface SubscriberRegistrationRequest {

  subscriberTypeCode: string;

  subscriberName: string;

  subscriberEmail: string;

  subscriberCode: string;

  representativeFirstName: string;

  representativeMiddleName: string | null;

  representativeLastName: string;

  representativeSuffixId: number | null;

  representativeDesignation: string | null;

  planPriceId: number;

  ownerIsRepresentative: boolean;

  ownerFirstName: string | null;

  ownerMiddleName: string | null;

  ownerLastName: string | null;

  ownerSuffixId: number | null;

  ownerEmail: string;

  reason: string | null;

  confirmed: boolean;

}

// ========================================
// Registration Result
// ========================================

export interface SubscriberRegistrationResult {

  registrationId: number;

  registrationGuid: string;

  registrationReferenceCode: string;

  subscriberCode: string;

  subscriberName: string;

  subscriberTypeCode: string;

  planPriceId: number;

  planCode: string;

  planName: string;

  billingInterval: BillingInterval;

  ownerEmail: string;

  ownerIsRepresentative: boolean;

  status: 'PENDING';

  isCodeReserved: boolean;

  isInvitationSent: boolean;
  isVerificationEmailQueued?: boolean;

  createdAt: string;

  auditId: number;

}
