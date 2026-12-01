// ========================================
// Domain Models
// ========================================

import {
  GetUsersResult,
} from '../../domain/models/get-users-result.model';

import {
  UserAccount,
} from '../../domain/models/user-account.model';

import {
  UserAccountsSummary,
} from '../../domain/models/user-accounts-summary.model';


// ========================================
// Infrastructure DTOs
// ========================================

import {
  GetUsersResultDto,
  UserAccountDto,
  UserAccountsSummaryDto,
} from '../dto/get-users-result.dto.model';


// ========================================
// User Accounts Mapper
// ========================================

export class UserAccountsMapper {

  // ======================================
  // Map Get Users Result
  // ======================================

  static toDomain(
    dto: GetUsersResultDto,
  ): GetUsersResult {

    return {

      pageNumber: dto.pageNumber,

      pageSize: dto.pageSize,

      totalRecords: dto.totalRecords,

      totalPages: dto.totalPages,

      summary: this.toSummary(dto.summary),

      items: dto.items.map(
        item => this.toUserAccount(item),
      ),

    };

  }


  // ======================================
  // Map User Account
  // ======================================

  private static toUserAccount(
    dto: UserAccountDto,
  ): UserAccount {

    return {

      // ==================================
      // Identity
      // ==================================

      userId: dto.userId,

      userGuid: dto.userGuid,

      username: dto.username,

      displayName: dto.displayName,

      email: dto.email,


      // ==================================
      // Account Status
      // ==================================

      isActive: dto.isActive,

      isEmailVerified: dto.isEmailVerified,

      isTenantMembershipActive:
        dto.isTenantMembershipActive,


      // ==================================
      // Security Status
      // ==================================

      twoFactorEnabled: dto.twoFactorEnabled,

      isLocked: dto.isLocked,

      hasPassword: dto.hasPassword,

      mustChangePassword:
        dto.mustChangePassword,


      // ==================================
      // Account History
      // ==================================

      lastLoginAt: dto.lastLoginAt,

      createdAt: dto.createdAt,

    };

  }


  // ======================================
  // Map User Accounts Summary
  // ======================================

  private static toSummary(
    dto: UserAccountsSummaryDto,
  ): UserAccountsSummary {

    return {

      totalUsers: dto.totalUsers,

      activeUsers: dto.activeUsers,

      inactiveUsers: dto.inactiveUsers,

      lockedUsers: dto.lockedUsers,

    };

  }

}