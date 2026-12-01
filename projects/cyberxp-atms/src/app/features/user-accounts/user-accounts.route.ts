import {
  Routes,
} from '@angular/router';


// ========================================
// Feature Guards
// ========================================

import {
  userAccountsGuard,
} from './guards/user-accounts.guard';


// ========================================
// User Accounts Routes
// ========================================

export const USER_ACCOUNTS_ROUTES: Routes = [

  // ======================================
  // User Accounts Listing
  // ======================================

  {

    path: '',

    pathMatch: 'full',

    canActivate: [
      userAccountsGuard,
    ],

    loadComponent: () =>
      import(
        './presentation/pages/user-accounts/user-accounts'
      ).then(
        m => m.UserAccounts,
      ),

  },


  // ======================================
  // User Account Details
  // ======================================

  {

    path: ':userGuid',

    canActivate: [
      userAccountsGuard,
    ],

    loadComponent: () =>
      import(
        '../create-user/presentation/pages/user-account-details/user-account-details'
      ).then(
        m => m.UserAccountDetails,
      ),

  },

];