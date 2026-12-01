// ========================================
// Create User Request
// ========================================

export interface CreateUserRequest {

  readonly tenantId: number;

  readonly username: string;

  readonly displayName: string;

  readonly email: string | null;

}