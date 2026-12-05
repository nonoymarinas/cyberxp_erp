import { TestBed } from '@angular/core/testing';
import { CanActivateFn, provideRouter, Route, Router, UrlTree } from '@angular/router';
import { AuthenticationState, PlatformAccessFacade } from 'cyberxp-iam';
import { routes } from './app.routes';

function subscriberSummaryRoute(items: Route[]): Route | undefined {
  for (const item of items) {
    if (item.path === 'subscriptions/subscriber-summary') return item;
    const child = subscriberSummaryRoute(item.children ?? []);
    if (child) return child;
  }
  return undefined;
}

describe('Subscriber Summary access', () => {
  it.each([
    [false, true, false],
    [true, false, false],
    [true, true, true],
  ])('checks authentication %s and subscriber permission %s', async (authenticated, permitted, allowed) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthenticationState, useValue: {
          isAuthenticated: () => authenticated,
          hasValidSession: () => authenticated,
        } },
        { provide: PlatformAccessFacade, useValue: {
          ensureReady: async () => true,
          hasPermission: (permission: string) => permitted && permission === 'admin.platform.subscribers.read',
        } },
      ],
    });
    const route = subscriberSummaryRoute(routes)!;
    const guard = route.canActivate![0] as CanActivateFn;
    if (typeof guard !== 'function') throw new Error('Subscriber Summary must have a permission guard');
    const result = await TestBed.runInInjectionContext(() => guard(
      {} as Parameters<typeof guard>[0],
      {} as Parameters<typeof guard>[1],
    ));
    expect(allowed ? result : TestBed.inject(Router).serializeUrl(result as UrlTree))
      .toBe(allowed ? true : '/access-denied');
  });
});
