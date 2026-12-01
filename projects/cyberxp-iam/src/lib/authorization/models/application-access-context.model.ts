import {
  UserRole,
} from './user-role.model';

import {
  UserPermission,
} from './user-permission.model';

// ========================================
// Application Access Context
// ========================================

export interface ApplicationAccessContext {

  readonly tenantId: number;

  readonly tenantGuid: string;

  readonly tenantCode: string;

  readonly tenantName: string;

  readonly companyId: number;

  readonly companyGuid: string;

  readonly companyCode: string;

  readonly companyName: string;

  readonly applicationId: number;

  readonly applicationGuid: string;

  readonly applicationCode: string;

  readonly applicationName: string;

  readonly roles: readonly UserRole[];

  readonly permissions: readonly UserPermission[];

}
