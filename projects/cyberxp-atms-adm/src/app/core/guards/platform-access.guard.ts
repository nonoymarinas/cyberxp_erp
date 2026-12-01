import {
  inject,
} from '@angular/core';

import {
  CanActivateFn,
  Router,
} from '@angular/router';

import {
  PlatformAccessFacade,
} from 'cyberxp-iam';

// ========================================
// Platform Access Guard
// ========================================

export const platformAccessGuard: CanActivateFn =
  async () => {

    const platformAccess =
      inject(PlatformAccessFacade);

    const router =
      inject(Router);

    const ready =
      await platformAccess.ensureReady();

    if (
      !ready ||
      !platformAccess.hasPlatformAccess()
    ) {

      return router.parseUrl(
        '/access-denied',
      );

    }

    return true;

  };