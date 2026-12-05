import { PlanPrice } from './public-subscription-api';

export type BillingCycle = 'MONTH' | 'YEAR';

const publicPlanCodes = [
  'subscription-cyberxp-free',
  'subscription-cyberxp-standard',
  'subscription-cyberxp-professional',
];

const capacityFields = [
  ['subscription.employees.max', 'Employees'],
  ['subscription.storage.bytes.max', 'File storage'],
  ['subscription.tenants.max', 'Tenants'],
  ['subscription.companies.max', 'Companies'],
  ['subscription.apps.max', 'Application capacity'],
] as const;

export function billingCycle(value: string | null): BillingCycle {
  return value === 'YEAR' ? 'YEAR' : 'MONTH';
}

export function offeringPrices(plans: PlanPrice[], cycle: BillingCycle): PlanPrice[] {
  return publicPlanCodes.flatMap(code => {
    const prices = plans.filter(price => price.planCode === code && price.billingInterval === cycle);
    return prices.length === 1 ? prices : [];
  });
}

export function selectedOffering(plans: PlanPrice[], priceId: string | null): PlanPrice | undefined {
  if (!priceId || !/^[1-9]\d*$/.test(priceId)) return undefined;
  const id = Number(priceId);
  if (!Number.isSafeInteger(id)) return undefined;
  return [...offeringPrices(plans, 'MONTH'), ...offeringPrices(plans, 'YEAR')]
    .find(price => price.planPriceId === id);
}

export function annualSavings(annual: PlanPrice, monthly?: PlanPrice): number | null {
  if (!monthly || annual.billingInterval !== 'YEAR' || monthly.billingInterval !== 'MONTH'
    || monthly.planCode !== annual.planCode || monthly.currencyCode !== annual.currencyCode) return null;
  return monthly.price * 12 - annual.price;
}

export function formatPrice(value: number, currency: string): string {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency }).format(value);
}

export function offeringCapacities(price: PlanPrice): { label: string; value: string }[] {
  return capacityFields.flatMap(([key, label]) => {
    const capacity = price.capacities?.[key];
    if (!capacity) return [];
    if (capacity.unlimited) return [{ label, value: 'Unlimited' }];
    if (capacity.limit == null) return [];
    const value = key === 'subscription.storage.bytes.max'
      ? new Intl.NumberFormat('en-PH', { maximumFractionDigits: 3 }).format(capacity.limit / 1_000_000_000) + ' GB'
      : new Intl.NumberFormat('en-PH').format(capacity.limit);
    return [{ label, value }];
  });
}
