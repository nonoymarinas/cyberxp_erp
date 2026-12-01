import {
  Injectable,
  inject,
} from '@angular/core';

import {
  HttpClient,
  HttpHeaders,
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
// Infrastructure DTOs
// ========================================

import {
  CreateUserRequestDto,
} from '../dto/create-user-request.dto.model';

import {
  CreateUserResultDto,
} from '../dto/create-user-result.dto.model';


// ========================================
// Create User API
// ========================================

@Injectable({
  providedIn: 'root',
})
export class CreateUserApi {

  // ======================================
  // Dependencies
  // ======================================

  private readonly http =
    inject(HttpClient);

  private readonly config =
    inject(IAM_CONFIG);


  // ======================================
  // API Base URL
  // ======================================

  private readonly baseUrl =
    this.config.apiBaseUrl.replace(
      /\/+$/,
      '',
    );


  // ======================================
  // Create User
  // ======================================

  createUser(
    request: CreateUserRequestDto,
  ): Observable<ApiResponse<CreateUserResultDto>> {

    const url =
      this.baseUrl +
      IAM_USER_ENDPOINTS.createUser;


    // ====================================
    // CSRF Protection
    // ====================================

    const headers =
      new HttpHeaders().set(

        this.config.csrfHeaderName,

        this.config.csrfHeaderValue,

      );


    // ====================================
    // Execute Request
    // ====================================

    return this.http.post<
      ApiResponse<CreateUserResultDto>
    >(

      url,

      request,

      {

        headers,

        withCredentials: true,

      },

    );

  }

}