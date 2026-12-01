import {
  computed,
  inject,
} from '@angular/core';

import {
  toObservable,
} from '@angular/core/rxjs-interop';

import {
  CanActivateFn,
  Router,
} from '@angular/router';

import {
  catchError,
  filter,
  map,
  of,
  take,
  timeout,
} from 'rxjs';


// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationState,
  AdministrativeAccessFacade,
  AdministrativeAccessState,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';


// ========================================
// User Accounts Authorization Guard
// ========================================

export const userAccountsGuard: CanActivateFn =
  () => {

    // ====================================
    // Dependencies
    // ====================================

    const router =
      inject(Router);

    const authenticationState =
      inject(AuthenticationState);

    const administrativeAccessFacade =
      inject(AdministrativeAccessFacade);

    const administrativeAccessState =
      inject(AdministrativeAccessState);


    // ====================================
    // Configuration
    // ====================================

    const requiredPermission =
      IAM_ADMIN_PERMISSIONS.tenant.users.read;

    const guardTimeoutMs =
      20_000;


    // ====================================
    // Unauthorized Navigation
    // ====================================

    const accessDeniedUrl =
      router.createUrlTree([
        '/app/home',
      ]);


    // ====================================
    // Validate Authentication
    // ====================================

    if (
      !authenticationState.initialized() ||

      !authenticationState.isAuthenticated() ||

      !authenticationState.hasValidSession()
    ) {

      return accessDeniedUrl;

    }


    // ====================================
    // Capture Current Session
    // ====================================

    const sessionGuid =
      authenticationState.sessionGuid();

    if (!sessionGuid) {

      return accessDeniedUrl;

    }


    // ====================================
    // Ensure Administrative Access
    // ====================================

    administrativeAccessFacade.ensureLoaded();


    // ====================================
    // Resolve Authorization Decision
    // ====================================

    const authorizationDecision = computed<
      boolean | null
    >(() => {

      // ==================================
      // Validate Current Session
      // ==================================

      if (
        authenticationState.sessionGuid() !==
          sessionGuid ||

        !authenticationState.isAuthenticated() ||

        !authenticationState.hasValidSession()
      ) {

        return false;

      }


      // ==================================
      // Administrative Access Error
      // ==================================

      if (administrativeAccessState.error() !== null) {

        return false;

      }


      // ==================================
      // Wait for Administrative Context
      // ==================================

      if (
        administrativeAccessState.isLoading() ||

        !administrativeAccessState.isLoaded()
      ) {

        return null;

      }


      // ==================================
      // Validate Administrative Session
      // ==================================

      if (
        administrativeAccessState.sessionGuid() !==
          sessionGuid
      ) {

        return false;

      }


      // ==================================
      // Validate Required Permission
      // ==================================

      return administrativeAccessState
        .hasAnyTenantPermission(
          requiredPermission,
        );

    });


    // ====================================
    // Resolve Immediate Decision
    // ====================================

    const immediateDecision =
      authorizationDecision();

    if (immediateDecision !== null) {

      return immediateDecision

        ? true

        : accessDeniedUrl;

    }


    // ====================================
    // Wait for Authorization Result
    // ====================================

    return toObservable(
      authorizationDecision,
    ).pipe(

      filter(
        (decision): decision is boolean =>
          decision !== null,
      ),

      timeout({
        first: guardTimeoutMs,
      }),

      take(1),

      map(decision => {

        // ================================
        // Revalidate Before Navigation
        // ================================

        if (
          !decision ||

          authenticationState.sessionGuid() !==
            sessionGuid ||

          !authenticationState.isAuthenticated() ||

          !authenticationState.hasValidSession() ||

          !administrativeAccessState.isLoaded() ||

          administrativeAccessState.sessionGuid() !==
            sessionGuid ||

          !administrativeAccessState
            .hasAnyTenantPermission(
              requiredPermission,
            )
        ) {

          return accessDeniedUrl;

        }

        return true;

      }),

      catchError(() =>

        of(accessDeniedUrl),

      ),

    );

  };