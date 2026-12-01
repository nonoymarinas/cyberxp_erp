// ========================================
// User Role
// ========================================

export interface UserRole {

  readonly roleId: number;

  readonly roleGuid: string;

  readonly roleCode: string;

  readonly roleName: string;

  readonly description: string | null;

  readonly isSystemRole: boolean;

  readonly isDefaultRole: boolean;

  readonly effectiveDate: string | null;

  readonly endDate: string | null;

}
