import {
  Injectable,
  inject,
} from '@angular/core';

import {
  HttpClient,
  HttpParams,
} from '@angular/common/http';

import {
  Observable,
} from 'rxjs';

// ========================================
// CyberXP IAM
// ========================================

import {
  IAM_CONFIG,
  ApiResponse,
} from 'cyberxp-iam';

// ========================================
// Domain Models
// ========================================

import {
  SubscriberSummaryRequest,
} from '../../domain/models/subscriber-summary-request.model';

import {
  SubscriberSummaryResult,
} from '../../domain/models/subscriber-summary-result.model';

// ========================================
// Subscriber Summary API
// ========================================

@Injectable({
  providedIn: 'root',
})
export class SubscriberSummaryApi {

  private readonly http =
    inject(HttpClient);

  private readonly config =
    inject(IAM_CONFIG);

  // ======================================
  // API Endpoint
  // ======================================

  private readonly endpoint =
    this.config.apiBaseUrl.replace(/\/+$/, '') +
    '/api/v1/admin/platform/subscribers/registrations/summary';

  // ======================================
  // Get Subscriber Registration Summary
  // ======================================

  getSummary(
    request: SubscriberSummaryRequest,
  ): Observable<
    ApiResponse<SubscriberSummaryResult>
  > {

    let params = new HttpParams()

      .set(
        'pageNumber',
        request.pageNumber,
      )

      .set(
        'pageSize',
        request.pageSize,
      );

    // ====================================
    // Search Parameter
    // ====================================

    const search =
      request.search?.trim();

    if (search) {

      params = params.set(
        'search',
        search,
      );

    }

    // ====================================
    // Status Parameter
    // ====================================

    if (request.status) {

      params = params.set(
        'status',
        request.status,
      );

    }

    // ====================================
    // Execute HTTP Request
    // ====================================

    return this.http.get<
      ApiResponse<SubscriberSummaryResult>
    >(
      this.endpoint,
      {
        params,

        withCredentials: true,
      },
    );

  }

}