import {
  PaginationRequest,
} from '../../../../shared/models/pagination-request.model';


// ========================================
// User Account Status Filter
// ========================================

export type UserAccountStatusFilter =
  | 'ALL'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'LOCKED';


// ========================================
// Get Users Request
// ========================================

export interface GetUsersRequest
  extends PaginationRequest {

  readonly tenantId: number;

  readonly search: string | null;

  readonly status: UserAccountStatusFilter;

}