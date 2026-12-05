import { PlanPrice } from './public-subscription-api';

export type BillingCycle = 'MONTH' | 'YEAR';

export const suiteApplications = [
  { kind: 'hrms', label: 'HRMS', code: 'HRMS' },
  { kind: 'attendance', label: 'Attendance', code: 'ATTENDANCE' },
  { kind: 'payroll', label: 'Payroll', code: 'PAYROLL' },
  { kind: 'employee', label: 'Employee App', code: 'EMPLOYEE_APP' },
] as const;

const publicPlanCodes = [
  'subscription-cyberxp-free',
  'subscription-cyberxp-standard',
  'subscription-cyberxp-professional',
];

const capacityFields = [
  ['subscription.employees.max', 'Employees', 'Employee'],
  ['subscription.storage.bytes.max', 'File Storage', 'File Storage'],
  ['subscription.companies.max', 'Companies', 'Company'],
  ['subscription.tenants.max', 'Tenants', 'Tenant'],
] as const;

export function billingCycle(value: string | null): BillingCycle {
  return value === 'YEAR' ? 'YEAR' : 'MONTH';
}

export function isTrial(price: PlanPrice): boolean {
  return price.price === 0 && price.billingInterval === 'MONTH' && price.billingIntervalCount === 3;
}

export function offeringPrices(plans: PlanPrice[], cycle: BillingCycle): PlanPrice[] {
  return publicPlanCodes.flatMap((code, index) => {
    const candidates = plans.filter(price => price.planCode === code && price.publicAvailable !== false);
    const trials = index === 0 ? candidates.filter(isTrial) : [];
    const prices = trials.length ? trials : candidates.filter(price =>
      price.billingInterval === (index === 0 ? 'MONTH' : cycle) && (price.billingIntervalCount ?? 1) === 1);
    return prices.length === 1 ? prices : [];
  });
}

export function canRegister(price: PlanPrice): boolean {
  return price.registrationAvailable ?? (price.price === 0);
}

export function offeringReference(price: PlanPrice): string {
  return [price.planVersion ?? '', price.currencyCode, price.price, price.billingInterval,
    price.billingIntervalCount ?? 1].join(':');
}

export function selectedOffering(plans: PlanPrice[], priceId: string | null, reference: string | null): PlanPrice | undefined {
  if (!priceId || !/^[1-9]\d*$/.test(priceId)) return undefined;
  const id = Number(priceId);
  if (!Number.isSafeInteger(id)) return undefined;
  return [...offeringPrices(plans, 'MONTH'), ...offeringPrices(plans, 'YEAR')]
    .find(price => price.planPriceId === id && canRegister(price) &&
      (!reference || reference === offeringReference(price)));
}

export function annualSavings(annual: PlanPrice, monthly?: PlanPrice): number | null {
  if (!monthly || annual.billingInterval !== 'YEAR' || monthly.billingInterval !== 'MONTH' ||
    monthly.planCode !== annual.planCode || monthly.currencyCode !== annual.currencyCode || monthly.price <= 0) return null;
  const yearlyAtMonthlyRate = monthly.price * 12;
  return annual.price < yearlyAtMonthlyRate ? (yearlyAtMonthlyRate - annual.price) / yearlyAtMonthlyRate : null;
}

export function formatPrice(value: number, currency: string, fixedDecimals = false): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency', currency, minimumFractionDigits: fixedDecimals || !Number.isInteger(value) ? 2 : 0,
  }).format(value);
}

export function offeringCapacities(price: PlanPrice): { label: string; value: string }[] {
  return capacityFields.flatMap(([key, plural, singular]) => {
    const capacity = price.capacities?.[key];
    if (!capacity) return [];
    if (capacity.unlimited) return [{ label: plural, value: 'Unlimited' }];
    if (capacity.limit == null) return [];
    const storage = key === 'subscription.storage.bytes.max';
    const amount = new Intl.NumberFormat('en-PH', { maximumFractionDigits: 3 })
      .format(storage ? capacity.limit / 1_000_000_000 : capacity.limit);
    return [{ label: capacity.limit === 1 ? singular : plural, value: storage ? amount + ' GB' : amount }];
  });
}
