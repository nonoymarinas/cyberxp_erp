import {
  Injectable,
  inject,
} from '@angular/core';

import {
  FormControl,
  Validators,
} from '@angular/forms';

import {
  Observable,
  defer,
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
// Domain Constants
// ========================================

import {
  CREATE_USER_VALIDATION,
} from '../../domain/constants/create-user-validation';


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
// Infrastructure Data Access
// ========================================

import {
  CreateUserDataAccess,
} from '../../infrastructure/data-access/create-user.data-access';


// ========================================
// Create User Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class CreateUserService {

  // ======================================
  // Dependencies
  // ======================================

  private readonly dataAccess =
    inject(CreateUserDataAccess);

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly administrativeAccessState =
    inject(AdministrativeAccessState);


  // ======================================
  // Required Administrative Permission
  // ======================================

  private readonly createPermission =
    IAM_ADMIN_PERMISSIONS.tenant.users.create;


  // ======================================
  // Create User
  // ======================================

  createUser(
    request: CreateUserRequest,
  ): Observable<CreateUserResult> {

    return defer(() => {

      // ==================================
      // Validate Authentication
      // ==================================

      this.validateAuthentication();


      // ==================================
      // Normalize Request
      // ==================================

      const normalizedRequest =
        this.normalizeRequest(
          request,
        );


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
        normalizedRequest.tenantId,
      );


      // ==================================
      // Execute Create User
      // ==================================

      return this.dataAccess.createUser(
        normalizedRequest,
      );

    });

  }


  // ======================================
  // Validate Authentication
  // ======================================

  private validateAuthentication(): void {

    if (

      !this.authenticationState.initialized() ||

      !this.authenticationState.isAuthenticated() ||

      !this.authenticationState.hasValidSession() ||

      !this.authenticationState.sessionGuid()

    ) {

      throw new Error(
        'A valid authentication session is required.',
      );

    }

  }


  // ======================================
  // Normalize Request
  // ======================================

  private normalizeRequest(
    request: CreateUserRequest,
  ): CreateUserRequest {

    if (

      !request ||

      typeof request !== 'object' ||

      Array.isArray(request)

    ) {

      throw new Error(
        'Invalid create user request.',
      );

    }


    // ====================================
    // Validate Request Property Types
    // ====================================

    if (

      typeof request.username !== 'string' ||

      typeof request.displayName !== 'string' ||

      (

        request.email !== null &&

        typeof request.email !== 'string'

      )

    ) {

      throw new Error(
        'Invalid user information.',
      );

    }


    // ====================================
    // Return Normalized Request
    // ====================================

    return Object.freeze({

      tenantId: request.tenantId,

      username: request.username.trim(),

      displayName: request.displayName.trim(),

      email: request.email?.trim() || null,

    });

  }


  // ======================================
  // Validate Request
  // ======================================

  private validateRequest(
    request: CreateUserRequest,
  ): void {

    this.validateTenantId(
      request.tenantId,
    );

    this.validateUsername(
      request.username,
    );

    this.validateDisplayName(
      request.displayName,
    );

    this.validateEmail(
      request.email,
    );

  }


  // ======================================
  // Validate Tenant Identifier
  // ======================================

  private validateTenantId(
    tenantId: number,
  ): void {

    const validation =
      CREATE_USER_VALIDATION.tenantId;

    if (

      !Number.isSafeInteger(tenantId) ||

      tenantId < validation.min ||

      tenantId > validation.max

    ) {

      throw new Error(
        'A valid tenant is required.',
      );

    }

  }


  // ======================================
  // Validate Username
  // ======================================

  private validateUsername(
    username: string,
  ): void {

    const validation =
      CREATE_USER_VALIDATION.username;


    // ====================================
    // Required Username
    // ====================================

    if (username.length === 0) {

      throw new Error(
        'Username is required.',
      );

    }


    // ====================================
    // Minimum Length
    // ====================================

    if (
      username.length < validation.minLength
    ) {

      throw new Error(

        `Username must contain at least ` +

        `${validation.minLength} characters.`,

      );

    }


    // ====================================
    // Maximum Length
    // ====================================

    if (
      username.length > validation.maxLength
    ) {

      throw new Error(

        `Username must not exceed ` +

        `${validation.maxLength} characters.`,

      );

    }


    // ====================================
    // Allowed Characters
    // ====================================

    if (!validation.pattern.test(username)) {

      throw new Error(

        'Username must begin with a letter or number ' +

        'and may contain letters, numbers, periods, ' +

        'underscores and hyphens.',

      );

    }

  }


  // ======================================
  // Validate Display Name
  // ======================================

  private validateDisplayName(
    displayName: string,
  ): void {

    const validation =
      CREATE_USER_VALIDATION.displayName;


    // ====================================
    // Required Display Name
    // ====================================

    if (displayName.length === 0) {

      throw new Error(
        'Display name is required.',
      );

    }


    // ====================================
    // Maximum Length
    // ====================================

    if (
      displayName.length > validation.maxLength
    ) {

      throw new Error(

        `Display name must not exceed ` +

        `${validation.maxLength} characters.`,

      );

    }

  }


  // ======================================
  // Validate Email
  // ======================================

  private validateEmail(
    email: string | null,
  ): void {

    // Email is optional.

    if (email === null) {

      return;

    }

    const validation =
      CREATE_USER_VALIDATION.email;


    // ====================================
    // Maximum Length
    // ====================================

    if (email.length > validation.maxLength) {

      throw new Error(

        `Email address must not exceed ` +

        `${validation.maxLength} characters.`,

      );

    }


    // ====================================
    // Email Format
    // ====================================

    const control =
      new FormControl(email, {

        nonNullable: true,

      });

    if (Validators.email(control) !== null) {

      throw new Error(
        'A valid email address is required.',
      );

    }

  }


  // ======================================
  // Validate Administrative Permission
  // ======================================

  private validateAdministrativePermission(
    tenantId: number,
  ): void {

    const sessionGuid =
      this.authenticationState.sessionGuid();


    // ====================================
    // Validate Administrative Context
    // ====================================

    if (

      !sessionGuid ||

      !this.administrativeAccessState.isLoaded() ||

      this.administrativeAccessState.sessionGuid() !==
        sessionGuid

    ) {

      throw new Error(
        'Administrative access is unavailable.',
      );

    }


    // ====================================
    // Validate Tenant-Specific Permission
    // ====================================

    if (

      !this.administrativeAccessState.hasPermission(

        tenantId,

        this.createPermission,

      )

    ) {

      throw new Error(

        'You do not have permission to create ' +

        'users for the selected tenant.',

      );

    }

  }

}