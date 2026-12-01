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

// ========================================
// IAM Configuration
// ========================================

import {
  IAM_CONFIG,
} from '../../configuration/iam-config.token';

// ========================================
// IAM Endpoints
// ========================================

import {
  IAM_ADMINISTRATION_ENDPOINTS,
} from '../../endpoints/administration.endpoints';

// ========================================
// Shared Models
// ========================================

import {
  ApiResponse,
} from '../../shared/models/api-response.model';

// ========================================
// Administration DTOs
// ========================================

import {
  AdministrativeTenantDto,
} from '../models/administrative-tenant.dto.model';

import {
  PlatformAccessContextDto,
} from '../models/platform-access-context.dto.model';

// ========================================
// Administrative Access API
// ========================================

@Injectable({
  providedIn: 'root',
})
export class AdministrativeAccessApi {

  private readonly http =
    inject(HttpClient);

  private readonly config =
    inject(IAM_CONFIG);

  // ======================================
  // API Base URL
  // ======================================

  private readonly baseUrl =
    this.config.apiBaseUrl.replace(/\/+$/, '');

  // ======================================
  // Administrative Endpoints
  // ======================================

  private readonly getPlatformAccessEndpoint =
    this.baseUrl +
    IAM_ADMINISTRATION_ENDPOINTS
      .getPlatformAccessContext;

  private readonly getAdministrativeTenantsEndpoint =
    this.baseUrl +
    IAM_ADMINISTRATION_ENDPOINTS
      .getAdministrativeTenants;

  // ======================================
  // Get Platform Access Context
  // ======================================

  getPlatformAccessContext(): Observable<
    ApiResponse<PlatformAccessContextDto>
  > {

    return this.http.get<
      ApiResponse<PlatformAccessContextDto>
    >(
      this.getPlatformAccessEndpoint,
      {
        withCredentials: true,
      },
    );

  }

  // ======================================
  // Get Administrative Tenants
  // ======================================

  getAdministrativeTenants(): Observable<
    ApiResponse<AdministrativeTenantDto[]>
  > {

    return this.http.get<
      ApiResponse<AdministrativeTenantDto[]>
    >(
      this.getAdministrativeTenantsEndpoint,
      {
        withCredentials: true,
      },
    );

  }

}