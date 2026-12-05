import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';

@Component({ template: '<p>Routed application page</p>' })
class RoutedPage {}

describe('App shell', () => {
  it('renders a route inside the application shell', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([{ path: 'test-page', component: RoutedPage }])],
    });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    expect(await TestBed.inject(Router).navigateByUrl('/test-page')).toBe(true);

    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Routed application page');
  });
});
