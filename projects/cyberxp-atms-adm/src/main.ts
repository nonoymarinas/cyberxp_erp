import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

if (window.location.hostname === 'orange-mud-0edab5400.8.azurestaticapps.net') {
  const destination = new URL('https://adm-staging.cyberxp.ai');
  destination.pathname = window.location.pathname;
  window.location.replace(destination);
} else {
  bootstrapApplication(App, appConfig).catch((err) => console.error(err));
}
