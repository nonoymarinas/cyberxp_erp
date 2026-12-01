import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';

import {
  CurrencyPipe,
} from '@angular/common';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  FormControl,
  ReactiveFormsModule,
} from '@angular/forms';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  finalize,
  switchMap,
} from 'rxjs';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpButton,
  CxpDisplayValue,
  CxpInputCheckbox,

  CxpIconCompanyAccess,
  CxpIconUserAccounts,
  CxpIconSubscriptionPlans,
  CxpIconMyAccount,
  CxpIconMenuRecords,
} from 'cyberxp-ui';

// ========================================
// Application
// ========================================

import {
  SubscriberRegistrationState,
} from '../../../application/state/subscriber-registration.state';

import {
  SubscriberRegistrationService,
} from '../../../application/services/subscriber-registration.service';

// ========================================
// Domain Models
// ========================================

import {
  RegistrationPerson,
} from '../../../domain/models/subscriber-registration.model';

// ========================================
// Component
// ========================================

@Component({
  selector: 'app-subscriber-review',
  standalone: true,

  imports: [
    CurrencyPipe,
    ReactiveFormsModule,

    CxpButton,
    CxpDisplayValue,
    CxpInputCheckbox,

    CxpIconCompanyAccess,
    CxpIconUserAccounts,
    CxpIconSubscriptionPlans,
    CxpIconMyAccount,
    CxpIconMenuRecords,
  ],

  templateUrl: './subscriber-review.html',
  styleUrl: './subscriber-review.css',
})
export class SubscriberReview implements OnInit {

  readonly state =
    inject(SubscriberRegistrationState);

  private readonly service =
    inject(SubscriberRegistrationService);

  private readonly destroyRef =
    inject(DestroyRef);

  // ======================================
  // Request State
  // ======================================

  readonly isBusy = signal(false);

  readonly codeError =
    signal<string | null>(null);

  // ======================================
  // Confirmation
  // ======================================

  readonly confirmationControl =
    new FormControl(false, {
      nonNullable: true,
    });

  readonly confirmationDisabled =
    computed(() =>

      this.isBusy()

      || this.state.isSubmitting()

      || !this.state.isCodeAvailable(),

    );

  // ======================================
  // Subscriber Information
  // ======================================

  readonly subscriberTypeName = computed(() =>

    this.state.references()?.subscriberTypes.find(

      type =>
        type.code ===
        this.state.subscriber().subscriberTypeCode,

    )?.name ?? '',

  );

  // ======================================
  // Representative Information
  // ======================================

  readonly representativeName = computed(() =>

    this.formatName(
      this.state.representative(),
    ),

  );

  // ======================================
  // Owner Information
  // ======================================

  readonly ownerName = computed(() =>

    this.formatName(
      this.state.ownerPerson(),
    ),

  );

  // ======================================
  // Billing Interval
  // ======================================

  readonly billingIntervalName = computed(() =>

    this.state.subscription().billingInterval
      === 'MONTH'
      ? 'Monthly'
      : 'Annual',

  );

  // ======================================
  // Constructor
  // ======================================

  constructor() {

    // Synchronize confirmation with
    // the registration state.

    effect(() => {

      const confirmed =
        this.state.review().confirmed;

      if (
        this.confirmationControl.value
        !== confirmed
      ) {

        this.confirmationControl.setValue(
          confirmed,
          {
            emitEvent: false,
          },
        );

      }

    });

    // Disable confirmation while the
    // registration is not ready.

    effect(() => {

      if (this.confirmationDisabled()) {

        this.confirmationControl.disable({
          emitEvent: false,
        });

      } else {

        this.confirmationControl.enable({
          emitEvent: false,
        });

      }

    });

  }

  // ======================================
  // Initialization
  // ======================================

  ngOnInit(): void {

    this.state.updateReview({
      confirmed: false,
    });

    this.confirmationControl.valueChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(confirmed => {

        this.state.updateReview({

          confirmed:
            confirmed
            && !this.confirmationDisabled(),

        });

      });

    // Subscriber code is generated
    // and verified automatically.

    if (!this.state.review().subscriberCode) {

      this.suggestCode();

    } else if (!this.state.isCodeAvailable()) {

      this.checkCode();

    }

  }

  // ======================================
  // Automatic Subscriber Code Generation
  // ======================================

  private suggestCode(): void {

    if (
      this.isBusy()
      || this.state.isSubmitting()
    ) {
      return;
    }

    const subscriberName =
      this.state.subscriber()
        .subscriberName.trim();

    if (!subscriberName) {
      return;
    }

    this.isBusy.set(true);

    this.codeError.set(null);

    this.state.updateReview({

      subscriberCode: '',

      confirmed: false,

    });

    this.service
      .suggestCode(subscriberName)
      .pipe(

        switchMap(suggestion => {

          const code =
            suggestion.subscriberCode
              .trim()
              .toUpperCase();

          this.state.updateReview({

            subscriberCode: code,

            confirmed: false,

          });

          return this.service.checkCode(code);

        }),

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isBusy.set(false);

        }),

      )
      .subscribe({

        next: availability => {

          this.state.setCodeAvailability(
            availability,
          );

          if (
            !availability.isValid
            || !availability.isAvailable
          ) {

            this.codeError.set(
              'Unable to prepare the subscriber registration.',
            );

          }

        },

        error: error => {

          this.codeError.set(

            this.getErrorMessage(
              error,
              'Unable to prepare subscriber registration.',
            ),

          );

        },

      });

  }

  // ======================================
  // Automatic Subscriber Code Verification
  // ======================================

  private checkCode(): void {

    if (
      this.isBusy()
      || this.state.isSubmitting()
    ) {
      return;
    }

    const code =
      this.state.review()
        .subscriberCode
        .trim()
        .toUpperCase();

    this.state.updateReview({

      subscriberCode: '',

      confirmed: false,

    });

    this.state.updateReview({

      subscriberCode: code,

    });

    this.codeError.set(null);

    if (!/^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(code)) {

      this.suggestCode();

      return;

    }

    this.isBusy.set(true);

    this.service
      .checkCode(code)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.isBusy.set(false);

        }),

      )
      .subscribe({

        next: availability => {

          this.state.setCodeAvailability(
            availability,
          );

          if (
            !availability.isValid
            || !availability.isAvailable
          ) {

            this.codeError.set(
              'Unable to prepare the subscriber registration.',
            );

          }

        },

        error: error => {

          this.codeError.set(

            this.getErrorMessage(
              error,
              'Unable to verify subscriber registration.',
            ),

          );

        },

      });

  }

  // ======================================
  // Retry Registration Preparation
  // ======================================

  retryPreparation(): void {

    this.suggestCode();

  }

  // ======================================
  // Format Person Name
  // ======================================

  private formatName(
    person: RegistrationPerson,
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

  // ======================================
  // Error Handling
  // ======================================

  private getErrorMessage(
    error: unknown,
    fallback: string,
  ): string {

    if (error instanceof HttpErrorResponse) {

      return error.error?.message
        || fallback;

    }

    if (error instanceof Error) {

      return error.message
        || fallback;

    }

    return fallback;

  }

}