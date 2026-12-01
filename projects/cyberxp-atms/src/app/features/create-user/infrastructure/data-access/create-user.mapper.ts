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
// Infrastructure DTOs
// ========================================

import {
  CreateUserRequestDto,
} from '../dto/create-user-request.dto.model';

import {
  CreateUserResultDto,
} from '../dto/create-user-result.dto.model';


// ========================================
// Create User Mapper
// ========================================

export class CreateUserMapper {

  // ======================================
  // GUID Validation
  // ======================================

  private static readonly guidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private static readonly emptyGuid =
    '00000000-0000-0000-0000-000000000000';


  // ======================================
  // Domain Request to Infrastructure DTO
  // ======================================

  static toRequestDto(
    request: CreateUserRequest,
  ): CreateUserRequestDto {

    return {

      tenantId: request.tenantId,

      username: request.username,

      displayName: request.displayName,

      email: request.email,

    };

  }


  // ======================================
  // Infrastructure DTO to Domain Result
  // ======================================

  static toDomain(
    dto: CreateUserResultDto,
  ): CreateUserResult {

    this.validateResult(dto);

    return Object.freeze({

      userId: dto.userId,

      userGuid: dto.userGuid,

      username: dto.username,

      displayName: dto.displayName,

      email: dto.email,

      tenantId: dto.tenantId,

      isActive: dto.isActive,

      isEmailVerified: dto.isEmailVerified,

      createdAt: dto.createdAt,

    });

  }


  // ======================================
  // Validate Result DTO
  // ======================================

  private static validateResult(
    dto: CreateUserResultDto,
  ): void {

    // ====================================
    // Validate Response Object
    // ====================================

    if (

      !dto ||

      typeof dto !== 'object' ||

      Array.isArray(dto)

    ) {

      throw new Error(
        'Invalid create user response.',
      );

    }


    // ====================================
    // Validate User Identifier
    // ====================================

    if (

      !Number.isSafeInteger(dto.userId) ||

      dto.userId <= 0

    ) {

      throw new Error(
        'Invalid created user identifier.',
      );

    }


    // ====================================
    // Validate User GUID
    // ====================================

    if (

      typeof dto.userGuid !== 'string' ||

      !this.guidPattern.test(dto.userGuid) ||

      dto.userGuid.toLowerCase() ===
        this.emptyGuid

    ) {

      throw new Error(
        'Invalid created user GUID.',
      );

    }


    // ====================================
    // Validate Tenant Identifier
    // ====================================

    if (

      !Number.isSafeInteger(dto.tenantId) ||

      dto.tenantId <= 0

    ) {

      throw new Error(
        'Invalid created user tenant identifier.',
      );

    }


    // ====================================
    // Validate Username
    // ====================================

    const usernameValidation =
      CREATE_USER_VALIDATION.username;

    if (

      typeof dto.username !== 'string' ||

      dto.username.length <
        usernameValidation.minLength ||

      dto.username.length >
        usernameValidation.maxLength ||

      !usernameValidation.pattern.test(
        dto.username,
      )

    ) {

      throw new Error(
        'Invalid created username.',
      );

    }


    // ====================================
    // Validate Display Name
    // ====================================

    if (

      typeof dto.displayName !== 'string' ||

      dto.displayName.trim().length === 0 ||

      dto.displayName.length >
        CREATE_USER_VALIDATION
          .displayName.maxLength

    ) {

      throw new Error(
        'Invalid created user display name.',
      );

    }


    // ====================================
    // Validate Email
    // ====================================

    if (

      dto.email !== null &&

      (

        typeof dto.email !== 'string' ||

        dto.email.trim().length === 0 ||

        dto.email.length >
          CREATE_USER_VALIDATION.email.maxLength

      )

    ) {

      throw new Error(
        'Invalid created user email.',
      );

    }


    // ====================================
    // Validate Account Status
    // ====================================

    if (typeof dto.isActive !== 'boolean') {

      throw new Error(
        'Invalid created user account status.',
      );

    }


    // ====================================
    // Validate Email Verification Status
    // ====================================

    if (
      typeof dto.isEmailVerified !== 'boolean'
    ) {

      throw new Error(
        'Invalid email verification status.',
      );

    }


    // ====================================
    // Validate Creation Timestamp
    // ====================================

    if (

      typeof dto.createdAt !== 'string' ||

      dto.createdAt.trim().length === 0 ||

      !Number.isFinite(
        Date.parse(dto.createdAt),
      )

    ) {

      throw new Error(
        'Invalid user creation timestamp.',
      );

    }

  }

}