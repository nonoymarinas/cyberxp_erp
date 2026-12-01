// ========================================
// Administration Models
// ========================================

import {
  AdministrativeTenant,
} from '../models/administrative-tenant.model';

import {
  AdministrativeTenantDto,
} from '../models/administrative-tenant.dto.model';


// ========================================
// Administrative Access Mapper
// ========================================

export class AdministrativeAccessMapper {

  // ======================================
  // Constants
  // ======================================

  private static readonly tenantPermissionPattern =
    /^admin\.tenant\.[a-z0-9_-]+(?:\.[a-z0-9_-]+)+$/;

  private static readonly guidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  private static readonly emptyGuid =
    '00000000-0000-0000-0000-000000000000';


  // ======================================
  // Map Administrative Tenants
  // ======================================

  static toDomainList(
    dtos: readonly AdministrativeTenantDto[],
  ): readonly AdministrativeTenant[] {

    if (!Array.isArray(dtos)) {

      throw new Error(
        'Invalid administrative tenant response.',
      );

    }


    // ====================================
    // Validate Unique Tenant Identity
    // ====================================

    const tenantIds = new Set<number>();

    const tenantGuids = new Set<string>();

    const tenants: AdministrativeTenant[] = [];


    // ====================================
    // Map Administrative Tenants
    // ====================================

    for (const dto of dtos) {

      const tenant = this.toDomain(dto);

      const normalizedGuid =
        tenant.tenantGuid.toLowerCase();

      if (
        tenantIds.has(tenant.tenantId) ||
        tenantGuids.has(normalizedGuid)
      ) {

        throw new Error(
          'Duplicate administrative tenant identity.',
        );

      }

      tenantIds.add(tenant.tenantId);

      tenantGuids.add(normalizedGuid);

      tenants.push(tenant);

    }


    // ====================================
    // Return Immutable Collection
    // ====================================

    return Object.freeze(tenants);

  }


  // ======================================
  // Map Administrative Tenant
  // ======================================

  static toDomain(
    dto: AdministrativeTenantDto,
  ): AdministrativeTenant {

    // ====================================
    // Validate DTO
    // ====================================

    if (
      !dto ||
      typeof dto !== 'object' ||
      Array.isArray(dto)
    ) {

      throw new Error(
        'Invalid administrative tenant.',
      );

    }


    // ====================================
    // Validate Tenant ID
    // ====================================

    if (
      !Number.isSafeInteger(dto.tenantId) ||
      dto.tenantId <= 0
    ) {

      throw new Error(
        'Invalid administrative tenant ID.',
      );

    }


    // ====================================
    // Validate Tenant GUID
    // ====================================

    if (
      typeof dto.tenantGuid !== 'string' ||

      !this.guidPattern.test(dto.tenantGuid) ||

      dto.tenantGuid.toLowerCase() ===
        this.emptyGuid
    ) {

      throw new Error(
        'Invalid administrative tenant GUID.',
      );

    }


    // ====================================
    // Validate Tenant Code
    // ====================================

    if (
      typeof dto.tenantCode !== 'string' ||
      dto.tenantCode.trim().length === 0
    ) {

      throw new Error(
        'Invalid administrative tenant code.',
      );

    }


    // ====================================
    // Validate Tenant Name
    // ====================================

    if (
      typeof dto.tenantName !== 'string' ||
      dto.tenantName.trim().length === 0
    ) {

      throw new Error(
        'Invalid administrative tenant name.',
      );

    }


    // ====================================
    // Validate Permissions
    // ====================================

    const permissions =
      this.mapPermissions(dto.permissions);


    // ====================================
    // Create Immutable Domain Model
    // ====================================

    return Object.freeze({

      tenantId: dto.tenantId,

      tenantGuid: dto.tenantGuid,

      tenantCode: dto.tenantCode,

      tenantName: dto.tenantName,

      permissions,

    });

  }


  // ======================================
  // Map Effective Permissions
  // ======================================

  private static mapPermissions(
    permissions: readonly string[],
  ): readonly string[] {

    if (
      !Array.isArray(permissions) ||
      permissions.length === 0
    ) {

      throw new Error(
        'Invalid administrative tenant permissions.',
      );

    }


    // ====================================
    // Validate Permission Codes
    // ====================================

    for (const permission of permissions) {

      if (
        typeof permission !== 'string' ||

        !this.tenantPermissionPattern.test(
          permission,
        )
      ) {

        throw new Error(
          'Invalid tenant administrative permission.',
        );

      }

    }


    // ====================================
    // Remove Duplicate Permissions
    // ====================================

    const uniquePermissions = [

      ...new Set(permissions),

    ];


    // ====================================
    // Return Immutable Permissions
    // ====================================

    return Object.freeze(
      uniquePermissions,
    );

  }

}