import { Injectable, inject } from '@angular/core';
import { ApiResponse, IAM_CONFIG, SubscriberAuthenticationGuidance } from 'cyberxp-iam';

export interface SubscriptionReference {
  id: number;
  name: string;
}
export interface SubscriberType extends SubscriptionReference {
  code: string;
}
export interface PlanPrice {
  planPriceId: number;
  planCode: string;
  planName: string;
  billingInterval: string;
  price: number;
  currencyCode: string;
  description?: string | null;
  planVersion?: number;
  billingIntervalCount?: number;
  publicAvailable?: boolean;
  displayOrder?: number;
  freeTerm?: boolean;
  fixedTerm?: boolean;
  registrationAvailable?: boolean;
  capacities?: Record<string, { limit: number | null; unlimited: boolean }>;
  includedApplications?: string[];
}
export interface SubscriptionOptions {
  submissionEnabled: boolean;
  botSiteKey: string | null;
  catalog: {
    plans: PlanPrice[];
    suffixes: SubscriptionReference[];
    genders: SubscriptionReference[];
    termsVersion: number | null;
  };
}
export interface VerificationDetails {
  reference: string;
  maskedEmail: string;
  authenticationGuidance?: SubscriberAuthenticationGuidance | null;
}

@Injectable({ providedIn: 'root' })
export class PublicSubscriptionApi {
  private readonly base = inject(IAM_CONFIG).apiBaseUrl + '/api/v1/public/wbms';

  getTypes() {
    return this.request<SubscriberType[]>('/subscriber-types');
  }

  getOptions() {
    return this.request<SubscriptionOptions>('/subscription-options');
  }

  submit(application: object, botToken: string, key: string) {
    return this.request<{ receipt: string | null }>('/subscription-requests', { application, botToken }, key);
  }

  resend(receipt: string, botToken: string) {
    return this.request<object>('/subscription-requests/verification/resend', { receipt, botToken });
  }

  details(token: string) {
    return this.request<VerificationDetails>('/subscription-requests/verification/details', { token });
  }

  confirmMailbox(token: string) {
    return this.request<{ outcome: string; activationGrant?: string | null }>('/subscription-requests/verification/finalize', { token });
  }

  private async request<T>(path: string, payload?: object, key?: string): Promise<T> {
    const response = await fetch(this.base + path, {
      credentials: 'omit',
      cache: 'no-store',
      ...(payload ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
        body: JSON.stringify(payload),
      } : {}),
    });
    const envelope: ApiResponse<T> = await response.json();
    if (!response.ok || !envelope.success || envelope.data === null) {
      throw new Error(envelope.message || 'The request could not be completed.');
    }
    return envelope.data;
  }
}
