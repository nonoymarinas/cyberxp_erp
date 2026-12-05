import {
  PlatformAccessContextDto,
} from '../models/platform-access-context.dto.model';

import {
  PlatformAccessContext,
} from '../models/platform-access-context.model';

// ========================================
// Platform Access Mapper
// ========================================

export class PlatformAccessMapper {

  private static readonly permissionPattern =
    /^admin\.platform\.(?:[a-z0-9-]+\.[a-z0-9-]+|subscribers\.override\.(?:verification|approve))$/;

  private static readonly rolePattern =
    /^platform\.[a-z0-9-]+$/;

  // ======================================
  // Map Platform Access
  // ======================================

  static toDomain(
    dto: PlatformAccessContextDto,
  ): PlatformAccessContext {

    if (
      !dto ||
      typeof dto !== 'object' ||
      Array.isArray(dto)
    ) {

      throw new Error(
        'Invalid platform access context.',
      );

    }

    if (
      !Number.isSafeInteger(dto.userId) ||
      dto.userId <= 0
    ) {

      throw new Error(
        'Invalid platform access user.',
      );

    }

    if (
      dto.authorizationScope !== 'PLATFORM'
    ) {

      throw new Error(
        'Invalid platform authorization scope.',
      );

    }

    const roles = this.mapCodes(
      dto.roles,
      this.rolePattern,
      'role',
    );

    const permissions = this.mapCodes(
      dto.permissions,
      this.permissionPattern,
      'permission',
    );

    return Object.freeze({

      userId: dto.userId,

      authorizationScope: 'PLATFORM',

      roles,

      permissions,

    });

  }

  // ======================================
  // Validate and Normalize Codes
  // ======================================

  private static mapCodes(
    values: unknown,
    pattern: RegExp,
    label: string,
  ): readonly string[] {

    if (!Array.isArray(values)) {

      throw new Error(
        `Invalid platform ${label} list.`,
      );

    }

    const codes = new Set<string>();

    for (const value of values) {

      if (
        typeof value !== 'string' ||
        !pattern.test(value)
      ) {

        throw new Error(
          `Invalid platform ${label} code.`,
        );

      }

      codes.add(value);

    }

    return Object.freeze(
      [...codes].sort(),
    );

  }

}
