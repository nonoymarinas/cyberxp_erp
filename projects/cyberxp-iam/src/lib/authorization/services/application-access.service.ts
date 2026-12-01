import {
  Injectable,
  inject,
} from '@angular/core';

import {
  HttpClient,
} from '@angular/common/http';

import {
  Observable,
  map,
} from 'rxjs';

// ========================================
// Configuration
// ========================================

import {
  IAM_CONFIG,
} from '../../configuration/iam-config.token';

// ========================================
// Shared Models
// ========================================

import {
  ApiResponse,
} from '../../shared/models/api-response.model';

// ========================================
// Authorization Models
// ========================================

import {
  AvailableTenant,
} from '../models/available-tenant.model';

// ========================================
// Application Access Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class ApplicationAccessService {

  // ========================================
  // Dependencies
  // ========================================

  private readonly http =
    inject(HttpClient);

  private readonly config =
    inject(IAM_CONFIG);

  // ========================================
  // API Configuration
  // ========================================

  private readonly accessUrl =
    `${this.config.apiBaseUrl.replace(/\/+$/, '')}` +
    '/api/v1/iam/access';

  // ========================================
  // Get Available Applications
  // ========================================

  getAvailableApplications():
    Observable<readonly AvailableTenant[]> {

    return this.http.get<
      ApiResponse<readonly AvailableTenant[]>
    >(
      `${this.accessUrl}/applications/available`,
      {
        withCredentials: true,
      }
    ).pipe(

      map(response => {

        const data =
          this.extractData(response);

        if (!Array.isArray(data)) {

          throw new Error(
            'Invalid available applications response.'
          );
        }

        return data;
      })
    );
  }

  // ========================================
  // Extract API Response Data
  // ========================================

  private extractData<T>(
    response: ApiResponse<T>
  ): T {

    if (
      !response.success ||
      response.data === null ||
      response.data === undefined
    ) {

      throw new Error(
        response.message ??
        'The request could not be completed.'
      );
    }

    return response.data;
  }

}