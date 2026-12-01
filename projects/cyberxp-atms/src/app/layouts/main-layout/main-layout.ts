import {
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  finalize,
} from 'rxjs';


// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationService,
  AuthenticationState,
} from 'cyberxp-iam';


// ========================================
// CyberXP UI Components
// ========================================

import {

  // Layout
  CxpLayoutMain,
  CxpMenuSidebarItem,

  // Header Icons
  CxpIconAppNav,

  // Personal Navigation Icons
  CxpIconHome,
  CxpIconMyApplications,
  CxpIconMyAccount,
  CxpIconMySecurity,

  // Footer Icons
  CxpIconSettingsNav,
  CxpIconLogoutNav,

} from 'cyberxp-ui';


// ========================================
// Header Components
// ========================================

import {
  HeaderAppsIcon,
} from './components/header-apps-icon/header-apps-icon';

import {
  HeaderUserIcon,
} from './components/header-user-icon/header-user-icon';


// ========================================
// Main Layout Component
// ========================================

@Component({

  selector: 'app-main-layout',

  standalone: true,

  imports: [

    // Layout
    CxpLayoutMain,
    CxpMenuSidebarItem,

    // Header
    CxpIconAppNav,
    HeaderAppsIcon,
    HeaderUserIcon,

    // Personal Navigation
    CxpIconHome,
    CxpIconMyApplications,
    CxpIconMyAccount,
    CxpIconMySecurity,

    // Footer
    CxpIconSettingsNav,
    CxpIconLogoutNav,

  ],

  templateUrl: './main-layout.html',

  styleUrl: './main-layout.css',

})
export class MainLayout {

  // ======================================
  // Dependencies
  // ======================================

  private readonly destroyRef =
    inject(DestroyRef);

  private readonly authenticationService =
    inject(AuthenticationService);

  private readonly authenticationState =
    inject(AuthenticationState);


  // ======================================
  // Sidebar Configuration
  // ======================================

  sidebarOpen = false;

  sidebarWidth = 260;


  // ======================================
  // Logout State
  // ======================================

  readonly isLoggingOut =
    signal(false);

  readonly logoutError =
    signal<string | null>(null);


  // ======================================
  // Logout
  // ======================================

  logout(): void {

    // ====================================
    // Prevent Duplicate Requests
    // ====================================

    if (this.isLoggingOut()) {

      return;

    }

    const sessionGuid =
      this.authenticationState.sessionGuid();

    if (!sessionGuid) {

      return;

    }

    this.logoutError.set(null);

    this.isLoggingOut.set(true);


    // ====================================
    // Execute Backend Logout
    // ====================================

    this.authenticationService
      .logout()
      .pipe(

        takeUntilDestroyed(
          this.destroyRef,
        ),

        finalize(() => {

          this.isLoggingOut.set(false);

        }),

      )
      .subscribe({

        next: () => {

          this.sidebarOpen = false;

          // AuthenticationService clears
          // the authentication state.
          //
          // AuthenticationRedirectService
          // handles login redirection.

        },

        error: (error: unknown) => {

          this.handleLogoutError(

            error,

            sessionGuid,

          );

        },

      });

  }


  // ======================================
  // Handle Logout Error
  // ======================================

  private handleLogoutError(

    error: unknown,

    sessionGuid: string,

  ): void {

    // ====================================
    // Ignore Stale Session Responses
    // ====================================

    if (

      this.authenticationState.sessionGuid() !==
        sessionGuid

    ) {

      return;

    }

    if (error instanceof HttpErrorResponse) {

      // ==================================
      // Session Already Invalid
      // ==================================

      if (error.status === 401) {

        this.sidebarOpen = false;

        this.authenticationState.clear();

        return;

      }


      // ==================================
      // Connection Failure
      // ==================================

      if (error.status === 0) {

        this.logoutError.set(

          'Unable to connect to the authentication ' +

          'server. Please try again.',

        );

        return;

      }


      // ==================================
      // Request Denied
      // ==================================

      if (error.status === 403) {

        this.logoutError.set(

          'The logout request was denied.',

        );

        return;

      }

    }


    // ====================================
    // Unexpected Logout Failure
    // ====================================

    this.logoutError.set(

      'Unable to complete logout. Please try again.',

    );

  }

}