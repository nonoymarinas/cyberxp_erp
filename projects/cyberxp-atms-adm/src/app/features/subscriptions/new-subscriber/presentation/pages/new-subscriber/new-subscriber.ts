import {
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
} from '@angular/core';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  finalize,
} from 'rxjs';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpButton,
  CxpStepDefault,
  CxpStepperDefault,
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
// Registration Components
// ========================================

import {
  SubscriberInformation,
} from '../../components/subscriber-information/subscriber-information';

import {
  SubscriberRepresentativeComponent,
} from '../../components/subscriber-representative/subscriber-representative';

import {
  SubscriberSubscriptionComponent,
} from '../../components/subscriber-subscription/subscriber-subscription';

import {
  SubscriberOwnerComponent,
} from '../../components/subscriber-owner/subscriber-owner';

import {
  SubscriberReview,
} from '../../components/subscriber-review/subscriber-review';

// ========================================
// Component
// ========================================

@Component({
  selector: 'app-new-subscriber',
  standalone: true,

  imports: [
    CxpButton,
    CxpStepDefault,
    CxpStepperDefault,

    SubscriberInformation,
    SubscriberRepresentativeComponent,
    SubscriberSubscriptionComponent,
    SubscriberOwnerComponent,
    SubscriberReview,
  ],

  providers: [
    SubscriberRegistrationState,
  ],

  templateUrl: './new-subscriber.html',
  styleUrl: './new-subscriber.css',
})
export class NewSubscriber implements OnInit {

  readonly state =
    inject(SubscriberRegistrationState);

  private readonly service =
    inject(SubscriberRegistrationService);

  private readonly destroyRef =
    inject(DestroyRef);

  // ======================================
  // Registration Steps
  // ======================================

  readonly steps = [

    {
      number: 1,
      name: 'Subscriber',
    },

    {
      number: 2,
      name: 'Representative',
    },

    {
      number: 3,
      name: 'Subscription',
    },

    {
      number: 4,
      name: 'Owner',
    },

    {
      number: 5,
      name: 'Review',
    },

  ] as const;

  // ======================================
  // Subscription Owner Full Name
  // ======================================

  readonly ownerFullName = computed(() => {

    const person =
      this.state.ownerPerson();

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

  });

  // ======================================
  // Initialization
  // ======================================

  ngOnInit(): void {

    this.loadReferences();

  }

  // ======================================
  // Load Registration References
  // ======================================

  loadReferences(): void {

    if (this.state.isLoading()) {
      return;
    }

    this.state.setLoading(true);

    this.state.setError(null);

    this.service
      .getReferences()
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.state.setLoading(false);

        }),

      )
      .subscribe({

        next: references => {

          this.state.setReferences(
            references,
          );

        },

        error: error => {

          this.state.setError(

            this.getErrorMessage(
              error,
              'Unable to load registration references.',
            ),

          );

        },

      });

  }

  // ======================================
  // Navigation
  // ======================================

  next(): void {

    this.state.next();

  }

  previous(): void {

    this.state.previous();

  }

  // ======================================
  // Submit Registration
  // ======================================

  register(): void {

    if (!this.state.canSubmit()) {
      return;
    }

    try {

      const request =
        this.state.buildRequest();

      this.state.setSubmitting(true);

      this.state.setError(null);

      this.service
        .register(request)
        .pipe(

          takeUntilDestroyed(this.destroyRef),

          finalize(() => {

            this.state.setSubmitting(false);

          }),

        )
        .subscribe({

          next: result => {

            this.state.setResult(result);

          },

          error: error => {

            this.state.updateReview({

              confirmed: false,

            });

            this.state.setError(

              this.getErrorMessage(

                error,

                'Unable to confirm registration. '
                + 'Check whether the registration '
                + 'was created before submitting again.',

              ),

            );

          },

        });

    } catch (error) {

      this.state.setSubmitting(false);

      this.state.setError(

        this.getErrorMessage(

          error,

          'Invalid registration information.',

        ),

      );

    }

  }

  // ======================================
  // Start New Registration
  // ======================================

  newRegistration(): void {

    this.state.reset();

  }

  // ======================================
  // Error Handling
  // ======================================

  private getErrorMessage(
    error: unknown,
    fallback: string,
  ): string {

    if (error instanceof HttpErrorResponse) {

      if (error.status === 401) {

        return 'Your session has expired. '
          + 'Please sign in again.';

      }

      if (error.status === 403) {

        return 'You do not have permission '
          + 'to register subscribers.';

      }

      if (error.status === 409) {

        return 'The subscriber code or registration '
          + 'conflicts with an existing record. '
          + 'Please check the registration status.';

      }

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