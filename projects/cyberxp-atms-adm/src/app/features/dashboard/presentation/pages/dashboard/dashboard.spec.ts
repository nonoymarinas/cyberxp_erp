import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { SubscriberListService } from '../../../../subscriptions/subscribers/application/Services/subscriber-list.service';
import { SubscriberSummaryService } from '../../../../subscriptions/subscriber-summary/application/services/subscriber-summary.service';
import { Dashboard } from './dashboard';

describe('Live administrator dashboard', () => {
  function render(summary: import("rxjs").Observable<{ summary: { total: number; pending: number; approved: number; activeSubscriptions?: number | null }; items: { registrationGuid: string; registrationReferenceCode: string; subscriberName: string; statusCode: string }[] }> = of({
    summary: { total: 0, pending: 0, approved: 0, activeSubscriptions: 0 },
    items: [] as { registrationGuid: string; registrationReferenceCode: string; subscriberName: string; statusCode: string }[],
  }), subscribers = of({ summary: { total: 0 } })) {
    TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: SubscriberSummaryService, useValue: { getSummary: () => summary } },
        { provide: SubscriberListService, useValue: { getSubscribers: () => subscribers } },
      ],
    });
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    return {
      values: Array.from(page.querySelectorAll('.metric strong'), element => element.textContent?.trim()),
      recent: page.querySelector('.panel')?.textContent,
    };
  }

  it('renders authoritative zeroes and an empty recent list', () => {
    const view = render();
    expect(view.values).toEqual(['0', '0', '0', '0', '0']);
    expect(view.recent).toContain('No registrations.');
  });

  it('keeps registration counts distinct from subscriber totals and renders API records', () => {
    const view = render(of({
      summary: { total: 5, pending: 1, approved: 3, activeSubscriptions: 4 },
      items: [{ registrationGuid: 'mock-id', registrationReferenceCode: 'REG-001',
        subscriberName: 'Synthetic customer', statusCode: 'PENDING' }],
    }), of({ summary: { total: 2 } }));
    expect(view.values).toEqual(['5', '1', '3', '2', '4']);
    expect(view.recent).toContain('REG-001 · Synthetic customer · PENDING');
  });

  it('shows unavailable registration figures on failure while retaining the live subscriber result', () => {
    const view = render(throwError(() => new Error('Unavailable')), of({ summary: { total: 2 } }));
    expect(view.values).toEqual(['Unavailable', 'Unavailable', 'Unavailable', '2', 'Unavailable']);
    expect(view.recent).toContain('Recent registrations unavailable.');
  });

  it('shows unavailable subscribers if that endpoint fails', () => {
    expect(render(undefined, throwError(() => new Error('Unavailable'))).values)
      .toEqual(['0', '0', '0', 'Unavailable', '0']);
  });
});
