import {
  Routes,
} from '@angular/router';


// ========================================
// CyberXP IAM Guards
// ========================================

import {
  authenticationGuard,
  guestGuard,
} from 'cyberxp-iam';


// ========================================
// Application Layouts
// ========================================

import {
  AuthLayout,
} from './layouts/auth-layout/auth-layout';

import {
  MainLayout,
} from './layouts/main-layout/main-layout';


// ========================================
// Authentication Pages
// ========================================

import {
  Login,
} from './features/authentication/pages/login/login';

import {
  ForgotPassword,
} from './features/authentication/pages/forgot-password/forgot-password';


// ========================================
// Application Pages
// ========================================

import {
  HomePage,
} from './features/home/home';

import {
  MyApplicationsPage,
} from './features/my-applications/presentation/pages/my-applications/my-applications';

import {
  MyAccountPage,
} from './features/my-accounts/presentation/pages/my-account/my-account';

import {
  MySecurityPage,
} from './features/my-security/presentation/pages/my-security/my-security';

import {
  SettingsPage,
} from './features/settings-page/settings-page';


// ========================================
// Legal Components
// ========================================

import {
  TermsOfService,
} from './components/legal/terms-of-service/terms-of-service';

import {
  PrivacyPolicy,
} from './components/legal/privacy-policy/privacy-policy';


// ========================================
// Application Routes
// ========================================

export const routes: Routes = [

  // ======================================
  // Authentication Layout
  // ======================================

  {

    path: '',

    component: AuthLayout,

    children: [

      // Login

      {

        path: '',

        pathMatch: 'full',

        component: Login,

        canActivate: [

          guestGuard,

        ],

      },


      // Forgot Password

      {

        path: 'forgot-password',

        component: ForgotPassword,

        canActivate: [

          guestGuard,

        ],

      },


      // Terms of Service

      {

        path: 'atms-terms-of-service',

        component: TermsOfService,

      },


      // Privacy Policy

      {

        path: 'atms-privacy-policy',

        component: PrivacyPolicy,

      },

    ],

  },


  // ======================================
  // Protected Application Layout
  // ======================================

  {

    path: 'app',

    component: MainLayout,

    canActivate: [

      authenticationGuard,

    ],

    canActivateChild: [

      authenticationGuard,

    ],

    children: [

      // Default Application Route

      {

        path: '',

        pathMatch: 'full',

        redirectTo: 'home',

      },


      // Home

      {

        path: 'home',

        component: HomePage,

      },


      // My Applications

      {

        path: 'my-applications',

        component: MyApplicationsPage,

      },


      // My Account

      {

        path: 'my-account',

        component: MyAccountPage,

      },


      // My Security

      {

        path: 'my-security',

        component: MySecurityPage,

      },


      // Settings

      {

        path: 'settings',

        component: SettingsPage,

      },

    ],

  },


  // ======================================
  // Fallback Route
  // ======================================

  {

    path: '**',

    redirectTo: '',

  },

];