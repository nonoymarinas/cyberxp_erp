import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { PublicSubscriptionApi, PlanPrice } from './public-subscription-api';
import { annualSavings, BillingCycle, billingCycle, formatPrice, offeringCapacities, offeringPrices } from './subscription-offering.model';

@Component({
  selector: 'app-subscription-offerings',
  imports: [RouterLink],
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
  readonly cards = computed(() => {
    const plans = this.plans();
    const monthly = offeringPrices(plans, 'MONTH');
    return offeringPrices(plans, this.cycle()).map(price => ({
      price,
      capacities: offeringCapacities(price),
      savings: annualSavings(price, monthly.find(plan => plan.planCode === price.planCode)),
    }));
  });
  readonly money = formatPrice;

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
