import {
  Component,
  ChangeDetectionStrategy,
  computed,
  input,
} from '@angular/core';


// ========================================
// Domain Models
// ========================================

import {
  GetUserDetailsResult,
} from '../../../../../domain/models/get-user-details-result.model';


// ========================================
// Account Header Component
// ========================================

@Component({

  selector: 'app-account-header',

  standalone: true,

  templateUrl:
    './account-header.html',

  styleUrl:
    './account-header.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class AccountHeader {

  // ======================================
  // Inputs
  // ======================================

  readonly account =
    input.required<GetUserDetailsResult>();

  readonly tenantName =
    input<string | null>(null);


  // ======================================
  // Account Initials
  // ======================================

  readonly userInitials =
    computed(() => {

      const displayName =
        this.account().displayName.trim();

      if (!displayName) {

        return 'U';

      }

      return displayName

        .split(/\s+/)

        .slice(0, 2)

        .map(part => part.charAt(0))

        .join('')

        .toUpperCase();

    });


  // ======================================
  // Account Status
  // ======================================

  readonly accountStatus =
    computed(() =>

      this.account().isActive

        ? 'Active'

        : 'Inactive',

    );


  // ======================================
  // Tenant Membership Status
  // ======================================

  readonly membershipStatus =
    computed(() =>

      this.account().isTenantMembershipActive

        ? 'Active'

        : 'Inactive',

    );


  // ======================================
  // Tenant Display Name
  // ======================================

  readonly tenantDisplayName =
    computed(() =>

      this.tenantName()?.trim() ||

      `Tenant ${this.account().tenantId}`,

    );

}