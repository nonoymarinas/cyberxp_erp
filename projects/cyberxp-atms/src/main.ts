import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

if (window.location.hostname === 'ambitious-island-0e8a72a00.3.azurestaticapps.net') {
  const destination = new URL('https://atms-staging.cyberxp.ai');
  destination.pathname = window.location.pathname;
  window.location.replace(destination);
} else {
  bootstrapApplication(App, appConfig).catch((err) => console.error(err));
}
