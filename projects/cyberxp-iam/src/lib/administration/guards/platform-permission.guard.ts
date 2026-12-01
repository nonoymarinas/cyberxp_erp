import {
  inject,
} from '@angular/core';

import {
  CanActivateFn,
  Router,
} from '@angular/router';

// ========================================
// Authentication
// ========================================

import {
  AuthenticationState,
} from '../../authentication/state/authentication.state';

// ========================================
// Platform Access
// ========================================

import {
  PlatformAccessFacade,
} from '../facades/platform-access.facade';

// ========================================
// Platform Permission Guard
// ========================================

export function platformPermissionGuard(

  permissionCode: string,

  deniedUrl = '/access-denied',

): CanActivateFn {

  return async () => {

    const authenticationState =
      inject(AuthenticationState);

    const platformAccess =
      inject(PlatformAccessFacade);

    const router =
      inject(Router);

    // ====================================
    // Validate Authentication
    // ====================================

    if (
      !authenticationState.isAuthenticated() ||
      !authenticationState.hasValidSession()
    ) {

      return router.parseUrl(
        deniedUrl,
      );

    }

    // ====================================
    // Wait for Platform Access
    // ====================================

    const ready =
      await platformAccess.ensureReady();

    if (!ready) {

      return router.parseUrl(
        deniedUrl,
      );

    }

    // ====================================
    // Validate Permission
    // ====================================

    if (
      !platformAccess.hasPermission(
        permissionCode,
      )
    ) {

      return router.parseUrl(
        deniedUrl,
      );

    }

    return true;

  };

}