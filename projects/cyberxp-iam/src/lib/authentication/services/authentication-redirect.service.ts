import {
  Injectable,
  Injector,
  EffectRef,
  effect,
  inject,
  untracked,
} from '@angular/core';

import {
  DOCUMENT,
} from '@angular/common';

import {
  Router,
} from '@angular/router';

// ========================================
// IAM Configuration
// ========================================

import {
  IAM_CONFIG,
} from '../../configuration/iam-config.token';

// ========================================
// Authentication State
// ========================================

import {
  AuthenticationState,
} from '../state/authentication.state';

// ========================================
// Authentication Redirect Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class AuthenticationRedirectService {

  // ========================================
  // Dependencies
  // ========================================

  private readonly injector =
    inject(Injector);

  private readonly document =
    inject(DOCUMENT);

  private readonly router =
    inject(Router);

  private readonly config =
    inject(IAM_CONFIG);

  private readonly authenticationState =
    inject(AuthenticationState);

  // ========================================
  // Monitoring State
  // ========================================

  private authenticationEffect:
    EffectRef | null = null;

  private wasAuthenticated = false;

  private isRedirecting = false;

  // ========================================
  // Start Authentication Monitoring
  // ========================================

  start(): void {

    if (this.authenticationEffect) {

      return;
    }

    this.wasAuthenticated =
      this.authenticationState
        .isAuthenticated();

    this.authenticationEffect = effect(

      () => {

        const initialized =
          this.authenticationState
            .initialized();

        const isAuthenticated =
          this.authenticationState
            .isAuthenticated();

        if (!initialized) {

          return;
        }

        const authenticationLost =
          this.wasAuthenticated &&
          !isAuthenticated;

        this.wasAuthenticated =
          isAuthenticated;

        if (authenticationLost) {

          untracked(() => {

            void this.redirectToLogin();
          });
        }
      },

      {
        injector: this.injector,
      }
    );
  }

  // ========================================
  // Stop Authentication Monitoring
  // ========================================

  stop(): void {

    this.authenticationEffect?.destroy();

    this.authenticationEffect = null;

    this.wasAuthenticated = false;
  }

  // ========================================
  // Redirect To Login
  // ========================================

  private async redirectToLogin():
    Promise<void> {

    if (this.isRedirecting) {

      return;
    }

    if (
      this.authenticationState
        .isAuthenticated()
    ) {

      return;
    }

    const browserWindow =
      this.document.defaultView;

    if (!browserWindow) {

      return;
    }

    this.isRedirecting = true;

    try {

      // ====================================
      // Resolve Login Destination
      // ====================================

      const loginUrl = new URL(
        this.config.loginUrl,
        browserWindow.location.origin
      );

      // ====================================
      // Cross-Application Redirection
      // ====================================

      if (
        loginUrl.origin !==
        browserWindow.location.origin
      ) {

        browserWindow.location.replace(
          loginUrl.href
        );

        return;
      }

      // ====================================
      // Same-Application Redirection
      // ====================================

      const loginRoute =
        loginUrl.pathname +
        loginUrl.search +
        loginUrl.hash;

      // ====================================
      // Prevent Redundant Navigation
      // ====================================

      if (this.router.url === loginRoute) {

        return;
      }

      const navigated =
        await this.router.navigateByUrl(
          loginRoute,
          {
            replaceUrl: true,
          }
        );

      if (!navigated) {

        console.warn(
          'CyberXP authentication redirection was cancelled.'
        );
      }

    } catch {

      console.warn(
        'CyberXP authentication redirection failed.'
      );

    } finally {

      this.isRedirecting = false;
    }
  }
}