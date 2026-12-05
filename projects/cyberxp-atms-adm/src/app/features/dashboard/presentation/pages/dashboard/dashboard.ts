import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CxpButton } from 'cyberxp-ui';
import { catchError, map, of } from 'rxjs';
import { SubscriberListService } from '../../../../subscriptions/subscribers/application/Services/subscriber-list.service';
import { SubscriberSummaryService } from '../../../../subscriptions/subscriber-summary/application/services/subscriber-summary.service';

function validCount(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid dashboard count.');
  return value;
}

@Component({
  selector: 'app-dashboard',
  imports: [CxpButton, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly subscriberSummary = inject(SubscriberSummaryService);
  private readonly subscriberList = inject(SubscriberListService);

  protected readonly registrations = toSignal(this.subscriberSummary.getSummary({
    status: 'ALL', pageNumber: 1, pageSize: 5,
  }).pipe(
    map(({ summary, items }) => ({
      total: validCount(summary.total),
      pending: validCount(summary.pending),
      approved: validCount(summary.approved),
      activeSubscriptions: summary.activeSubscriptions == null ? null : validCount(summary.activeSubscriptions),
      items,
    })),
    catchError(() => of(null)),
  ));

  private readonly subscriberTotal = toSignal(this.subscriberList.getSubscribers({
    search: '', status: 'ALL', pageNumber: 1, pageSize: 1,
  }).pipe(
    map(({ summary }) => validCount(summary.total)),
    catchError(() => of(null)),
  ));

  protected readonly metrics = computed(() => {
    const registrations = this.registrations();
    return [
      { label: 'Subscriber registrations', value: registrations == null ? registrations : registrations.total },
      { label: 'Pending registrations', value: registrations == null ? registrations : registrations.pending },
      { label: 'Approved registrations', value: registrations == null ? registrations : registrations.approved },
      { label: 'Registered subscribers', value: this.subscriberTotal() },
      { label: 'Active subscriptions', value: registrations == null ? registrations : registrations.activeSubscriptions },
    ];
  });
}
