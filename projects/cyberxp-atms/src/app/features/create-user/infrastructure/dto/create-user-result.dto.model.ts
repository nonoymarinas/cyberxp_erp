// ========================================
// Create User Result DTO
// ========================================

export interface CreateUserResultDto {

  userId: number;

  userGuid: string;

  username: string;

  displayName: string;

  email: string | null;

  tenantId: number;

  isActive: boolean;

  isEmailVerified: boolean;

  createdAt: string;

}