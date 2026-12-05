import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { platformApiOrigin, provideIam } from 'cyberxp-iam';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    provideIam({
      apiBaseUrl: platformApiOrigin,
      loginUrl: '/',
      launchpadUrl: '/',
      csrfHeaderName: 'X-CyberXP-CSRF',
      csrfHeaderValue: '1',
    }),
  ],
};
