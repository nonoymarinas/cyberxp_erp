import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import {
  AuthenticationState, IAM_CONFIG, PlatformAccessFacade, authenticationGuard, platformApiOrigin,
} from 'cyberxp-iam';
import { MainLayout } from './main-layout';

const logoutUrl = `${platformApiOrigin}/api/v1/iam/browser/logout`;

describe('ADM sign out', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [MainLayout],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: IAM_CONFIG, useValue: {
          apiBaseUrl: platformApiOrigin, loginUrl: '/', launchpadUrl: '/app/dashboard',
          csrfHeaderName: 'X-CyberXP-CSRF', csrfHeaderValue: '1',
        } },
        { provide: PlatformAccessFacade, useValue: {
          roles: () => [], permissions: () => [], isLoading: () => false,
          hasPlatformAccess: () => true, hasPermission: () => false,
        } },
      ],
    });
    const state = TestBed.inject(AuthenticationState);
    const future = new Date(Date.now() + 60_000).toISOString();
    state.setAuthenticated(
      { userGuid: 'administrator', displayName: 'Test Administrator', email: 'admin@example.test', isEmailVerified: true },
      {
        sessionGuid: 'session', clientInstanceId: 'client',
        authenticatedAt: future, lastActivityAt: future, expiresAt: future, inactivityExpiresAt: future,
        inactivityTimeoutMinutes: 30, activityUpdateIntervalMinutes: 1,
      },
    );
    const fixture = TestBed.createComponent(MainLayout);
    fixture.detectChanges();
    return { fixture, state, http: TestBed.inject(HttpTestingController) };
  }

  function clickLogout(root: HTMLElement) {
    root.querySelector<HTMLElement>('[role="button"][aria-label="Logout"]')!.click();
  }

  it('posts to the Gateway once and rejects protected navigation after success', async () => {
    const { fixture, state, http } = setup();
    fixture.componentInstance.sidebarOpen = true;
    const root: HTMLElement = fixture.nativeElement;
    clickLogout(root.querySelector('.sidebar__footer')!);
    fixture.componentInstance.logout();
    const request = http.expectOne(logoutUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.headers.get('X-CyberXP-CSRF')).toBe('1');
    expect(state.isAuthenticated()).toBe(true);
    request.flush({ success: true });
    expect(state.isAuthenticated()).toBe(false);
    expect(fixture.componentInstance.sidebarOpen).toBe(false);

    const result = await TestBed.runInInjectionContext(() => authenticationGuard(
      {} as Parameters<typeof authenticationGuard>[0], {} as Parameters<typeof authenticationGuard>[1],
    ));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/');
    http.verify();
  });

  it('uses the same action in the account menu and clears an expired session', () => {
    const { fixture, state, http } = setup();
    const root: HTMLElement = fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('button[aria-label="My Account"]')!.click();
    fixture.detectChanges();
    clickLogout(root.querySelector('header-user-icon')!);
    http.expectOne(logoutUrl).flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(state.isAuthenticated()).toBe(false);
    http.verify();
  });

  it('keeps authentication and reports a denied logout', () => {
    const { fixture, state, http } = setup();
    const root: HTMLElement = fixture.nativeElement;
    clickLogout(root.querySelector('.sidebar__footer')!);
    http.expectOne(logoutUrl).flush(null, { status: 403, statusText: 'Forbidden' });
    fixture.detectChanges();
    expect(state.isAuthenticated()).toBe(true);
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('The logout request was denied.');
    http.verify();
  });

  it('gives the display theme control a native accessible name', () => {
    const { fixture } = setup();
    const root: HTMLElement = fixture.nativeElement;
    const theme = root.querySelector('header cxp-input-select input[role="combobox"]');
    expect(theme?.getAttribute('aria-label')).toBe('Display theme');
  });

  it('retains the shared icon and label in every supported ADM theme', () => {
    const { fixture } = setup();
    const root: HTMLElement = fixture.nativeElement;
    try {
      for (const { value } of fixture.componentInstance.themes) {
        fixture.componentInstance.changeTheme(value);
        fixture.detectChanges();
        const menu = root.querySelector('.sidebar__footer cxp-logout-menu-item')!;
        expect(menu.querySelector('cxp-icon-logout-nav')).not.toBeNull();
        expect(menu.querySelector('[role="button"]')?.textContent).toContain('Logout');
        expect(document.body.classList.contains(value)).toBe(true);
      }
    } finally {
      document.body.classList.remove(...fixture.componentInstance.themes.map(theme => theme.value));
    }
  });
});
