
import {
  Routes,
} from '@angular/router';

// ========================================
// Authentication Routes
// ========================================

export const AUTHENTICATION_ROUTES: Routes = [

  {
    path: '',

    pathMatch: 'full',

    loadComponent: () =>
      import(
        './presentation/pages/login/login'
      ).then(
        m => m.Login,
      ),
  },

];
