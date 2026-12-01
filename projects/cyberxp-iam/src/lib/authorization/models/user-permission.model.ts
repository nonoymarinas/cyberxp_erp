// ========================================
// User Permission
// ========================================

export interface UserPermission {

  readonly permissionId: number;

  readonly permissionGuid: string;

  readonly permissionCode: string;

  readonly permissionName: string;

  readonly moduleCode: string;

  readonly resourceCode: string;

  readonly actionCode: string;

  readonly sortOrder: number;

}
