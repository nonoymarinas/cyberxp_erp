import {
  Injectable,
  inject,
} from '@angular/core';

import {
  Observable,
  defer,
  map,
} from 'rxjs';

// ========================================
// Domain Models
// ========================================

import {
  SubscriberSummaryRequest,
} from '../../domain/models/subscriber-summary-request.model';

import {
  SubscriberSummaryResult,
} from '../../domain/models/subscriber-summary-result.model';

import {
  RegistrationFilter,
} from '../../domain/models/registration-status.model';

// ========================================
// Infrastructure API
// ========================================

import {
  SubscriberSummaryApi,
} from '../../infrastructure/api/subscriber-summary.api';

// ========================================
// Supported Registration Filters
// ========================================

const REGISTRATION_FILTERS:
  readonly RegistrationFilter[] = [

    'ALL',
    'PENDING',
    'COMPLIED',
    'APPROVED',
    'EXPIRED',
    'CANCELLED',

  ];

// ========================================
// Subscriber Summary Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class SubscriberSummaryService {

  private readonly api =
    inject(SubscriberSummaryApi);

  // ======================================
  // Get Subscriber Summary
  // ======================================

  getSummary(
    request: SubscriberSummaryRequest,
  ): Observable<SubscriberSummaryResult> {

    return defer(() => {

      const normalizedRequest =
        this.normalizeRequest(request);

      return this.api
        .getSummary(normalizedRequest)
        .pipe(

          map(response => {

            if (
              !response.success ||
              response.data == null
            ) {

              throw new Error(
                response.message ||
                'Unable to retrieve subscriber registrations.',
              );

            }

            return response.data;

          }),

        );

    });

  }

  // ======================================
  // Normalize Request
  // ======================================

  private normalizeRequest(
    request: SubscriberSummaryRequest,
  ): SubscriberSummaryRequest {

    // ====================================
    // Validate Page Number
    // ====================================

    if (
      !Number.isSafeInteger(request.pageNumber) ||
      request.pageNumber < 1 ||
      request.pageNumber > 2147483647
    ) {

      throw new Error(
        'Invalid page number.',
      );

    }

    // ====================================
    // Validate Page Size
    // ====================================

    if (
      !Number.isInteger(request.pageSize) ||
      request.pageSize < 1 ||
      request.pageSize > 100
    ) {

      throw new Error(
        'Invalid page size.',
      );

    }

    // ====================================
    // Normalize Search
    // ====================================

    const search =
      request.search?.trim() ?? '';

    if (search.length > 200) {

      throw new Error(
        'Search text must not exceed 200 characters.',
      );

    }

    // ====================================
    // Normalize Registration Status
    // ====================================

    const status =
      request.status ?? 'ALL';

    if (
      !REGISTRATION_FILTERS.includes(status)
    ) {

      throw new Error(
        'Invalid registration status.',
      );

    }

    // ====================================
    // Return Normalized Request
    // ====================================

    return {

      pageNumber: request.pageNumber,

      pageSize: request.pageSize,

      status,

      ...(search ? { search } : {}),

    };

  }

}
