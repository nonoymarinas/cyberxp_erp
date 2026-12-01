import {
  Injectable,
  inject,
} from '@angular/core';

import {
  Observable,
  map,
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
// Infrastructure API
// ========================================

import {
  UserAccountsApi,
} from '../api/user-accounts.api';


// ========================================
// Mapper
// ========================================

import {
  UserAccountsMapper,
} from './user-accounts.mapper';


// ========================================
// User Accounts Data Access
// ========================================

@Injectable({
  providedIn: 'root',
})
export class UserAccountsDataAccess {

  // ======================================
  // Dependencies
  // ======================================

  private readonly api =
    inject(UserAccountsApi);


  // ======================================
  // Get Users
  // ======================================

  getUsers(
    request: GetUsersRequest,
  ): Observable<GetUsersResult> {

    return this.api.getUsers(request).pipe(

      map(response => {

        // ================================
        // Validate API Response
        // ================================

        if (
          !response ||
          response.success !== true ||
          response.data == null
        ) {

          throw new Error(
            response?.message ??
            'Unable to retrieve user accounts.',
          );

        }


        // ================================
        // Validate Required Payload
        // ================================

        if (
          !response.data.summary ||
          !Array.isArray(response.data.items)
        ) {

          throw new Error(
            'Invalid user accounts response.',
          );

        }


        // ================================
        // Map DTO to Domain Model
        // ================================

        return UserAccountsMapper.toDomain(
          response.data,
        );

      }),

    );

  }

}