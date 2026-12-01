import {
  Component,
  computed,
  inject,
} from '@angular/core';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpInputText,
  CxpInputSelect,
  CxpLabelField,
  CxpDisplayValue,

  CxpIconMyAccount,
} from 'cyberxp-ui';

// ========================================
// Application State
// ========================================

import {
  SubscriberRegistrationState,
} from '../../../application/state/subscriber-registration.state';

// ========================================
// Domain Models
// ========================================

import {
  SubscriberOwner,
} from '../../../domain/models/subscriber-registration.model';

// ========================================
// Types
// ========================================

type OwnerTextField =
  | 'firstName'
  | 'middleName'
  | 'lastName'
  | 'email';

// ========================================
// Component
// ========================================

@Component({
  selector: 'app-subscriber-owner',
  standalone: true,

  imports: [
    CxpInputText,
    CxpInputSelect,
    CxpLabelField,
    CxpDisplayValue,

    CxpIconMyAccount,
  ],

  templateUrl: './subscriber-owner.html',
  styleUrl: './subscriber-owner.css',
})
export class SubscriberOwnerComponent {

  readonly state =
    inject(SubscriberRegistrationState);

  // ======================================
  // Owner Selection Options
  // ======================================

  readonly ownerOptions = [

    {
      value: 'REPRESENTATIVE',
      label: 'Same as Authorized Representative',
    },

    {
      value: 'DIFFERENT_PERSON',
      label: 'Different Person',
    },

  ];

  // ======================================
  // Selected Owner Type
  // ======================================

  readonly selectedOwnerType = computed(() =>

    this.state.owner().isRepresentative
      ? 'REPRESENTATIVE'
      : 'DIFFERENT_PERSON',

  );

  // ======================================
  // Suffix Reference Options
  // ======================================

  readonly suffixOptions = computed(() => [

    {
      value: '',
      label: 'None',
    },

    ...(
      this.state.references()?.suffixes
      ?? []
    ).map(suffix => ({

      value: suffix.id,

      label: suffix.name,

    })),

  ]);

  // ======================================
  // Representative Full Name
  // ======================================

  readonly representativeName = computed(() =>

    this.formatFullName(
      this.state.representative(),
    ),

  );

  // ======================================
  // Subscription Owner Full Name
  // ======================================

  readonly ownerFullName = computed(() => {

    const owner = this.state.owner();

    if (owner.isRepresentative) {

      return this.representativeName();

    }

    return this.formatFullName(owner);

  });

  // ======================================
  // Subscription Owner Email
  // ======================================

  readonly ownerEmail = computed(() =>

    this.state.owner().email.trim(),

  );

  // ======================================
  // Email Validation
  // ======================================

  readonly emailInvalid = computed(() => {

    const email = this.ownerEmail();

    if (!email) {
      return false;
    }

    return email.length > 255

      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(email);

  });

  // ======================================
  // Update Owner Type
  // ======================================

  updateOwnerType(
    value: string | number | null,
  ): void {

    if (
      value !== 'REPRESENTATIVE'
      && value !== 'DIFFERENT_PERSON'
    ) {
      return;
    }

    this.state.updateOwner({

      isRepresentative:
        value === 'REPRESENTATIVE',

    });

  }

  // ======================================
  // Update Text Fields
  // ======================================

  update(
    field: OwnerTextField,
    value: string,
  ): void {

    const changes: Partial<SubscriberOwner> = {

      [field]: value,

    };

    this.state.updateOwner(changes);

  }

  // ======================================
  // Update Suffix
  // ======================================

  updateSuffix(
    value: string | number | null,
  ): void {

    const suffixId =
      value === null || value === ''
        ? null
        : Number(value);

    if (
      suffixId !== null
      && (
        !Number.isSafeInteger(suffixId)
        || suffixId <= 0
      )
    ) {
      return;
    }

    this.state.updateOwner({

      suffixId,

    });

  }

  // ======================================
  // Format Full Name
  // ======================================

  private formatFullName(
    person: {
      firstName: string;
      middleName?: string | null;
      lastName: string;
      suffixId?: number | null;
    },
  ): string {

    const suffix =
      this.state.references()?.suffixes.find(

        item =>
          item.id === person.suffixId,

      )?.name ?? '';

    return [

      person.firstName,

      person.middleName,

      person.lastName,

      suffix,

    ]
      .map(value => (value ?? '').trim())
      .filter(Boolean)
      .join(' ');

  }

}