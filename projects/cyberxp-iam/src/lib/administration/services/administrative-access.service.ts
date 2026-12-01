import {
  Injectable,
  inject,
} from '@angular/core';

import {
  Observable,
  map,
} from 'rxjs';

// ========================================
// Administration API
// ========================================

import {
  AdministrativeAccessApi,
} from '../api/administrative-access.api';

// ========================================
// Administration Models
// ========================================

import {
  AdministrativeTenant,
} from '../models/administrative-tenant.model';

import {
  PlatformAccessContext,
} from '../models/platform-access-context.model';

// ========================================
// Administration Mappers
// ========================================

import {
  AdministrativeAccessMapper,
} from '../mappers/administrative-access.mapper';

import {
  PlatformAccessMapper,
} from '../mappers/platform-access.mapper';

// ========================================
// Administrative Access Service
// ========================================

@Injectable({
  providedIn: 'root',
})
export class AdministrativeAccessService {

  private readonly api =
    inject(AdministrativeAccessApi);

  // ======================================
  // Get Platform Access Context
  // ======================================

  getPlatformAccessContext(): Observable<
    PlatformAccessContext
  > {

    return this.api
      .getPlatformAccessContext()
      .pipe(

        map(response => {

          if (
            !response ||
            typeof response !== 'object' ||
            Array.isArray(response)
          ) {

            throw new Error(
              'Invalid platform access response.',
            );

          }

          if (response.success !== true) {

            throw new Error(
              'Unable to retrieve platform access.',
            );

          }

          if (!response.data) {

            throw new Error(
              'Platform access data is missing.',
            );

          }

          return PlatformAccessMapper
            .toDomain(response.data);

        }),

      );

  }

  // ======================================
  // Get Administrative Tenants
  // ======================================

  getAdministrativeTenants(): Observable<
    readonly AdministrativeTenant[]
  > {

    return this.api
      .getAdministrativeTenants()
      .pipe(

        map(response => {

          if (
            !response ||
            typeof response !== 'object' ||
            Array.isArray(response)
          ) {

            throw new Error(
              'Invalid administrative access response.',
            );

          }

          if (response.success !== true) {

            throw new Error(
              'Unable to retrieve administrative access.',
            );

          }

          if (!Array.isArray(response.data)) {

            throw new Error(
              'Invalid administrative access data.',
            );

          }

          return AdministrativeAccessMapper
            .toDomainList(response.data);

        }),

      );

  }

}