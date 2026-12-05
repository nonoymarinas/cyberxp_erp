import { PlanPrice } from './public-subscription-api';

export type BillingCycle = 'MONTH' | 'YEAR';

export const suiteApplications = [
  { kind: 'hrms', label: 'HRMS', code: 'HRMS' },
  { kind: 'attendance', label: 'Attendance', code: 'ATTENDANCE' },
  { kind: 'payroll', label: 'Payroll', code: 'PAYROLL' },
  { kind: 'employee', label: 'Employee App', code: 'EMPLOYEE_APP' },
] as const;

const capacityFields = [
  ['subscription.employees.max', 'Employees', 'Employee'],
  ['subscription.storage.bytes.max', 'File Storage', 'File Storage'],
  ['subscription.companies.max', 'Companies', 'Company'],
  ['subscription.tenants.max', 'Tenants', 'Tenant'],
] as const;

export function billingCycle(value: string | null): BillingCycle {
  return value === 'YEAR' ? 'YEAR' : 'MONTH';
}

export function isFixedTerm(price: PlanPrice): boolean {
  return price.fixedTerm ?? price.freeTerm ?? (price.price === 0 && (price.billingIntervalCount ?? 1) > 1);
}

export function isTrial(price: PlanPrice): boolean {
  return price.price === 0 && isFixedTerm(price);
}

export function intervalLabel(price: PlanPrice): string {
  const unit = { DAY: 'day', MONTH: 'month', YEAR: 'year' }[price.billingInterval];
  if (!unit) return '';
  const count = price.billingIntervalCount ?? 1;
  if (isFixedTerm(price) || count !== 1) return 'For ' + count + ' ' + unit + (count === 1 ? '' : 's');
  return 'Per ' + unit;
}

export function offeringPrices(plans: PlanPrice[], cycle: BillingCycle): PlanPrice[] {
  const publicPrices = plans.filter(price => price.publicAvailable !== false);
  return [...new Set(publicPrices.map(price => price.planCode))].flatMap(code => {
    const candidates = publicPrices.filter(price => price.planCode === code);
    const fixedTerms = candidates.filter(isFixedTerm);
    const free = candidates.every(price => price.price === 0);
    const prices = fixedTerms.length ? fixedTerms : candidates.filter(price =>
      price.billingInterval === (free ? 'MONTH' : cycle) && (price.billingIntervalCount ?? 1) === 1);
    return prices.length === 1 ? prices : [];
  }).sort((left, right) => (left.displayOrder ?? Number.MAX_SAFE_INTEGER)
    - (right.displayOrder ?? Number.MAX_SAFE_INTEGER));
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
