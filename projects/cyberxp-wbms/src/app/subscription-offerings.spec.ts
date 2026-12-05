import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { PlanPrice, PublicSubscriptionApi, SubscriptionOptions } from './public-subscription-api';

const free: PlanPrice = {
  planPriceId: 1, planCode: 'subscription-cyberxp-free', planName: 'CyberXP Free',
  billingInterval: 'MONTH', billingIntervalCount: 3, price: 0, currencyCode: 'PHP',
  capacities: { 'subscription.employees.max': { limit: 20, unlimited: false } },
};
const standard: PlanPrice = {
  ...free, planPriceId: 3, planCode: 'subscription-cyberxp-standard',
  planName: 'CyberXP Standard', billingIntervalCount: 1, price: 1699, registrationAvailable: true, capacities: undefined,
};

describe('WBMS subscription offering routing', () => {
  const options = vi.fn<() => Promise<SubscriptionOptions>>();
  const submit = vi.fn();

  beforeEach(() => {
    options.mockReset();
    options.mockResolvedValue({
      submissionEnabled: false, botSiteKey: null,
      catalog: {
        plans: [
          free, { ...free, planPriceId: 2, billingInterval: 'YEAR', billingIntervalCount: 1 },
          standard, { ...standard, planPriceId: 4, billingInterval: 'YEAR', price: 16990 },
          { ...standard, planPriceId: 5, planCode: 'subscription-cyberxp-ultimate', planName: 'Ultimate', publicAvailable: false },
        ],
        suffixes: [], genders: [], termsVersion: 1,
      },
    });
    submit.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: PublicSubscriptionApi, useValue: {
          getOptions: options,
          getTypes: async () => [{ id: 1, name: 'Individual', code: 'INDIVIDUAL' }],
          submit,
        } },
      ],
    });
  });

  it('starts at the monthly offerings and updates all visible cards together', async () => {
    const view = await RouterTestingHarness.create('/subscribe');
    const page = view.routeNativeElement!;
    expect(page.querySelector('form')).toBeNull();
    expect(page.querySelectorAll('a.offering-card')).toHaveLength(2);
    expect(page.textContent).toContain('1,699');
    expect(page.textContent).not.toContain('Ultimate');

    const annual = page.querySelectorAll<HTMLButtonElement>('.billing-cycle button')[1];
    annual.click();
    await view.fixture.whenStable();
    view.detectChanges();
    expect(page.querySelectorAll('a.offering-card')).toHaveLength(2);
    expect(page.textContent).toContain('16,990');
    expect(page.textContent).toContain('1,415.83');
    expect(page.textContent).toContain('16.67%');
    expect(page.textContent).toContain('For 3 months');
    expect(page.querySelectorAll('a.offering-card')[1].getAttribute('href')).toContain('/subscribe/register?price=4&cycle=YEAR');
  });

  it('validates a selected price against a fresh catalog and shows only the existing form', async () => {
    const view = await RouterTestingHarness.create('/subscribe?cycle=YEAR');
    view.routeNativeElement!.querySelector<HTMLAnchorElement>('a.offering-card')!.click();
    await view.fixture.whenStable();
    view.detectChanges();
    expect(TestBed.inject(Router).url).toContain('/subscribe/register?price=1&cycle=YEAR');
    expect(view.routeNativeElement!.querySelector('form')).not.toBeNull();
    expect(view.routeNativeElement!.textContent).toContain('Selected Subscription');
    expect(view.routeNativeElement!.textContent).toContain('20');
    expect(view.routeNativeElement!.querySelector('[name="planCode"]')).toBeNull();
    expect(options).toHaveBeenCalledTimes(2);
    expect(submit).not.toHaveBeenCalled();
  });

  it('uses catalog plan names, display order and configured Free duration', async () => {
    options.mockResolvedValueOnce({
      submissionEnabled: false, botSiteKey: null,
      catalog: { plans: [
        { ...free, planCode: 'catalog-configured-trial', planName: 'Starter Trial',
          displayOrder: 5, freeTerm: true, billingIntervalCount: 6 },
        { ...standard, planCode: 'catalog-configured-plan', planName: 'Team', displayOrder: 10 },
      ], genders: [], suffixes: [], termsVersion: 1 },
    });
    const view = await RouterTestingHarness.create('/subscribe');
    const rendered = view.routeNativeElement!;
    expect([...rendered.querySelectorAll('.offering-card h2')].map(item => item.textContent))
      .toEqual(['Starter Trial', 'Team']);
    expect(rendered.textContent).toContain('For 6 months');
    expect(rendered.textContent).not.toContain('For 3 months');
  });

  it.each(['MONTH', 'YEAR'])('shows a configured paid fixed term without enabling registration (%s)', async cycle => {
    options.mockResolvedValueOnce({
      submissionEnabled: false, botSiteKey: null,
      catalog: { plans: [{
        ...standard, planCode: 'catalog-fixed-term', planName: 'Fixed Package',
        billingInterval: 'MONTH', billingIntervalCount: 6, fixedTerm: true, registrationAvailable: false,
      }], genders: [], suffixes: [], termsVersion: 1 },
    });
    const view = await RouterTestingHarness.create('/subscribe?cycle=' + cycle);
    const page = view.routeNativeElement!;
    expect(page.textContent).toContain('For 6 months');
    expect(page.textContent).toContain('Total for the selected term');
    expect(page.textContent).not.toContain('No payment required');
    expect(page.querySelector('a.offering-card')).toBeNull();
  });

  it.each(['/subscribe/register', '/subscribe/register?price=999&cycle=YEAR', '/subscribe/register?price=5'])(
    'redirects unavailable registration links to the offerings page (%s)', async path => {
      const view = await RouterTestingHarness.create(path);
      await view.fixture.whenStable();
      view.detectChanges();
      expect(TestBed.inject(Router).url).toMatch(/^\/subscribe(?:\?|$)/);
      expect(view.routeNativeElement!.querySelector('form')).toBeNull();
    },
  );
});
