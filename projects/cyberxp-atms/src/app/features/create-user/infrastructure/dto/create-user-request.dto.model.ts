// ========================================
// Create User Request DTO
// ========================================

export interface CreateUserRequestDto {

  tenantId: number;

  username: string;

  displayName: string;

  email: string | null;

}