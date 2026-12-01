import {
  PaginatedResult,
} from '../../../../shared/models/paginated-result.model';

import {
  UserAccount,
} from './user-account.model';

import {
  UserAccountsSummary,
} from './user-accounts-summary.model';


// ========================================
// Get Users Result
// ========================================

export interface GetUsersResult
  extends PaginatedResult<UserAccount> {

  readonly summary: UserAccountsSummary;

}