import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CxpButton, CxpIconSuiteApplication } from 'cyberxp-ui';
import { PublicSubscriptionApi, PlanPrice } from './public-subscription-api';
import {
  annualSavings, BillingCycle, billingCycle, canRegister, formatPrice, intervalLabel, isFixedTerm, isTrial,
  offeringCapacities, offeringPrices, offeringReference, suiteApplications,
} from './subscription-offering.model';

@Component({
  selector: 'app-subscription-offerings',
  imports: [RouterLink, NgTemplateOutlet, CxpButton, CxpIconSuiteApplication],
  templateUrl: './subscription-offerings.html',
  styleUrl: './subscription-offerings.css',
})
export class SubscriptionOfferings {
  private readonly api = inject(PublicSubscriptionApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.queryParamMap, { requireSync: true });
  private readonly plans = signal<PlanPrice[]>([]);
  readonly cycle = computed(() => billingCycle(this.params().get('cycle')));
  readonly expiredSelection = computed(() => this.params().get('selection') === 'unavailable');
  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly applications = computed(() => {
    const offers = this.cards();
    return (offers[0]?.applications ?? []).filter(application =>
      offers.every(offer => offer.applications.some(included => included.code === application.code)));
  });
  readonly commonSavings = computed(() => {
    const monthly = offeringPrices(this.plans(), 'MONTH').filter(price => price.price > 0);
    if (!monthly.length) return null;
    const annual = offeringPrices(this.plans(), 'YEAR');
    const rates = monthly.map(price => {
      const annualPrice = annual.find(item => item.planCode === price.planCode);
      return annualPrice ? annualSavings(annualPrice, price) : null;
    });
    const first = rates[0];
    return first !== null && rates.every(rate => rate !== null && this.percent(rate) === this.percent(first))
      ? first : null;
  });
  readonly cards = computed(() => {
    const monthly = offeringPrices(this.plans(), 'MONTH');
    return offeringPrices(this.plans(), this.cycle()).map(price => ({
      price,
      trial: isTrial(price),
      fixedTerm: isFixedTerm(price),
      available: canRegister(price),
      capacities: offeringCapacities(price),
      applications: (price.includedApplications ?? []).map(code =>
        suiteApplications.find(item => item.code === code) ?? { code, label: code.replaceAll('_', ' '), kind: null }),
      includesSuite: price.includedApplications?.length === suiteApplications.length
        && suiteApplications.every(app => price.includedApplications?.includes(app.code)),
      savings: annualSavings(price, monthly.find(plan => plan.planCode === price.planCode)),
    }));
  });

  readonly money = formatPrice;
  readonly term = intervalLabel;
  readonly reference = offeringReference;
  readonly percent = (value: number) => new Intl.NumberFormat('en-PH', {
    style: 'percent', maximumFractionDigits: 2,
  }).format(value);

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.failed.set(false);
    try {
      this.plans.set((await this.api.getOptions()).catalog.plans);
    } catch {
      this.failed.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  selectCycle(cycle: BillingCycle): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { cycle }, replaceUrl: true });
  }
}
