import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

if (window.location.hostname === 'ambitious-moss-01f3f6400.8.azurestaticapps.net') {
  const destination = new URL('https://www-staging.cyberxp.ai');
  destination.pathname = window.location.pathname;
  window.location.replace(destination);
} else {
  bootstrapApplication(App, appConfig).catch((err) => console.error(err));
}
