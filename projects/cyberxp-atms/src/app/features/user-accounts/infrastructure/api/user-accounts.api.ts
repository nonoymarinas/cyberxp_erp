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
  IAM_USER_ENDPOINTS,
} from 'cyberxp-iam';


// ========================================
// Shared Models
// ========================================

import {
  ApiResponse,
} from '../../../../shared/models/api-response.model';


// ========================================
// Domain Models
// ========================================

import {
  GetUsersRequest,
} from '../../domain/models/get-users-request.model';


// ========================================
// Infrastructure DTOs
// ========================================

import {
  GetUsersResultDto,
} from '../dto/get-users-result.dto.model';


// ========================================
// User Accounts API
// ========================================

@Injectable({
  providedIn: 'root',
})
export class UserAccountsApi {

  // ======================================
  // Dependencies
  // ======================================

  private readonly http = inject(HttpClient);

  private readonly config = inject(IAM_CONFIG);


  // ======================================
  // API Base URL
  // ======================================

  private readonly baseUrl =
    this.config.apiBaseUrl.replace(/\/+$/, '');


  // ======================================
  // Get Users Endpoint
  // ======================================

  private readonly getUsersEndpoint =
    `${this.baseUrl}${IAM_USER_ENDPOINTS.getUsers}`;


  // ======================================
  // Get Users
  // ======================================

  getUsers(
    request: GetUsersRequest,
  ): Observable<ApiResponse<GetUsersResultDto>> {

    // ====================================
    // Required Query Parameters
    // ====================================

    let params = new HttpParams()

      .set(
        'tenantId',
        request.tenantId.toString(),
      )

      .set(
        'status',
        request.status,
      )

      .set(
        'pageNumber',
        request.pageNumber.toString(),
      )

      .set(
        'pageSize',
        request.pageSize.toString(),
      );


    // ====================================
    // Optional Search Parameter
    // ====================================

    const search = request.search?.trim();

    if (search) {

      params = params.set(
        'search',
        search,
      );

    }


    // ====================================
    // Execute HTTP Request
    // ====================================

    return this.http.get<
      ApiResponse<GetUsersResultDto>
    >(
      this.getUsersEndpoint,
      {
        params,
        withCredentials: true,
      },
    );

  }

}