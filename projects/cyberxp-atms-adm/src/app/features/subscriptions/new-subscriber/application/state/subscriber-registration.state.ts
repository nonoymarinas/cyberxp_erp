import { Injectable, computed, signal } from '@angular/core';

import {
  SubscriberRegistrationStep,
  SubscriberRegistrationDraft,
  SubscriberRegistrationReferences,
  SubscriberRegistrationRequest,
  SubscriberRegistrationResult,
  SubscriberInformation,
  SubscriberRepresentative,
  SubscriberSubscription,
  SubscriberOwner,
  SubscriberRegistrationReview,
  SubscriberCodeAvailability,
} from '../../domain/models/subscriber-registration.model';

// ========================================
// Initial Draft
// ========================================

function createInitialDraft(): SubscriberRegistrationDraft {
  return {
    subscriber: {
      subscriberTypeCode: '',
      subscriberName: '',
      subscriberEmail: '',
    },

    representative: {
      firstName: '',
      middleName: '',
      lastName: '',
      suffixId: null,
      designation: '',
    },

    subscription: {
      planPriceId: null,
      billingInterval: 'MONTH',
    },

    owner: {
      isRepresentative: true,
      firstName: '',
      middleName: '',
      lastName: '',
      suffixId: null,
      email: '',
    },

    review: {
      subscriberCode: '',
      reason: '',
      confirmed: false,
    },
  };
}

// ========================================
// Subscriber Registration State
// ========================================

@Injectable()
export class SubscriberRegistrationState {
  private readonly _step = signal<SubscriberRegistrationStep>(1);

  private readonly _draft = signal(createInitialDraft());

  private readonly _references = signal<SubscriberRegistrationReferences | null>(null);

  private readonly _codeAvailability = signal<SubscriberCodeAvailability | null>(null);

  private readonly _result = signal<SubscriberRegistrationResult | null>(null);

  private readonly _isLoading = signal(false);

  private readonly _isSubmitting = signal(false);

  private readonly _error = signal<string | null>(null);

  // ======================================
  // Public State
  // ======================================

  readonly step = this._step.asReadonly();

  readonly draft = this._draft.asReadonly();

  readonly references = this._references.asReadonly();

  readonly codeAvailability = this._codeAvailability.asReadonly();

  readonly result = this._result.asReadonly();

  readonly isLoading = this._isLoading.asReadonly();

  readonly isSubmitting = this._isSubmitting.asReadonly();

  readonly error = this._error.asReadonly();

  // ======================================
  // Computed State
  // ======================================

  readonly subscriber = computed(() => this.draft().subscriber);

  readonly representative = computed(() => this.draft().representative);

  readonly subscription = computed(() => this.draft().subscription);

  readonly owner = computed(() => this.draft().owner);

  readonly review = computed(() => this.draft().review);

  readonly selectedPlan = computed(
    () =>
      this.references()?.plans.find(
        (plan) => plan.planPriceId === this.subscription().planPriceId,
      ) ?? null,
  );

  readonly ownerPerson = computed(() =>
    this.owner().isRepresentative ? this.representative() : this.owner(),
  );

  readonly isCompleted = computed(() => this.result() !== null);

  readonly isCodeAvailable = computed(() => {
    const availability = this.codeAvailability();

    return (
      availability?.isValid === true &&
      availability.isAvailable === true &&
      availability.subscriberCode === this.review().subscriberCode
    );
  });

  // ======================================
  // Step Validation
  // ======================================

  readonly subscriberValid = computed(() => {
    const value = this.subscriber();

    return (
      this.references()?.subscriberTypes.some((type) => type.code === value.subscriberTypeCode) ===
        true && this.validRequired(value.subscriberName, 200)
        && this.validRequired(value.subscriberEmail, 255)
        && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.subscriberEmail.trim())
    );
  });

  readonly representativeValid = computed(() => {
    const value = this.representative();

    return (
      this.validRequired(value.firstName, 100) &&
      this.validRequired(value.lastName, 100) &&
      value.middleName.trim().length <= 100 &&
      value.designation.trim().length <= 150 &&
      this.validSuffix(value.suffixId)
    );
  });

  readonly subscriptionValid = computed(() => {
    const plan = this.selectedPlan();

    return (
      plan !== null &&
      plan.planCode === 'subscription-cyberxp-free' &&
      plan.priceAmount === 0 &&
      plan.billingInterval === this.subscription().billingInterval
    );
  });

  readonly ownerValid = computed(() => {
    const owner = this.owner();

    const person = this.ownerPerson();

    return (
      this.validRequired(person.firstName, 100) &&
      this.validRequired(person.lastName, 100) &&
      person.middleName.trim().length <= 100 &&
      this.validSuffix(person.suffixId) &&
      owner.email.trim().length <= 255 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.email.trim())
    );
  });

  readonly reviewValid = computed(() => this.isCodeAvailable() && this.review().confirmed);

  readonly canSubmit = computed(
    () =>
      this.step() === 5 &&
      this.subscriberValid() &&
      this.representativeValid() &&
      this.subscriptionValid() &&
      this.ownerValid() &&
      this.reviewValid() &&
      !this.isSubmitting() &&
      !this.isCompleted(),
  );

  readonly canNext = computed(() => {
    if (this.isLoading() || this.isSubmitting() || this.isCompleted()) {
      return false;
    }

    switch (this.step()) {
      case 1:
        return this.subscriberValid();

      case 2:
        return this.representativeValid();

      case 3:
        return this.subscriptionValid();

      case 4:
        return this.ownerValid();

      default:
        return false;
    }
  });

  // ======================================
  // Update Subscriber
  // ======================================

  updateSubscriber(value: Partial<SubscriberInformation>): void {
    this._draft.update((draft) => ({
      ...draft,

      subscriber: {
        ...draft.subscriber,
        ...value,
      },

      review: {
        ...draft.review,
        subscriberCode: '',
        confirmed: false,
      },
    }));

    this._codeAvailability.set(null);

    this._error.set(null);
  }

  // ======================================
  // Update Representative
  // ======================================

  updateRepresentative(value: Partial<SubscriberRepresentative>): void {
    this._draft.update((draft) => ({
      ...draft,

      representative: {
        ...draft.representative,
        ...value,
      },

      review: {
        ...draft.review,
        confirmed: false,
      },
    }));

    this._error.set(null);
  }

  // ======================================
  // Update Subscription
  // ======================================

  updateSubscription(value: Partial<SubscriberSubscription>): void {
    this._draft.update((draft) => ({
      ...draft,

      subscription: {
        ...draft.subscription,
        ...value,
      },

      review: {
        ...draft.review,
        confirmed: false,
      },
    }));

    this._error.set(null);
  }

  // ======================================
  // Update Owner
  // ======================================

  updateOwner(value: Partial<SubscriberOwner>): void {
    this._draft.update((draft) => ({
      ...draft,

      owner: {
        ...draft.owner,
        ...value,
      },

      review: {
        ...draft.review,
        confirmed: false,
      },
    }));

    this._error.set(null);
  }

  // ======================================
  // Update Review
  // ======================================

  updateReview(value: Partial<SubscriberRegistrationReview>): void {
    if (
      value.subscriberCode !== undefined &&
      value.subscriberCode !== this.review().subscriberCode
    ) {
      this._codeAvailability.set(null);
    }

    this._draft.update((draft) => ({
      ...draft,

      review: {
        ...draft.review,
        ...value,
      },
    }));

    this._error.set(null);
  }

  // ======================================
  // Reference Data
  // ======================================

  setReferences(references: SubscriberRegistrationReferences): void {
    this._references.set(references);

    const defaultPlan = references.plans.find(
      (plan) =>
        plan.planCode === 'subscription-cyberxp-free' &&
        plan.priceAmount === 0 &&
        plan.billingInterval === 'MONTH',
    );

    this.updateSubscription({
      planPriceId: defaultPlan?.planPriceId ?? null,

      billingInterval: 'MONTH',
    });
  }

  // ======================================
  // Code Availability
  // ======================================

  setCodeAvailability(availability: SubscriberCodeAvailability): void {
    if (availability.subscriberCode !== this.review().subscriberCode) {
      return;
    }

    this._codeAvailability.set(availability);
  }

  // ======================================
  // Navigation
  // ======================================

  next(): void {
    if (!this.canNext()) {
      return;
    }

    this._step.update((step) => (step + 1) as SubscriberRegistrationStep);

    this._error.set(null);
  }

  previous(): void {
    if (this.step() <= 1 || this.isSubmitting() || this.isCompleted()) {
      return;
    }

    this._step.update((step) => (step - 1) as SubscriberRegistrationStep);

    this._error.set(null);
  }

  // ======================================
  // Build Registration Request
  // ======================================

  buildRequest(): SubscriberRegistrationRequest {
    if (!this.canSubmit()) {
      throw new Error('Registration information is incomplete.');
    }

    const draft = this.draft();

    const owner = draft.owner;

    const planPriceId = draft.subscription.planPriceId;

    if (planPriceId === null) {
      throw new Error('Subscription plan is required.');
    }

    return {
      subscriberTypeCode: draft.subscriber.subscriberTypeCode,

      subscriberName: draft.subscriber.subscriberName.trim(),
      subscriberEmail: draft.subscriber.subscriberEmail.trim(),

      subscriberCode: draft.review.subscriberCode.trim().toUpperCase(),

      representativeFirstName: draft.representative.firstName.trim(),

      representativeMiddleName: this.normalize(draft.representative.middleName),

      representativeLastName: draft.representative.lastName.trim(),

      representativeSuffixId: draft.representative.suffixId,

      representativeDesignation: this.normalize(draft.representative.designation),

      planPriceId,

      ownerIsRepresentative: owner.isRepresentative,

      ownerFirstName: owner.isRepresentative ? null : owner.firstName.trim(),

      ownerMiddleName: owner.isRepresentative ? null : this.normalize(owner.middleName),

      ownerLastName: owner.isRepresentative ? null : owner.lastName.trim(),

      ownerSuffixId: owner.isRepresentative ? null : owner.suffixId,

      ownerEmail: owner.email.trim().toLowerCase(),

      reason: draft.review.reason.trim(),

      confirmed: draft.review.confirmed,
    };
  }

  // ======================================
  // Request State
  // ======================================

  setLoading(value: boolean): void {
    this._isLoading.set(value);
  }

  setSubmitting(value: boolean): void {
    this._isSubmitting.set(value);
  }

  setError(value: string | null): void {
    this._error.set(value);
  }

  setResult(result: SubscriberRegistrationResult): void {
    this._result.set(result);

    this._isSubmitting.set(false);
  }

  // ======================================
  // Reset
  // ======================================

  reset(): void {
    if (this.isSubmitting()) {
      return;
    }

    this._draft.set(createInitialDraft());

    this._step.set(1);

    this._result.set(null);

    this._error.set(null);

    this._codeAvailability.set(null);

    const references = this.references();

    if (references) {
      this.setReferences(references);
    }
  }

  // ======================================
  // Helpers
  // ======================================

  private normalize(value: string): string | null {
    return value.trim() || null;
  }

  private validRequired(value: string, maximumLength: number): boolean {
    const normalized = value.trim();

    return normalized.length > 0 && normalized.length <= maximumLength;
  }

  private validSuffix(suffixId: number | null): boolean {
    return (
      suffixId === null ||
      this.references()?.suffixes.some((suffix) => suffix.id === suffixId) === true
    );
  }
}
