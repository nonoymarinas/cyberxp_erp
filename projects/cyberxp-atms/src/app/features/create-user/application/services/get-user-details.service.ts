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
// CyberXP IAM
// ========================================

import {
  AuthenticationState,
  AdministrativeAccessState,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';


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
// Infrastructure
// ========================================

import {
  GetUserDetailsDataAccess,
} from '../../infrastructure/data-access/get-user-details.data-access';


// ========================================
// Get User Details Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class GetUserDetailsService {

  // ======================================
  // Dependencies
  // ======================================

  private readonly dataAccess =
    inject(GetUserDetailsDataAccess);

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly administrativeAccessState =
    inject(AdministrativeAccessState);


  // ======================================
  // Required Permission
  // ======================================

  private readonly readPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.read;


  // ======================================
  // Validation Constants
  // ======================================

  private readonly guidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private readonly emptyGuid =
    '00000000-0000-0000-0000-000000000000';


  // ======================================
  // Get User Details
  // ======================================

  getUserDetails(

    request: GetUserDetailsRequest,

  ): Observable<GetUserDetailsResult> {

    return defer(() => {

      // ==================================
      // Validate Authentication
      // ==================================

      const sessionGuid =
        this.validateAuthentication();


      // ==================================
      // Normalize Request
      // ==================================

      const normalizedRequest =
        this.normalizeRequest(request);


      // ==================================
      // Validate Request
      // ==================================

      this.validateRequest(
        normalizedRequest,
      );


      // ==================================
      // Validate Administrative Permission
      // ==================================

      this.validateAdministrativePermission(

        sessionGuid,

        normalizedRequest.tenantId,

      );


      // ==================================
      // Retrieve User Details
      // ==================================

      return this.dataAccess.getUserDetails(
        normalizedRequest,
      ).pipe(

        map(result => {

          // ==============================
          // Revalidate Authentication
          // ==============================

          const currentSessionGuid =
            this.validateAuthentication();

          if (
            currentSessionGuid !== sessionGuid
          ) {

            throw new Error(

              'The authentication session changed ' +
              'during user details retrieval.',

            );

          }


          // ==============================
          // Revalidate Administrative Access
          // ==============================

          this.validateAdministrativePermission(

            sessionGuid,

            normalizedRequest.tenantId,

          );


          // ==============================
          // Return Authorized Result
          // ==============================

          return result;

        }),

      );

    });

  }


  // ======================================
  // Validate Authentication
  // ======================================

  private validateAuthentication(): string {

    const sessionGuid =
      this.authenticationState.sessionGuid();

    if (

      !this.authenticationState.initialized() ||

      !this.authenticationState.isAuthenticated() ||

      !this.authenticationState.hasValidSession() ||

      !sessionGuid

    ) {

      throw new Error(
        'Authentication is required.',
      );

    }

    return sessionGuid;

  }


  // ======================================
  // Normalize Request
  // ======================================

  private normalizeRequest(

    request: GetUserDetailsRequest,

  ): GetUserDetailsRequest {

    if (

      !request ||

      typeof request !== 'object' ||

      Array.isArray(request)

    ) {

      throw new Error(
        'Invalid user details request.',
      );

    }

    if (
      typeof request.userGuid !== 'string'
    ) {

      throw new Error(
        'Invalid user identifier.',
      );

    }

    return Object.freeze({

      tenantId:
        request.tenantId,

      userGuid:
        request.userGuid
          .trim()
          .toLowerCase(),

    });

  }


  // ======================================
  // Validate Request
  // ======================================

  private validateRequest(

    request: GetUserDetailsRequest,

  ): void {

    // ====================================
    // Validate Tenant Identifier
    // ====================================

    if (

      !Number.isSafeInteger(request.tenantId) ||

      request.tenantId <= 0

    ) {

      throw new Error(
        'A valid tenant identifier is required.',
      );

    }


    // ====================================
    // Validate User Identifier
    // ====================================

    if (

      !this.guidPattern.test(
        request.userGuid,
      ) ||

      request.userGuid === this.emptyGuid

    ) {

      throw new Error(
        'A valid user identifier is required.',
      );

    }

  }


  // ======================================
  // Validate Administrative Permission
  // ======================================

  private validateAdministrativePermission(

    sessionGuid: string,

    tenantId: number,

  ): void {

    // ====================================
    // Validate Administrative Context
    // ====================================

    if (

      this.administrativeAccessState.isLoading() ||

      !this.administrativeAccessState.isLoaded() ||

      this.administrativeAccessState.sessionGuid()
        !== sessionGuid

    ) {

      throw new Error(
        'Administrative access is unavailable.',
      );

    }


    // ====================================
    // Validate Tenant Permission
    // ====================================

    if (

      !this.administrativeAccessState.hasPermission(

        tenantId,

        this.readPermission,

      )

    ) {

      throw new Error(

        'You do not have permission to view ' +
        'user accounts within the selected tenant.',

      );

    }

  }

}