import {
  Component,
  computed,
  inject,
} from '@angular/core';

import {
  CurrencyPipe,
} from '@angular/common';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpInputSelect,
  CxpLabelField,
  CxpDisplayValue,

  CxpIconSubscriptionPlans,
  CxpIconMenuRecords,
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
  SubscriptionEntitlementReference,
} from '../../../domain/models/subscriber-registration.model';

// ========================================
// Component
// ========================================

@Component({
  selector: 'app-subscriber-subscription',
  standalone: true,

  imports: [
    CurrencyPipe,

    // Input Controls
    CxpInputSelect,

    // Labels and Display Values
    CxpLabelField,
    CxpDisplayValue,

    // Icons
    CxpIconSubscriptionPlans,
    CxpIconMenuRecords,
  ],

  templateUrl: './subscriber-subscription.html',
  styleUrl: './subscriber-subscription.css',
})
export class SubscriberSubscriptionComponent {

  readonly state =
    inject(SubscriberRegistrationState);

  // ======================================
  // Available Free Plans
  // ======================================

  readonly freePlans = computed(() =>

    (
      this.state.references()?.plans ?? []
    ).filter(plan =>

      plan.planCode ===
        'subscription-cyberxp-free'

      && plan.priceAmount === 0,

    ),

  );

  // ======================================
  // Subscription Plan Options
  // ======================================

  readonly planOptions = computed(() => {

    const plan = this.freePlans()[0];

    return plan
      ? [
          {
            value: plan.planCode,
            label: plan.planName,
          },
        ]
      : [];

  });

  // ======================================
  // Billing Interval Options
  // ======================================

  readonly billingIntervalOptions =
    computed(() => [

      {
        value: 'MONTH',

        label: 'Monthly',

        disabled: !this.freePlans().some(
          plan => plan.billingInterval === 'MONTH',
        ),
      },

      {
        value: 'YEAR',

        label: 'Annual',

        disabled: !this.freePlans().some(
          plan => plan.billingInterval === 'YEAR',
        ),
      },

    ]);

  // ======================================
  // Selected Subscription Plan
  // ======================================

  readonly selectedPlan =
    this.state.selectedPlan;

  // ======================================
  // Update Billing Interval
  // ======================================

  updateBillingInterval(
    value: string | number | null,
  ): void {

    if (
      value !== 'MONTH'
      && value !== 'YEAR'
    ) {
      return;
    }

    const plan = this.freePlans().find(

      item =>
        item.billingInterval === value,

    );

    if (!plan) {
      return;
    }

    this.state.updateSubscription({

      billingInterval: value,

      planPriceId: plan.planPriceId,

    });

  }

  // ======================================
  // Format Entitlement
  // ======================================

  formatEntitlement(
    entitlement: SubscriptionEntitlementReference,
  ): string {

    if (
      entitlement.code !==
        'subscription.storage.bytes.max'
    ) {
      return entitlement.displayValue;
    }

    const value =
      entitlement.displayValue.trim();

    if (!/^\d+$/.test(value)) {
      return value;
    }

    const bytes = Number(value);

    if (
      !Number.isFinite(bytes)
      || bytes < 0
    ) {
      return value;
    }

    const units = [
      'B',
      'KB',
      'MB',
      'GB',
      'TB',
      'PB',
    ];

    let amount = bytes;

    let unitIndex = 0;

    while (
      amount >= 1000
      && unitIndex < units.length - 1
    ) {

      amount /= 1000;

      unitIndex++;

    }

    const formatted =
      new Intl.NumberFormat(
        'en-PH',
        {
          maximumFractionDigits: 2,
        },
      ).format(amount);

    return `${formatted} ${units[unitIndex]}`;

  }

}