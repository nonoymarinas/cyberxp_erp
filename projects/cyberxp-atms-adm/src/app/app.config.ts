
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

import {
  provideRouter,
} from '@angular/router';

// ========================================
// CyberXP IAM
// ========================================

import {
  platformApiOrigin,
  provideIam,
} from 'cyberxp-iam';

// ========================================
// Application Routes
// ========================================

import {
  routes,
} from './app.routes';

// ========================================
// Application Configuration
// ========================================

export const appConfig: ApplicationConfig = {

  providers: [

    provideBrowserGlobalErrorListeners(),

    // ====================================
    // Application Router
    // ====================================

    provideRouter(routes),

    // ====================================
    // CyberXP Identity and Access Management
    // ====================================

    provideIam({

      apiBaseUrl: platformApiOrigin,

      loginUrl: '/',

      launchpadUrl: '/app/dashboard',

      csrfHeaderName: 'X-CyberXP-CSRF',

      csrfHeaderValue: '1',

    }),

  ],

};
