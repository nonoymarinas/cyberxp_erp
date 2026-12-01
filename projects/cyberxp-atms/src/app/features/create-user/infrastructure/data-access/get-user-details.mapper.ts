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
// DTO Models
// ========================================

import {
  GetUserDetailsRequestDto,
} from '../dto/get-user-details-request.dto.model';

import {
  GetUserDetailsResultDto,
} from '../dto/get-user-details-result.dto.model';


// ========================================
// Get User Details Mapper
// ========================================

export class GetUserDetailsMapper {

  // ======================================
  // Validation Constants
  // ======================================

  private static readonly guidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private static readonly emptyGuid =
    '00000000-0000-0000-0000-000000000000';


  // ======================================
  // Domain Request to DTO
  // ======================================

  static toRequestDto(

    request: GetUserDetailsRequest,

  ): GetUserDetailsRequestDto {

    return {

      tenantId:
        request.tenantId,

      userGuid:
        request.userGuid,

    };

  }


  // ======================================
  // Result DTO to Domain Model
  // ======================================

  static toDomain(

    dto: GetUserDetailsResultDto,

  ): GetUserDetailsResult {

    this.validateResult(dto);


    return Object.freeze({

      // ==================================
      // User Identity
      // ==================================

      userId:
        dto.userId,

      userGuid:
        dto.userGuid,


      // ==================================
      // Tenant Context
      // ==================================

      tenantId:
        dto.tenantId,


      // ==================================
      // Account Information
      // ==================================

      username:
        dto.username,

      displayName:
        dto.displayName,

      email:
        dto.email,


      // ==================================
      // Account Status
      // ==================================

      isActive:
        dto.isActive,

      isEmailVerified:
        dto.isEmailVerified,


      // ==================================
      // Tenant Membership
      // ==================================

      isTenantMembershipActive:
        dto.isTenantMembershipActive,


      // ==================================
      // Password Status
      // ==================================

      hasPassword:
        dto.hasPassword,

      mustChangePassword:
        dto.mustChangePassword,


      // ==================================
      // Multi-Factor Authentication
      // ==================================

      twoFactorEnabled:
        dto.twoFactorEnabled,


      // ==================================
      // Authentication Lock
      // ==================================

      isLocked:
        dto.isLocked,


      // ==================================
      // Account Timestamps
      // ==================================

      lastLoginAt:
        dto.lastLoginAt,

      createdAt:
        dto.createdAt,

    });

  }


  // ======================================
  // Validate Result
  // ======================================

  private static validateResult(

    dto: GetUserDetailsResultDto,

  ): void {

    // ====================================
    // Validate Object
    // ====================================

    if (

      !dto ||

      typeof dto !== 'object' ||

      Array.isArray(dto)

    ) {

      throw new Error(
        'Invalid user details response.',
      );

    }


    // ====================================
    // Validate User Identity
    // ====================================

    if (

      !Number.isSafeInteger(dto.userId) ||

      dto.userId <= 0 ||

      !this.isValidGuid(dto.userGuid)

    ) {

      throw new Error(
        'Invalid user identity in response.',
      );

    }


    // ====================================
    // Validate Tenant Context
    // ====================================

    if (

      !Number.isSafeInteger(dto.tenantId) ||

      dto.tenantId <= 0

    ) {

      throw new Error(
        'Invalid tenant context in response.',
      );

    }


    // ====================================
    // Validate Account Information
    // ====================================

    if (

      typeof dto.username !== 'string' ||

      !dto.username.trim() ||

      dto.username.length > 100 ||

      typeof dto.displayName !== 'string' ||

      !dto.displayName.trim() ||

      dto.displayName.length > 200

    ) {

      throw new Error(
        'Invalid account information in response.',
      );

    }


    // ====================================
    // Validate Nullable Email
    // ====================================

    if (

      dto.email !== null &&

      (

        typeof dto.email !== 'string' ||

        !dto.email.trim() ||

        dto.email.length > 255

      )

    ) {

      throw new Error(
        'Invalid email information in response.',
      );

    }


    // ====================================
    // Validate Account Status
    // ====================================

    if (

      typeof dto.isActive !== 'boolean' ||

      typeof dto.isEmailVerified !== 'boolean' ||

      typeof dto.isTenantMembershipActive
        !== 'boolean'

    ) {

      throw new Error(
        'Invalid account status in response.',
      );

    }


    // ====================================
    // Validate Security Status
    // ====================================

    if (

      typeof dto.hasPassword !== 'boolean' ||

      typeof dto.mustChangePassword
        !== 'boolean' ||

      typeof dto.twoFactorEnabled
        !== 'boolean' ||

      typeof dto.isLocked !== 'boolean'

    ) {

      throw new Error(
        'Invalid account security status in response.',
      );

    }


    // ====================================
    // Validate Creation Timestamp
    // ====================================

    if (!this.isValidTimestamp(dto.createdAt)) {

      throw new Error(
        'Invalid account creation timestamp.',
      );

    }


    // ====================================
    // Validate Nullable Last Login
    // ====================================

    if (

      dto.lastLoginAt !== null &&

      !this.isValidTimestamp(dto.lastLoginAt)

    ) {

      throw new Error(
        'Invalid last login timestamp.',
      );

    }

  }


  // ======================================
  // Validate GUID
  // ======================================

  private static isValidGuid(

    value: unknown,

  ): value is string {

    return (

      typeof value === 'string' &&

      this.guidPattern.test(value) &&

      value !== this.emptyGuid

    );

  }


  // ======================================
  // Validate Timestamp
  // ======================================

  private static isValidTimestamp(

    value: unknown,

  ): value is string {

    return (

      typeof value === 'string' &&

      value.trim().length > 0 &&

      Number.isFinite(Date.parse(value))

    );

  }

}