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
// DTO Models
// ========================================

import {
  GetUserDetailsRequestDto,
} from '../dto/get-user-details-request.dto.model';

import {
  GetUserDetailsResultDto,
} from '../dto/get-user-details-result.dto.model';


// ========================================
// Get User Details API
// ========================================

@Injectable({
  providedIn: 'root',
})
export class GetUserDetailsApi {

  // ======================================
  // Dependencies
  // ======================================

  private readonly http =
    inject(HttpClient);

  private readonly config =
    inject(IAM_CONFIG);


  // ======================================
  // API Configuration
  // ======================================

  private readonly baseUrl =
    this.config.apiBaseUrl.replace(/\/+$/, '');


  // ======================================
  // Get User Details
  // ======================================

  getUserDetails(

    request: GetUserDetailsRequestDto,

  ): Observable<ApiResponse<GetUserDetailsResultDto>> {

    // ====================================
    // Construct Endpoint
    // ====================================

    const url =

      this.baseUrl +

      IAM_USER_ENDPOINTS.getUserDetails(
        request.userGuid,
      );


    // ====================================
    // Query Parameters
    // ====================================

    const params =
      new HttpParams()
        .set(
          'tenantId',
          request.tenantId.toString(),
        );


    // ====================================
    // Execute HTTP Request
    // ====================================

    return this.http.get<
      ApiResponse<GetUserDetailsResultDto>
    >(

      url,

      {

        params,

        withCredentials: true,

      },

    );

  }

}