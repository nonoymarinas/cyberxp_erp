// ========================================
// Create User Result
// ========================================

export interface CreateUserResult {

  readonly userId: number;

  readonly userGuid: string;

  readonly username: string;

  readonly displayName: string;

  readonly email: string | null;

  readonly tenantId: number;

  readonly isActive: boolean;

  readonly isEmailVerified: boolean;

  readonly createdAt: string;

}