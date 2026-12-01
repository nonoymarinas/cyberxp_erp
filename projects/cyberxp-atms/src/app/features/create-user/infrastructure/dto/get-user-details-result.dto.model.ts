// ========================================
// Get User Details Result DTO
// ========================================

export interface GetUserDetailsResultDto {

  // ======================================
  // User Identity
  // ======================================

  userId: number;

  userGuid: string;


  // ======================================
  // Tenant Context
  // ======================================

  tenantId: number;


  // ======================================
  // Account Information
  // ======================================

  username: string;

  displayName: string;

  email: string | null;


  // ======================================
  // Account Status
  // ======================================

  isActive: boolean;

  isEmailVerified: boolean;


  // ======================================
  // Tenant Membership
  // ======================================

  isTenantMembershipActive: boolean;


  // ======================================
  // Password Status
  // ======================================

  hasPassword: boolean;

  mustChangePassword: boolean;


  // ======================================
  // Multi-Factor Authentication
  // ======================================

  twoFactorEnabled: boolean;


  // ======================================
  // Authentication Lock
  // ======================================

  isLocked: boolean;


  // ======================================
  // Account Timestamps
  // ======================================

  lastLoginAt: string | null;

  createdAt: string;

}