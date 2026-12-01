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
  SubscriberRepresentative,
} from '../../../domain/models/subscriber-registration.model';

// ========================================
// Types
// ========================================

type RepresentativeTextField =
  | 'firstName'
  | 'middleName'
  | 'lastName'
  | 'designation';

// ========================================
// Component
// ========================================

@Component({
  selector: 'app-subscriber-representative',
  standalone: true,

  imports: [
    CxpInputText,
    CxpInputSelect,
    CxpLabelField,
  ],

  templateUrl: './subscriber-representative.html',
  styleUrl: './subscriber-representative.css',
})
export class SubscriberRepresentativeComponent {

  readonly state =
    inject(SubscriberRegistrationState);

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
  // Update Text Fields
  // ======================================

  update(
    field: RepresentativeTextField,
    value: string,
  ): void {

    const changes:
      Partial<SubscriberRepresentative> = {

        [field]: value,

      };

    this.state.updateRepresentative(
      changes,
    );

  }

  // ======================================
  // Update Suffix
  // ======================================

  updateSuffix(
    value: string | number | null,
  ): void {

    const suffixId =
      typeof value === 'number'
        ? value
        : null;

    this.state.updateRepresentative({

      suffixId,

    });

  }

}