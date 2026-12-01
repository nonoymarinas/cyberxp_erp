export interface UserAdministrationTenant {

  readonly tenantId: number;

  readonly tenantGuid: string;

  readonly tenantCode: string;

  readonly tenantName: string;

  readonly canReadUsers: boolean;

  readonly canCreateUsers: boolean;

  readonly canUpdateUsers: boolean;

}