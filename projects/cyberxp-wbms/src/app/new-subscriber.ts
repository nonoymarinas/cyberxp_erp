import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  CxpButton, CxpDisplayValue, CxpIconDocumentRequirements, CxpIconMyAccount,
  CxpIconNewSubscriber, CxpInputCheckbox, CxpInputSelect,
  CxpInputText, CxpLabelField,
} from 'cyberxp-ui';
import { PublicSubscriptionApi, SubscriberType, SubscriptionOptions } from './public-subscription-api';
import { PublicSubscriptionChallenge } from './public-subscription-challenge';
import { WbmsFieldId } from './wbms-field-id';

import { SubscriptionRegistrationDraft } from './subscription-registration-draft';
import { subscriberNameLabel } from './subscriber-name-label';
import { billingCycle, formatPrice, isTrial, offeringCapacities, offeringReference, selectedOffering } from './subscription-offering.model';

@Component({
  selector: 'app-new-subscriber',
  imports: [
    FormsModule, CxpButton, CxpDisplayValue, CxpIconDocumentRequirements, CxpIconMyAccount,
    CxpIconNewSubscriber, CxpInputCheckbox, CxpInputSelect, CxpInputText,
    CxpLabelField, PublicSubscriptionChallenge, WbmsFieldId, RouterLink,
  ],
  templateUrl: './new-subscriber.html',
  styleUrls: ['./subscription-layout.css', './new-subscriber.css'],
})
export class NewSubscriber implements OnInit {
  private readonly api = inject(PublicSubscriptionApi);
  private readonly router = inject(Router);
  private readonly draft = inject(SubscriptionRegistrationDraft);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });
  private requestKey = '';
  private submittedPayload = '';
  readonly types = signal<SubscriberType[]>([]);
  readonly options = signal<SubscriptionOptions | null>(null);
  readonly subscriberTypeId = signal(this.draft.subscriberTypeId);
  readonly typeOptions = computed(() => this.types().map(({ id, name }) => ({ value: id, label: name })));
  readonly nameLabel = computed(() => {
    const code = this.types().find(type => type.id === this.subscriberTypeId())?.code;
    return subscriberNameLabel(code);
  });
  readonly price = computed(() => selectedOffering(this.options()?.catalog.plans ?? [], this.params().get('price'), this.params().get('offer')));
  readonly cycle = computed(() => billingCycle(this.params().get('cycle') ?? this.price()?.billingInterval ?? null));
  readonly intervalLabel = computed(() => {
    const price = this.price();
    if (!price) return '';
    return isTrial(price) ? 'For 3 months' : price.billingInterval === 'YEAR' ? 'Per year' : 'Per month';
  });
  readonly priceText = computed(() => {
    const price = this.price();
    return price ? formatPrice(price.price, price.currencyCode) : '';
  });
  readonly capacities = computed(() => {
    const price = this.price();
    return price ? offeringCapacities(price) : [];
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
  readonly values = this.draft.values;

  selectSubscriberType(id: number | null): void {
    this.draft.subscriberTypeId = id;
    this.subscriberTypeId.set(id);
  }

  ngOnInit(): void {
    if (!this.params().get('price')) {
      this.redirectToOfferings();
      return;
    }
    void this.loadOptions();
  }

  async loadOptions(): Promise<void> {
    this.loading.set(true);
    this.lookupError.set(false);
    const [types, options] = await Promise.allSettled([this.api.getTypes(), this.api.getOptions()]);
    if (types.status === 'fulfilled') this.types.set(types.value);
    if (options.status === 'fulfilled') {
      this.options.set(options.value);
      const price = this.price();
      if (price) this.draft.selectPrice(price.planPriceId);
      else this.redirectToOfferings();
    }
    this.lookupError.set(types.status === 'rejected' || options.status === 'rejected');
    this.loading.set(false);
  }

  private redirectToOfferings(): void {
    void this.router.navigate(['/subscribe'], {
      queryParams: { cycle: this.cycle(), selection: this.params().get('price') ? 'unavailable' : null },
      replaceUrl: true,
    });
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
    const price = this.price();
    if (!price) return;
    const termsVersion = this.options()?.catalog.termsVersion;
    const values = this.values;
    const application = {
      ...values, subscriberTypeId: this.subscriberTypeId(), planPriceId: price.planPriceId, termsVersion,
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
      const current = await this.api.getOptions();
      const currentPrice = selectedOffering(current.catalog.plans, String(price.planPriceId), offeringReference(price));
      if (!currentPrice) {
        this.redirectToOfferings();
        return;
      }
      if (!current.submissionEnabled || current.catalog.termsVersion !== termsVersion) {
        this.values.confirmed = false;
        this.options.set(current);
        this.feedback.set('Registration availability or terms changed. Review the current terms before continuing.');
        return;
      }
      const result = await this.api.submit(application, this.botToken(), this.requestKey);
      this.receipt.set(result.receipt);
      this.accepted.set(true);
      this.draft.clear();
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
