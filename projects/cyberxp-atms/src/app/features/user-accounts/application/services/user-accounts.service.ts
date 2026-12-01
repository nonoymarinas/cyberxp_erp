import {
  Injectable,
  inject,
} from '@angular/core';

import {
  Observable,
  defer,
} from 'rxjs';


// ========================================
// Domain Models
// ========================================

import {
  GetUsersRequest,
} from '../../domain/models/get-users-request.model';

import {
  GetUsersResult,
} from '../../domain/models/get-users-result.model';


// ========================================
// Infrastructure Data Access
// ========================================

import {
  UserAccountsDataAccess,
} from '../../infrastructure/data-access/user-accounts.data-access';


// ========================================
// User Accounts Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class UserAccountsService {

  // ======================================
  // Dependencies
  // ======================================

  private readonly dataAccess =
    inject(UserAccountsDataAccess);


  // ======================================
  // Get Users
  // ======================================

  getUsers(
    request: GetUsersRequest,
  ): Observable<GetUsersResult> {

    return defer(() => {

      const normalizedRequest =
        this.normalizeRequest(request);

      this.validateRequest(
        normalizedRequest,
      );

      return this.dataAccess.getUsers(
        normalizedRequest,
      );

    });

  }


  // ======================================
  // Normalize Request
  // ======================================

  private normalizeRequest(
    request: GetUsersRequest,
  ): GetUsersRequest {

    return {

      tenantId: request.tenantId,

      search:
        request.search?.trim() || null,

      status: request.status,

      pageNumber: request.pageNumber,

      pageSize: request.pageSize,

    };

  }


  // ======================================
  // Validate Request
  // ======================================

  private validateRequest(
    request: GetUsersRequest,
  ): void {

    // ====================================
    // Tenant
    // ====================================

    if (
      !Number.isSafeInteger(request.tenantId) ||
      request.tenantId <= 0
    ) {

      throw new Error(
        'A valid tenant must be selected.',
      );

    }


    // ====================================
    // Search
    // ====================================

    if (
      request.search !== null &&
      request.search.length > 200
    ) {

      throw new Error(
        'Search text cannot exceed 200 characters.',
      );

    }


    // ====================================
    // Status Filter
    // ====================================

    if (
      request.status !== 'ALL' &&
      request.status !== 'ACTIVE' &&
      request.status !== 'INACTIVE' &&
      request.status !== 'LOCKED'
    ) {

      throw new Error(
        'Invalid user account status filter.',
      );

    }


    // ====================================
    // Page Number
    // ====================================

    if (
      !Number.isInteger(request.pageNumber) ||
      request.pageNumber < 1 ||
      request.pageNumber > 2147483647
    ) {

      throw new Error(
        'Invalid page number.',
      );

    }


    // ====================================
    // Page Size
    // ====================================

    if (
      !Number.isInteger(request.pageSize) ||
      request.pageSize < 1 ||
      request.pageSize > 100
    ) {

      throw new Error(
        'Page size must be between 1 and 100.',
      );

    }

  }

}