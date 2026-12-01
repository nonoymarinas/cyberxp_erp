// ========================================
// User Account
// ========================================

export interface UserAccount {

  // ======================================
  // Identity
  // ======================================

  readonly userId: number;

  readonly userGuid: string;

  readonly username: string;

  readonly displayName: string;

  readonly email: string | null;


  // ======================================
  // Account Status
  // ======================================

  readonly isActive: boolean;

  readonly isEmailVerified: boolean;

  readonly isTenantMembershipActive: boolean;


  // ======================================
  // Security Status
  // ======================================

  readonly twoFactorEnabled: boolean;

  readonly isLocked: boolean;

  readonly hasPassword: boolean;

  readonly mustChangePassword: boolean;


  // ======================================
  // Account History
  // ======================================

  readonly lastLoginAt: string | null;

  readonly createdAt: string;

}