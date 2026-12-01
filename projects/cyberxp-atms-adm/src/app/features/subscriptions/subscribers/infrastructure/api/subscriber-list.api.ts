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
// Subscriber Models
// ========================================

import {
  SubscriberList,
  SubscriberListRequest,
} from '../../domain/models/subscriber-list.model';

// ========================================
// Subscriber List API
// ========================================

@Injectable({
  providedIn: 'root',
})
export class SubscriberListApi {

  private readonly http =
    inject(HttpClient);

  private readonly config =
    inject(IAM_CONFIG);

  // ======================================
  // Endpoint
  // ======================================

  private readonly endpoint =
    this.config.apiBaseUrl.replace(/\/+$/, '') +
    '/api/v1/admin/platform/subscribers';

  // ======================================
  // Get Subscribers
  // ======================================

  getSubscribers(
    request: SubscriberListRequest,
  ): Observable<ApiResponse<SubscriberList>> {

    let params = new HttpParams()

      .set(
        'pageNumber',
        request.pageNumber,
      )

      .set(
        'pageSize',
        request.pageSize,
      );

    const search =
      request.search.trim();

    const status =
      request.status.trim();

    if (search) {

      params = params.set(
        'search',
        search,
      );

    }

    if (status) {

      params = params.set(
        'status',
        status,
      );

    }

    return this.http.get<
      ApiResponse<SubscriberList>
    >(
      this.endpoint,
      {
        params,
        withCredentials: true,
      },
    );

  }

}