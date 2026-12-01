import {
  Injectable,
  inject,
} from '@angular/core';

import {
  Observable,
  map,
  throwError,
} from 'rxjs';

// ========================================
// Subscriber Models
// ========================================

import {
  SubscriberList,
  SubscriberListRequest,
} from '../../domain/models/subscriber-list.model';

// ========================================
// Subscriber API
// ========================================

import {
  SubscriberListApi,
} from '../../infrastructure/api/subscriber-list.api';

// ========================================
// Subscriber List Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class SubscriberListService {

  private readonly api =
    inject(SubscriberListApi);

  // ======================================
  // Get Subscribers
  // ======================================

  getSubscribers(
    request: SubscriberListRequest,
  ): Observable<SubscriberList> {

    const search =
      request.search.trim();

    const status =
      request.status.trim().toUpperCase();

    // ====================================
    // Validate Pagination
    // ====================================

    if (
      !Number.isSafeInteger(request.pageNumber) ||
      request.pageNumber < 1 ||
      !Number.isSafeInteger(request.pageSize) ||
      request.pageSize < 1 ||
      request.pageSize > 100
    ) {

      return throwError(() =>
        new Error(
          'Invalid pagination parameters.',
        ),
      );

    }

    // ====================================
    // Validate Search
    // ====================================

    if (search.length > 200) {

      return throwError(() =>
        new Error(
          'Search text is too long.',
        ),
      );

    }

    // ====================================
    // Retrieve Subscribers
    // ====================================

    return this.api
      .getSubscribers({

        search,

        status,

        pageNumber:
          request.pageNumber,

        pageSize:
          request.pageSize,

      })
      .pipe(

        map(response => {

          if (
            !response ||
            response.success !== true ||
            !response.data
          ) {

            throw new Error(
              'Unable to retrieve subscribers.',
            );

          }

          const data =
            response.data;

          if (
            !Array.isArray(data.items) ||
            !data.summary ||
            !Number.isSafeInteger(data.totalRecords) ||
            data.totalRecords < 0 ||
            !Number.isSafeInteger(data.totalPages) ||
            data.totalPages < 0 ||
            data.pageNumber !== request.pageNumber ||
            data.pageSize !== request.pageSize
          ) {

            throw new Error(
              'Invalid subscriber list response.',
            );

          }

          return data;

        }),

      );

  }

}