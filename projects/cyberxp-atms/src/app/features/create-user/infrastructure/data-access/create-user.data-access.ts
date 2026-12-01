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
  CreateUserRequest,
} from '../../domain/models/create-user-request.model';

import {
  CreateUserResult,
} from '../../domain/models/create-user-result.model';


// ========================================
// Infrastructure API
// ========================================

import {
  CreateUserApi,
} from '../api/create-user.api';


// ========================================
// Infrastructure Mapper
// ========================================

import {
  CreateUserMapper,
} from './create-user.mapper';


// ========================================
// Create User Data Access
// ========================================

@Injectable({
  providedIn: 'root',
})
export class CreateUserDataAccess {

  // ======================================
  // Dependencies
  // ======================================

  private readonly api =
    inject(CreateUserApi);


  // ======================================
  // Create User
  // ======================================

  createUser(
    request: CreateUserRequest,
  ): Observable<CreateUserResult> {

    return defer(() => {

      // ==================================
      // Convert Domain Request to DTO
      // ==================================

      const requestDto =
        CreateUserMapper.toRequestDto(
          request,
        );


      // ==================================
      // Execute API Request
      // ==================================

      return this.api.createUser(
        requestDto,
      ).pipe(

        map(response => {

          // ==============================
          // Validate Response Envelope
          // ==============================

          if (

            !response ||

            typeof response !== 'object' ||

            response.success !== true ||

            response.data === null ||

            response.data === undefined

          ) {

            throw new Error(
              'Invalid create user response.',
            );

          }


          // ==============================
          // Map Response to Domain Result
          // ==============================

          const result =
            CreateUserMapper.toDomain(
              response.data,
            );


          // ==============================
          // Validate Tenant Context
          // ==============================

          if (
            result.tenantId !== requestDto.tenantId
          ) {

            throw new Error(
              'Created user tenant context mismatch.',
            );

          }


          // ==============================
          // Validate Username Identity
          // ==============================

          if (

            result.username.toLowerCase() !==

            requestDto.username.toLowerCase()

          ) {

            throw new Error(
              'Created user identity mismatch.',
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