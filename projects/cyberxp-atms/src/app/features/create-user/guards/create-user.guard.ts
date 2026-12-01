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
// Create User Guard
// ========================================

export const createUserGuard: CanActivateFn =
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
      IAM_ADMIN_PERMISSIONS.tenant.users.create;

    const timeoutMs =
      20_000;


    // ====================================
    // Access Denied Redirect
    // ====================================

    const accessDeniedRedirect =
      router.createUrlTree([
        '/app/home',
      ]);


    // ====================================
    // Capture Authentication Session
    // ====================================

    const sessionGuid =
      authenticationState.sessionGuid();


    // ====================================
    // Validate Authentication Session
    // ====================================

    const hasValidSession = (): boolean => {

      return (

        authenticationState.initialized() &&

        authenticationState.isAuthenticated() &&

        authenticationState.hasValidSession() &&

        sessionGuid !== null &&

        authenticationState.sessionGuid() ===
          sessionGuid

      );

    };


    // ====================================
    // Reject Invalid Authentication
    // ====================================

    if (!hasValidSession()) {

      return accessDeniedRedirect;

    }


    // ====================================
    // Ensure Administrative Access Loaded
    // ====================================

    administrativeAccessFacade.ensureLoaded();


    // ====================================
    // Evaluate Administrative Access
    // ====================================

    const evaluateAccess = (): boolean | null => {

      // ==================================
      // Revalidate Authentication
      // ==================================

      if (!hasValidSession()) {

        return false;

      }


      // ==================================
      // Administrative Access Error
      // ==================================

      if (administrativeAccessState.error()) {

        return false;

      }


      // ==================================
      // Wait for Administrative Access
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
      // Validate Create User Permission
      // ==================================

      return administrativeAccessState
        .hasAnyTenantPermission(

          requiredPermission,

        );

    };


    // ====================================
    // Evaluate Current Access
    // ====================================

    const currentAccess =
      evaluateAccess();


    // ====================================
    // Immediate Authorization Result
    // ====================================

    if (currentAccess !== null) {

      return currentAccess

        ? true

        : accessDeniedRedirect;

    }


    // ====================================
    // Wait for Administrative Access
    // ====================================

    const accessDecision =
      computed<boolean | null>(
        evaluateAccess,
      );


    return toObservable(
      accessDecision,
    ).pipe(

      // ==================================
      // Wait for Final Decision
      // ==================================

      filter(

        (decision): decision is boolean =>

          decision !== null,

      ),


      // ==================================
      // Prevent Indefinite Navigation
      // ==================================

      timeout({

        first: timeoutMs,

      }),


      // ==================================
      // Accept One Decision
      // ==================================

      take(1),


      // ==================================
      // Final Authorization Validation
      // ==================================

      map(decision => {

        if (

          decision !== true ||

          evaluateAccess() !== true

        ) {

          return accessDeniedRedirect;

        }

        return true;

      }),


      // ==================================
      // Fail Closed
      // ==================================

      catchError(() =>

        of(accessDeniedRedirect),

      ),

    );

  };