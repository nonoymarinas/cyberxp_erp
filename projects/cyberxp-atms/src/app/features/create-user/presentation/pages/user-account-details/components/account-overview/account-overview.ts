
import {
  Component,
  ChangeDetectionStrategy,
  computed,
  input,
} from '@angular/core';

import {
  DatePipe,
} from '@angular/common';


// ========================================
// Domain Models
// ========================================

import {
  GetUserDetailsResult,
} from '../../../../../domain/models/get-user-details-result.model';


// ========================================
// Account Overview Component
// ========================================

@Component({

  selector: 'app-account-overview',

  standalone: true,

  imports: [
    DatePipe,
  ],

  templateUrl:
    './account-overview.html',

  styleUrl:
    './account-overview.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class AccountOverview {

  // ======================================
  // Inputs
  // ======================================

  readonly account =
    input.required<GetUserDetailsResult>();

  readonly tenantName =
    input<string | null>(null);


  // ======================================
  // Tenant Display Name
  // ======================================

  readonly tenantDisplayName =
    computed(() =>

      this.tenantName()?.trim() ||

      `Tenant ${this.account().tenantId}`,

    );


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
  // Membership Status
  // ======================================

  readonly membershipStatus =
    computed(() =>

      this.account().isTenantMembershipActive

        ? 'Active'

        : 'Inactive',

    );


  // ======================================
  // Email Verification Status
  // ======================================

  readonly emailVerificationStatus =
    computed(() => {

      const account =
        this.account();

      if (!account.email) {

        return 'Not applicable';

      }

      return account.isEmailVerified

        ? 'Verified'

        : 'Not verified';

    });


  // ======================================
  // Password Status
  // ======================================

  readonly passwordStatus =
    computed(() =>

      this.account().hasPassword

        ? 'Initialized'

        : 'Not initialized',

    );


  // ======================================
  // Password Change Status
  // ======================================

  readonly passwordChangeStatus =
    computed(() => {

      const account =
        this.account();

      if (!account.hasPassword) {

        return 'Not applicable';

      }

      return account.mustChangePassword

        ? 'Yes'

        : 'No';

    });


  // ======================================
  // Multi-Factor Authentication Status
  // ======================================

  readonly mfaStatus =
    computed(() =>

      this.account().twoFactorEnabled

        ? 'Enabled'

        : 'Disabled',

    );


  // ======================================
  // Authentication Lock Status
  // ======================================

  readonly lockStatus =
    computed(() =>

      this.account().isLocked

        ? 'Locked'

        : 'Unlocked',

    );

}