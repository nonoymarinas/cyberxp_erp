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
// Component
// ========================================

@Component({
  selector: 'app-subscriber-information',
  standalone: true,

  imports: [
    CxpInputText,
    CxpInputSelect,
    CxpLabelField,
  ],

  templateUrl: './subscriber-information.html',
  styleUrl: './subscriber-information.css',
})
export class SubscriberInformation {

  readonly state =
    inject(SubscriberRegistrationState);

  // ======================================
  // Subscriber Type Options
  // ======================================

  readonly subscriberTypeOptions = computed(() =>

    (
      this.state.references()?.subscriberTypes
      ?? []
    ).map(type => ({

      value: type.code,

      label: type.name,

    })),

  );

  // ======================================
  // Subscriber Name Placeholder
  // ======================================

  readonly namePlaceholder = computed(() => {

    const type =
      this.state.subscriber().subscriberTypeCode;

    switch (type) {

      case 'INDIVIDUAL':

        return 'Enter full name';

      case 'SOLE_PROPRIETORSHIP':

        return 'Enter registered business name';

      case 'CORPORATION':

        return 'Enter corporate name';

      case 'PARTNERSHIP':

        return 'Enter partnership name';

      case 'COOPERATIVE':

        return 'Enter cooperative name';

      case 'GOVERNMENT':

        return 'Enter government agency name';

      case 'NON_PROFIT':

        return 'Enter non-profit organization name';

      case 'OTHER':

        return 'Enter organization name';

      default:

        return 'Enter subscriber name';

    }

  });

  // ======================================
  // Subscriber Type
  // ======================================

  updateType(
    value: string | number | null,
  ): void {

    this.state.updateSubscriber({

      subscriberTypeCode:
        typeof value === 'string'
          ? value
          : '',

    });

  }

  // ======================================
  // Subscriber Name
  // ======================================

  updateName(
    value: string,
  ): void {

    this.state.updateSubscriber({

      subscriberName: value,

    });

  }

}