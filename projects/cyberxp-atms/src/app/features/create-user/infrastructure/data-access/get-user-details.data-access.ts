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
  GetUserDetailsRequest,
} from '../../domain/models/get-user-details-request.model';

import {
  GetUserDetailsResult,
} from '../../domain/models/get-user-details-result.model';


// ========================================
// API
// ========================================

import {
  GetUserDetailsApi,
} from '../api/get-user-details.api';


// ========================================
// Mapper
// ========================================

import {
  GetUserDetailsMapper,
} from './get-user-details.mapper';


// ========================================
// Get User Details Data Access
// ========================================

@Injectable({
  providedIn: 'root',
})
export class GetUserDetailsDataAccess {

  // ======================================
  // Dependencies
  // ======================================

  private readonly api =
    inject(GetUserDetailsApi);


  // ======================================
  // Get User Details
  // ======================================

  getUserDetails(

    request: GetUserDetailsRequest,

  ): Observable<GetUserDetailsResult> {

    return defer(() => {

      // ==================================
      // Map Request
      // ==================================

      const requestDto =
        GetUserDetailsMapper.toRequestDto(
          request,
        );


      // ==================================
      // Execute API Request
      // ==================================

      return this.api.getUserDetails(
        requestDto,
      ).pipe(

        map(response => {

          // ==============================
          // Validate API Response
          // ==============================

          if (

            !response ||

            typeof response !== 'object' ||

            Array.isArray(response) ||

            response.success !== true ||

            response.data === null ||

            response.data === undefined

          ) {

            throw new Error(
              'Invalid user details API response.',
            );

          }


          // ==============================
          // Map Response Data
          // ==============================

          const result =
            GetUserDetailsMapper.toDomain(
              response.data,
            );


          // ==============================
          // Validate Tenant Context
          // ==============================

          if (

            result.tenantId !==
              requestDto.tenantId

          ) {

            throw new Error(
              'User details response does not ' +
              'match the requested tenant.',
            );

          }


          // ==============================
          // Validate User Identity
          // ==============================

          if (

            result.userGuid.toLowerCase() !==

            requestDto.userGuid.toLowerCase()

          ) {

            throw new Error(
              'User details response does not ' +
              'match the requested user.',
            );

          }


          // ==============================
          // Return Domain Result
          // ==============================

          return result;

        }),

      );

    });

  }

}