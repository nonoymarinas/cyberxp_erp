import {
  Component,
  OnInit,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  DatePipe,
} from '@angular/common';

import {
  RouterLink,
} from '@angular/router';

import {
  Subject,
  Subscription,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs';

// ========================================
// CyberXP IAM
// ========================================

import {
  PlatformAccessFacade,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpButton,
} from 'cyberxp-ui';

// ========================================
// Subscriber State
// ========================================

import {
  SubscriberListState,
} from '../../../application/State/subscriber-list.state';

// ========================================
// Subscribers Component
// ========================================

@Component({

  selector: 'app-subscribers',

  standalone: true,

  imports: [

    RouterLink,

    DatePipe,

    CxpButton,

  ],

  providers: [

    SubscriberListState,

  ],

  templateUrl: './subscribers.html',

  styleUrl: './subscribers.css',

})
export class Subscribers
  implements OnInit, OnDestroy {

  // ======================================
  // Services
  // ======================================

  readonly state =
    inject(SubscriberListState);

  private readonly platformAccess =
    inject(PlatformAccessFacade);

  // ======================================
  // Search State
  // ======================================

  readonly searchText =
    signal('');

  private readonly searchChanges =
    new Subject<string>();

  private searchSubscription:
    Subscription | null = null;

  // ======================================
  // Permissions
  // ======================================

  readonly canRead = computed(() =>

    this.platformAccess.hasPermission(

      IAM_ADMIN_PERMISSIONS
        .platform
        .subscribers
        .read,

    ),

  );

  readonly canCreate = computed(() =>

    this.platformAccess.hasPermission(

      IAM_ADMIN_PERMISSIONS
        .platform
        .subscribers
        .create,

    ),

  );

  // ======================================
  // Status Options
  // ======================================

  readonly statusOptions = [

    {
      label: 'All Statuses',
      value: '',
    },

    {
      label: 'Active',
      value: 'ACTIVE',
    },

    {
      label: 'Pending',
      value: 'PENDING',
    },

    {
      label: 'Suspended',
      value: 'SUSPENDED',
    },

  ] as const;

  // ======================================
  // Page Size Options
  // ======================================

  readonly pageSizeOptions = [

    10,

    20,

    50,

    100,

  ] as const;

  // ======================================
  // Initialization
  // ======================================

  ngOnInit(): void {

    if (!this.canRead()) {
      return;
    }

    this.searchSubscription =
      this.searchChanges
        .pipe(

          debounceTime(350),

          distinctUntilChanged(),

        )
        .subscribe(value => {

          if (!this.canRead()) {
            return;
          }

          this.state.setSearch(value);

        });

    this.state.load();

  }

  // ======================================
  // Search
  // ======================================

  onSearchChange(
    value: string,
  ): void {

    this.searchText.set(value);

    this.searchChanges.next(value);

  }

  // ======================================
  // Status Filter
  // ======================================

  onStatusChange(
    value: string,
  ): void {

    if (!this.canRead()) {
      return;
    }

    this.state.setStatus(value);

  }

  // ======================================
  // Page Size
  // ======================================

  onPageSizeChange(
    value: string,
  ): void {

    if (!this.canRead()) {
      return;
    }

    this.state.setPageSize(
      Number(value),
    );

  }

  // ======================================
  // Previous Page
  // ======================================

  previousPage(): void {

    if (!this.canRead()) {
      return;
    }

    this.state.previousPage();

  }

  // ======================================
  // Next Page
  // ======================================

  nextPage(): void {

    if (!this.canRead()) {
      return;
    }

    this.state.nextPage();

  }

  // ======================================
  // Refresh
  // ======================================

  refresh(): void {

    if (!this.canRead()) {
      return;
    }

    this.state.refresh();

  }

  // ======================================
  // Reset Filters
  // ======================================

  resetFilters(): void {

    if (!this.canRead()) {
      return;
    }

    this.searchText.set('');

    this.searchChanges.next('');

    this.state.resetFilters();

  }

  // ======================================
  // Destroy
  // ======================================

  ngOnDestroy(): void {

    this.searchSubscription?.unsubscribe();

    this.searchChanges.complete();

  }

}