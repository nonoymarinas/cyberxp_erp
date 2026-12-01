// ========================================
// Get User Details Result Model
// ========================================

export interface GetUserDetailsResult {

  // ======================================
  // User Identity
  // ======================================

  readonly userId: number;

  readonly userGuid: string;


  // ======================================
  // Tenant Context
  // ======================================

  readonly tenantId: number;


  // ======================================
  // Account Information
  // ======================================

  readonly username: string;

  readonly displayName: string;

  readonly email: string | null;


  // ======================================
  // Account Status
  // ======================================

  readonly isActive: boolean;

  readonly isEmailVerified: boolean;


  // ======================================
  // Tenant Membership Status
  // ======================================

  readonly isTenantMembershipActive: boolean;


  // ======================================
  // Password Status
  // ======================================

  readonly hasPassword: boolean;

  readonly mustChangePassword: boolean;


  // ======================================
  // Multi-Factor Authentication
  // ======================================

  readonly twoFactorEnabled: boolean;


  // ======================================
  // Authentication Lock Status
  // ======================================

  readonly isLocked: boolean;


  // ======================================
  // Account Timestamps
  // ======================================

  readonly lastLoginAt: string | null;

  readonly createdAt: string;

}