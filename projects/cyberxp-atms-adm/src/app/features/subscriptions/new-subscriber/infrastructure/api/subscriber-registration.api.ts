import {
  Injectable,
  inject,
} from '@angular/core';

import {
  HttpClient,
} from '@angular/common/http';

import {
  Observable,
} from 'rxjs';

import {
  IAM_CONFIG,
  ApiResponse,
} from 'cyberxp-iam';

import { RegistrationEligibility, RegistrationHistory, RegistrationVerification, SubscriberRegistrationDetails } from '../../../subscriber-registration/domain/models/registration-details.model';

import {
  SubscriberRegistrationReferences,
  SubscriberRegistrationRequest,
  SubscriberRegistrationResult,
  SubscriberCodeSuggestion,
  SubscriberCodeAvailability,
} from '../../domain/models/subscriber-registration.model';

@Injectable({
  providedIn: 'root',
})
export class SubscriberRegistrationApi {

  private readonly http =
    inject(HttpClient);

  private readonly config =
    inject(IAM_CONFIG);

  private readonly endpoint =
    this.config.apiBaseUrl.replace(/\/+$/, '') +
    '/api/v1/admin/platform/subscribers';

  // ======================================
  // Registration References
  // ======================================

  getReferences():
    Observable<
      ApiResponse<SubscriberRegistrationReferences>
    > {

    return this.http.get<
      ApiResponse<SubscriberRegistrationReferences>
    >(
      `${this.endpoint}/registration/references`,
      {
        withCredentials: true,
      },
    );

  }

  // ======================================
  // Suggest Code
  // ======================================

  suggestCode(
    subscriberName: string,
  ): Observable<
    ApiResponse<SubscriberCodeSuggestion>
  > {

    return this.http.post<
      ApiResponse<SubscriberCodeSuggestion>
    >(
      `${this.endpoint}/registration/suggest-code`,
      {
        subscriberName,
      },
      this.requestOptions(),
    );

  }

  // ======================================
  // Check Code
  // ======================================

  checkCode(
    subscriberCode: string,
  ): Observable<
    ApiResponse<SubscriberCodeAvailability>
  > {

    return this.http.post<
      ApiResponse<SubscriberCodeAvailability>
    >(
      `${this.endpoint}/registration/check-code`,
      {
        subscriberCode,
      },
      this.requestOptions(),
    );

  }

  // ======================================
  // Create Pending Registration
  // ======================================

  register(
    request: SubscriberRegistrationRequest,
  ): Observable<
    ApiResponse<SubscriberRegistrationResult>
  > {

    return this.http.post<
      ApiResponse<SubscriberRegistrationResult>
    >(
      `${this.endpoint}/registrations`,
      request,
      this.requestOptions(),
    );

  }

  // ======================================
  // Browser Request Options
  // ======================================

  getDetails(registrationGuid: string): Observable<ApiResponse<SubscriberRegistrationDetails>> {
    return this.http.get<ApiResponse<SubscriberRegistrationDetails>>(
      `${this.endpoint}/registrations/${encodeURIComponent(registrationGuid)}`,
      { withCredentials: true },
    );
  }

  resendVerificationEmail(guid: string): Observable<ApiResponse<{ queued: boolean }>> {
    return this.http.post<ApiResponse<{ queued: boolean }>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/verification/email/resend`,
      {}, this.requestOptions(),
    );
  }

  cancel(guid: string, reason: string): Observable<ApiResponse<{ status: 'CANCELLED' }>> {
    return this.http.post<ApiResponse<{ status: 'CANCELLED' }>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/cancel`,
      { reason }, this.requestOptions(),
    );
  }

  getVerification(guid: string) {
    return this.http.get<ApiResponse<RegistrationVerification>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/verification`, { withCredentials: true },
    );
  }

  recordVerification(guid: string, request: {
    requirementId: number; result: 'VERIFIED' | 'FAILED' | 'UNDER_REVIEW' | 'OVERRIDDEN';
    evidenceReference: string | null; remarks: string | null;
  }) {
    return this.http.post<ApiResponse<{ statusCode: string }>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/verification`,
      request, this.requestOptions(),
    );
  }

  updatePurpose(guid: string, reason: string | null, auditReason: string) {
    return this.http.patch<ApiResponse<{ statusCode: string }>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/purpose`,
      { reason, auditReason }, this.requestOptions(),
    );
  }

  overrideItem(guid: string, requirementId: number, request: {
    targetStatus: string; expectedStatus: string; evidenceReference: string | null; reason: string;
  }) {
    return this.http.post<ApiResponse<{ statusCode: string }>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/verification/${requirementId}/override`,
      request, this.requestOptions(),
    );
  }

  getEligibility(guid: string) {
    return this.http.get<ApiResponse<RegistrationEligibility>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/eligibility`, { withCredentials: true },
    );
  }

  getHistory(guid: string, search: string, category: string, pageNumber: number, pageSize: number) {
    return this.http.get<ApiResponse<RegistrationHistory>>(
      `${this.endpoint}/registrations/${encodeURIComponent(guid)}/history`,
      { withCredentials: true, params: { search, category, pageNumber, pageSize } },
    );
  }

  private requestOptions() {

    return {

      withCredentials: true,

      headers: {

        'X-CyberXP-CSRF': '1',

      },

    };

  }

}
