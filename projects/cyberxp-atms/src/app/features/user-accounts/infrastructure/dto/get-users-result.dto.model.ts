// ========================================
// User Account DTO
// ========================================

export interface UserAccountDto {

  userId: number;

  userGuid: string;

  username: string;

  displayName: string;

  email: string | null;

  isActive: boolean;

  isEmailVerified: boolean;

  isTenantMembershipActive: boolean;

  twoFactorEnabled: boolean;

  isLocked: boolean;

  hasPassword: boolean;

  mustChangePassword: boolean;

  lastLoginAt: string | null;

  createdAt: string;

}


// ========================================
// User Accounts Summary DTO
// ========================================

export interface UserAccountsSummaryDto {

  totalUsers: number;

  activeUsers: number;

  inactiveUsers: number;

  lockedUsers: number;

}


// ========================================
// Get Users Result DTO
// ========================================

export interface GetUsersResultDto {

  pageNumber: number;

  pageSize: number;

  totalRecords: number;

  totalPages: number;

  summary: UserAccountsSummaryDto;

  items: UserAccountDto[];

}