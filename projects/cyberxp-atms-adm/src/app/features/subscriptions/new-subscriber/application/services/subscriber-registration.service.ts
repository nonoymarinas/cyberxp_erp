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