import {
  Component,
} from '@angular/core';

import {
  Routes,
} from '@angular/router';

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
// CyberXP IAM
// ========================================

import {
  authenticationGuard,
  platformPermissionGuard,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';

// ========================================
// Platform Access Guard
// ========================================

import {
  platformAccessGuard,
} from './core/guards/platform-access.guard';

// ========================================
// Access Denied Component
// ========================================

@Component({

  selector: 'app-access-denied',

  standalone: true,

  template: `
    <section class="access-denied">

      <h1>Access Denied</h1>

      <p>
        Platform access is unavailable or
        you do not have the required permission.
      </p>

    </section>
  `,

  styles: [`
    .access-denied {
      padding: 2rem;
    }
  `],

})
export class AccessDenied {}

// ========================================
// Platform Permissions
// ========================================

const P =
  IAM_ADMIN_PERMISSIONS.platform;

// ========================================
// Application Routes
// ========================================

export const routes: Routes = [
  // Customer review uses a registration-scoped credential after mailbox confirmation.
  {
    path: 'verify-email',
    loadComponent: () => import('cyberxp-iam').then(module => module.VerifyEmail),
  },

  // ======================================
  // Authentication Layout
  // ======================================

  {
    path: '',

    component: AuthLayout,

    children: [

      {
        path: '',

        loadChildren: () =>
          import(
            './features/authentication/authentication.routes'
          ).then(
            m => m.AUTHENTICATION_ROUTES,
          ),
      },

    ],
  },

  // ======================================
  // Access Denied
  // ======================================

  {
    path: 'access-denied',

    component: AccessDenied,
  },

  // ======================================
  // Main Application Layout
  // ======================================

  {
    path: 'app',

    component: MainLayout,

    canActivate: [
      authenticationGuard,
      platformAccessGuard,
    ],

    canActivateChild: [
      authenticationGuard,
      platformAccessGuard,
    ],

    children: [

      // ==================================
      // Default Route
      // ==================================

      {
        path: '',

        pathMatch: 'full',

        redirectTo: 'dashboard',
      },

      // ==================================
      // Dashboard
      // ==================================

      {
        path: 'dashboard',

        loadComponent: () =>
          import(
            './features/dashboard/presentation/pages/dashboard/dashboard'
          ).then(
            m => m.Dashboard,
          ),
      },

      // ==================================
      // New Subscriber
      // ==================================

      ...['subscriptions/plans', 'subscriptions/plans/new', 'subscriptions/plans/:id'].map(path => ({
        path,
        data: { newPlan: path.endsWith('/new') },
        canActivate: [platformPermissionGuard(P.subscriptionPlans.manage)],
        loadComponent: () => import('./features/subscriptions/plans/subscription-plans').then(module => module.SubscriptionPlans),
      })),
      {
        path: 'subscriptions/new-subscriber',

        canActivate: [

          platformPermissionGuard(
            P.subscribers.create,
          ),

        ],

        loadComponent: () =>
          import(
            './features/subscriptions/new-subscriber/presentation/pages/new-subscriber/new-subscriber'
          ).then(
            m => m.NewSubscriber,
          ),
      },

      // ==================================
      // Subscriber Summary
      // ==================================

      {
        path: 'subscriptions/subscriber-summary',

        canActivate: [

          platformPermissionGuard(
            P.subscribers.read,
          ),

        ],

        loadComponent: () =>
          import(
            './features/subscriptions/subscriber-summary/presentation/pages/subscriber-summary/subscriber-summary'
          ).then(
            m => m.SubscriberSummary,
          ),
      },

      // ==================================
      // Subscriber Registration Details
      // ==================================

      {
        path: 'subscriptions/subscriber-registration/:registrationGuid',

        canActivate: [

          platformPermissionGuard(
            P.subscribers.read,
          ),

        ],

        loadComponent: () =>
          import(
            './features/subscriptions/subscriber-registration/presentation/pages/registration-details/registration-details'
          ).then(
            m => m.RegistrationDetails,
          ),
      },

      // ==================================
      // Legacy Subscribers Route
      // ==================================

      {
        path: 'subscriptions/subscribers',

        pathMatch: 'full',

        redirectTo:
          'subscriptions/subscriber-summary',
      },

      // ==================================
      // Main Application Fallback
      // ==================================

      {
        path: '**',

        redirectTo: 'dashboard',
      },

    ],
  },

  // ======================================
  // Application Fallback
  // ======================================

  {
    path: '**',

    redirectTo: '',
  },

];
