import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  CxpButton, CxpDisplayValue, CxpIconDocumentRequirements, CxpIconMyAccount,
  CxpIconNewSubscriber, CxpIconSubscriptionPlans, CxpInputCheckbox, CxpInputSelect,
  CxpInputText, CxpLabelField,
} from 'cyberxp-ui';
import { PublicSubscriptionApi, SubscriberType, SubscriptionOptions } from './public-subscription-api';
import { PublicSubscriptionChallenge } from './public-subscription-challenge';
import { WbmsFieldId } from './wbms-field-id';

import { subscriberNameLabel } from './subscriber-name-label';

@Component({
  selector: 'app-new-subscriber',
  imports: [
    FormsModule, CxpButton, CxpDisplayValue, CxpIconDocumentRequirements, CxpIconMyAccount,
    CxpIconNewSubscriber, CxpIconSubscriptionPlans, CxpInputCheckbox, CxpInputSelect, CxpInputText,
    CxpLabelField, PublicSubscriptionChallenge, WbmsFieldId, RouterLink,
  ],
  templateUrl: './new-subscriber.html',
  styleUrls: ['./subscription-layout.css', './new-subscriber.css'],
})
export class NewSubscriber implements OnInit {
  private readonly api = inject(PublicSubscriptionApi);
  private requestKey = '';
  private submittedPayload = '';
  readonly types = signal<SubscriberType[]>([]);
  readonly options = signal<SubscriptionOptions | null>(null);
  readonly subscriberTypeId = signal<number | null>(null);
  readonly planCode = signal<string | null>(null);
  readonly interval = signal<string | null>(null);
  readonly typeOptions = computed(() => this.types().map(({ id, name }) => ({ value: id, label: name })));
  readonly nameLabel = computed(() => {
    const code = this.types().find(type => type.id === this.subscriberTypeId())?.code;
    return subscriberNameLabel(code);
  });
  readonly planOptions = computed(() => [...new Map((this.options()?.catalog.plans ?? [])
    .map(plan => [plan.planCode, plan.planName])).entries()]
    .map(([value, label]) => ({ value, label })));
  readonly cycleOptions = computed(() => (this.options()?.catalog.plans ?? [])
    .filter(plan => plan.planCode === this.planCode())
    .map(plan => plan.billingInterval)
    .filter((cycle, index, all) => all.indexOf(cycle) === index)
    .map(value => ({ value, label: value === 'MONTH' ? 'Monthly' : value === 'YEAR' ? 'Yearly' : value })));
  readonly price = computed(() => (this.options()?.catalog.plans ?? []).find(
    plan => plan.planCode === this.planCode() && plan.billingInterval === this.interval(),
  ));
  readonly priceText = computed(() => {
    const price = this.price();
    return price ? new Intl.NumberFormat(undefined, { style: 'currency', currency: price.currencyCode }).format(price.price) : '';
  });
  readonly suffixOptions = computed(() => (this.options()?.catalog.suffixes ?? []).map(({ id, name }) => ({ value: id, label: name })));
  readonly genderOptions = computed(() => (this.options()?.catalog.genders ?? []).map(({ id, name }) => ({ value: id, label: name })));

  readonly loading = signal(false);
  readonly lookupError = signal(false);
  readonly sending = signal(false);
  readonly feedback = signal('');
  readonly accepted = signal(false);
  readonly receipt = signal<string | null>(null);
  readonly challengeVersion = signal(0);
  readonly botToken = signal('');
  readonly values = {
    subscriberName: '', subscriberEmail: '', subscriberMobileNumber: '',
    representativeFirstName: '', representativeMiddleName: '', representativeLastName: '',
    representativeSuffixId: null as number | null, representativeGenderId: null as number | null,
    representativeDesignation: '', representativeEmail: '', representativeMobileNumber: '',
    representativeUsesSubscriberContact: false,
    ownerIsRepresentative: true, ownerFirstName: '', ownerMiddleName: '', ownerLastName: '',
    ownerSuffixId: null as number | null, legalRegistrationNumber: '', taxIdentificationNumber: '', reason: '', confirmed: false,
  };

  ngOnInit(): void {
    void this.loadOptions();
  }

  async loadOptions(): Promise<void> {
    this.loading.set(true);
    this.lookupError.set(false);
    const [types, options] = await Promise.allSettled([this.api.getTypes(), this.api.getOptions()]);
    if (types.status === 'fulfilled') this.types.set(types.value);
    if (options.status === 'fulfilled') {
      this.options.set(options.value);
      const plans = options.value.catalog.plans;
      if (!this.price()) {
        const freePrices = plans.filter(plan => plan.planCode === 'subscription-cyberxp-free');
        const defaultPrice = freePrices.find(plan => plan.billingInterval === 'MONTH')
          ?? freePrices[0] ?? plans[0];
        this.planCode.set(defaultPrice?.planCode ?? null);
        this.interval.set(defaultPrice?.billingInterval ?? null);
      }
    }
    this.lookupError.set(types.status === 'rejected' || options.status === 'rejected');
    this.loading.set(false);
  }

  selectPlan(code: string | null): void {
    this.planCode.set(code);
    const cycles = this.cycleOptions();
    if (!cycles.some(cycle => cycle.value === this.interval())) {
      this.interval.set(cycles.find(cycle => cycle.value === 'MONTH')?.value ?? cycles[0]?.value ?? null);
    }
  }

  canSubmit(form: NgForm): boolean {
    return form.valid === true && this.values.confirmed && this.subscriberTypeId() !== null &&
      this.values.representativeGenderId !== null && !!this.values.representativeDesignation.trim() &&
      !!this.values.reason.trim() &&
      !!this.options()?.submissionEnabled && !!this.options()?.catalog.termsVersion &&
      !!this.price() && !!this.botToken() && !this.sending();
  }

  submissionValidationMessage(form: NgForm): string {
    if (this.sending() || this.loading() || this.canSubmit(form)) return '';
    if (!this.options()?.submissionEnabled || !this.options()?.catalog.termsVersion) {
      return 'Registration is unavailable. Check that the subscription options and terms have loaded.';
    }

    const labels: Record<string, string> = {
      subscriberTypeId: 'Subscriber Type',
      subscriberName: this.nameLabel(),
      subscriberEmail: 'Subscriber Email Address',
      representativeFirstName: 'Representative First Name',
      representativeLastName: 'Representative Last Name',
      representativeGenderId: 'Gender',
      representativeDesignation: 'Designation',
      representativeEmail: 'Representative Email Address',
      planCode: 'Subscription Plan',
      billingCycle: 'Billing Cycle',
      ownerFirstName: 'Subscription Owner First Name',
      ownerLastName: 'Subscription Owner Last Name',
      reason: 'Purpose',
      confirmed: 'Terms and Conditions confirmation',
    };
    const invalidFields = Object.entries(form.controls)
      .filter(([, control]) => control.invalid)
      .map(([name]) => labels[name] ?? name);
    if (this.subscriberTypeId() === null) invalidFields.push(labels['subscriberTypeId']);
    if (this.values.representativeGenderId === null) invalidFields.push(labels['representativeGenderId']);
    if (!this.values.representativeDesignation.trim()) invalidFields.push(labels['representativeDesignation']);
    if (!this.values.reason.trim()) invalidFields.push(labels['reason']);
    if (!this.values.confirmed) invalidFields.push(labels['confirmed']);
    if (!this.price()) invalidFields.push(labels['planCode'], labels['billingCycle']);
    const fields = [...new Set(invalidFields)];
    if (fields.length) return 'Complete or correct these fields to submit: ' + fields.join(', ') + '.';
    if (!this.botToken()) return 'Your fields are complete. Waiting for the Cloudflare verification result.';
    return 'Wait for validation to finish before submitting.';
  }

  acceptSubmissionProof(token: string): void {
    this.botToken.set(token);
    if (token && this.feedback() === 'Unable to load the security check.') {
      this.feedback.set('');
    }
  }

  async submit(form: NgForm): Promise<void> {
    if (!this.canSubmit(form)) return;
    const termsVersion = this.options()?.catalog.termsVersion;
    const values = this.values;
    const application = {
      ...values, subscriberTypeId: this.subscriberTypeId(), planPriceId: this.price()?.planPriceId, termsVersion,
      representativeEmail: values.representativeUsesSubscriberContact ? null : values.representativeEmail,
      representativeMobileNumber: values.representativeUsesSubscriberContact ? null : values.representativeMobileNumber,
    };
    const payload = JSON.stringify(application);
    if (payload !== this.submittedPayload) {
      this.requestKey = crypto.randomUUID();
      this.submittedPayload = payload;
    }
    this.sending.set(true);
    this.feedback.set('');
    try {
      const result = await this.api.submit(application, this.botToken(), this.requestKey);
      this.receipt.set(result.receipt);
      this.accepted.set(true);
      this.feedback.set('If your application is eligible, check your subscriber email for a verification link. To continue an earlier application, use the link already sent to that address. Existing subscribers should sign in for additional subscriptions.');
    } catch (error) {
      this.feedback.set(error instanceof Error ? error.message : 'Unable to submit the registration.');
    } finally {
      this.resetChallenge();
      this.sending.set(false);
    }
  }

  async resend(): Promise<void> {
    const receipt = this.receipt();
    if (!receipt || !this.botToken() || this.sending()) return;
    this.sending.set(true);
    try {
      await this.api.resend(receipt, this.botToken());
      this.feedback.set('If eligible, a new verification email will be sent.');
    } catch {
      this.feedback.set('Unable to resend the verification email. Try again later.');
    } finally {
      this.resetChallenge();
      this.sending.set(false);
    }
  }

  private resetChallenge(): void {
    this.botToken.set('');
    this.challengeVersion.update(value => value + 1);
  }
}
