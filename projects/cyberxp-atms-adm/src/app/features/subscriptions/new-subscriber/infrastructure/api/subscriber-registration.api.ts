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

  private requestOptions() {

    return {

      withCredentials: true,

      headers: {

        'X-CyberXP-CSRF': '1',

      },

    };

  }

}