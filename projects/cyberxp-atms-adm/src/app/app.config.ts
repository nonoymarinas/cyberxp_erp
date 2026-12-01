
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

      apiBaseUrl: 'https://localhost:7293',

      loginUrl: '/',

      launchpadUrl: '/app/dashboard',

      csrfHeaderName: 'X-CyberXP-CSRF',

      csrfHeaderValue: '1',

    }),

  ],

};
