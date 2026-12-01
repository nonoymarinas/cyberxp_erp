import {
  Routes,
} from '@angular/router';


// ========================================
// Feature Guards
// ========================================

import {
  createUserGuard,
} from './guards/create-user.guard';

import {
  createUserDeactivationGuard,
} from './guards/create-user-deactivation.guard';


// ========================================
// Create User Routes
// ========================================

export const CREATE_USER_ROUTES: Routes = [

  {

    path: '',

    pathMatch: 'full',

    canActivate: [

      createUserGuard,

    ],

    canDeactivate: [

      createUserDeactivationGuard,

    ],

    loadComponent: () =>

      import(
        './presentation/pages/create-user/create-user'
      ).then(

        component => component.CreateUser,

      ),

  },

];