import {
  Injectable,
  inject,
} from '@angular/core';

import {
  Observable,
  map,
  timeout,
} from 'rxjs';

import {
  ApiResponse,
} from 'cyberxp-iam';

import {
  SubscriberRegistrationApi,
} from '../../infrastructure/api/subscriber-registration.api';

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
export class SubscriberRegistrationService {

  private readonly api =
    inject(SubscriberRegistrationApi);

  // ======================================
  // Registration References
  // ======================================

  getReferences():
    Observable<SubscriberRegistrationReferences> {

    return this.api.getReferences().pipe(

      timeout(15000),

      map(response => {

        const data =
          this.unwrap(response);

        if (
          !Array.isArray(data.subscriberTypes) ||
          !Array.isArray(data.suffixes) ||
          !Array.isArray(data.plans)
        ) {

          throw new Error(
            'Invalid registration references.',
          );

        }

        return data;

      }),

    );

  }

  // ======================================
  // Suggest Subscriber Code
  // ======================================

  suggestCode(
    subscriberName: string,
  ): Observable<SubscriberCodeSuggestion> {

    return this.api
      .suggestCode(subscriberName.trim())
      .pipe(

        timeout(15000),

        map(response =>
          this.unwrap(response),
        ),

      );

  }

  // ======================================
  // Check Subscriber Code
  // ======================================

  checkCode(
    subscriberCode: string,
  ): Observable<SubscriberCodeAvailability> {

    return this.api
      .checkCode(
        subscriberCode.trim().toUpperCase(),
      )
      .pipe(

        timeout(15000),

        map(response =>
          this.unwrap(response),
        ),

      );

  }

  // ======================================
  // Register Subscriber
  // ======================================

  getDetails(registrationGuid: string) {
    return this.api.getDetails(registrationGuid).pipe(
      timeout(30000),
      map(response => this.unwrap(response)),
    );
  }

  resendVerificationEmail(guid: string) {
    return this.api.resendVerificationEmail(guid).pipe(map(response => this.unwrap(response)));
  }

  cancel(guid: string, reason: string) {
    return this.api.cancel(guid, reason).pipe(map(response => this.unwrap(response)));
  }

  getVerification(guid: string) {
    return this.api.getVerification(guid).pipe(map(response => this.unwrap(response)));
  }

  getEligibility(guid: string) {
    return this.api.getEligibility(guid).pipe(map(response => this.unwrap(response)));
  }

  recordVerification(guid: string, request: Parameters<SubscriberRegistrationApi['recordVerification']>[1]) {
    return this.api.recordVerification(guid, request).pipe(map(response => this.unwrap(response)));
  }

  overrideItem(guid: string, requirementId: number, request: Parameters<SubscriberRegistrationApi['overrideItem']>[2]) {
    return this.api.overrideItem(guid, requirementId, request).pipe(map(response => this.unwrap(response)));
  }

  updatePurpose(guid: string, reason: string | null, auditReason: string) {
    return this.api.updatePurpose(guid, reason, auditReason).pipe(map(response => this.unwrap(response)));
  }

  getHistory(guid: string, search: string, category: string, pageNumber: number, pageSize: number) {
    return this.api.getHistory(guid, search, category, pageNumber, pageSize).pipe(
      timeout(30000),
      map(response => this.unwrap(response)),
    );
  }

  register(
    request: SubscriberRegistrationRequest,
  ): Observable<SubscriberRegistrationResult> {

    const normalizedRequest:
      SubscriberRegistrationRequest = {

        ...request,

        reason:
          request.reason?.trim() || null,

      };

    return this.api.register(normalizedRequest).pipe(

      timeout(30000),

      map(response => {

        const result =
          this.unwrap(response);

        if (
          !result.registrationGuid ||
          typeof result.registrationReferenceCode !== 'string' ||
          !result.registrationReferenceCode.trim() ||
          result.status !== 'PENDING' ||
          result.isCodeReserved !== true
        ) {

          throw new Error(
            'Unable to confirm the registration result. '
            + 'Check the existing registration '
            + 'before submitting again.',
          );

        }

        return result;

      }),

    );

  }

  // ======================================
  // API Response
  // ======================================

  private unwrap<T>(
    response: ApiResponse<T>,
  ): T {

    if (
      response?.success !== true ||
      response.data == null
    ) {

      throw new Error(
        response?.message ||
        'Registration request failed.',
      );

    }

    return response.data;

  }

}
