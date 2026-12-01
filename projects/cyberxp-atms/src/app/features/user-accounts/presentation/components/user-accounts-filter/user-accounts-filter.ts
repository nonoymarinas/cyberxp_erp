import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import {
  Subject,
  debounceTime,
} from 'rxjs';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';


// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpInputSelect,
  CxpInputSearch,
} from 'cyberxp-ui';


// ========================================
// Shared Models
// ========================================

import {
  ReferenceItem,
} from '../../../../../shared/models/reference-item.model';


// ========================================
// Domain Models
// ========================================

import {
  UserAccountStatusFilter,
} from '../../../domain/models/get-users-request.model';


// ========================================
// User Accounts Filter
// ========================================

@Component({

  selector: 'app-user-accounts-filter',

  standalone: true,

  imports: [
    CxpInputSelect,
    CxpInputSearch,
  ],

  templateUrl: './user-accounts-filter.html',

  styleUrl: './user-accounts-filter.css',

  changeDetection: ChangeDetectionStrategy.OnPush,

})
export class UserAccountsFilter {

  // ======================================
  // Dependencies
  // ======================================

  private readonly destroyRef =
    inject(DestroyRef);


  // ======================================
  // Inputs
  // ======================================

  readonly tenants =
    input.required<readonly ReferenceItem<number>[]>();

  readonly tenantId =
    input<number | null>(null);

  readonly search =
    input<string | null>(null);

  readonly status =
    input<UserAccountStatusFilter>('ALL');

  readonly isLoading =
    input<boolean>(false);

  readonly isTenantsLoading =
    input<boolean>(false);


  // ======================================
  // Outputs
  // ======================================

  readonly tenantChange =
    output<number | null>();

  readonly searchChange =
    output<string | null>();

  readonly statusChange =
    output<UserAccountStatusFilter>();

  readonly refresh =
    output<void>();

  readonly reset =
    output<void>();


  // ======================================
  // Local Search State
  // ======================================

  readonly searchText =
    signal<string>('');

  private searchVersion = 0;

  private readonly searchRequests =
    new Subject<{
      value: string;
      tenantId: number;
      version: number;
    }>();


  // ======================================
  // Tenant Options
  // ======================================

  readonly tenantOptions = computed(() =>

    this.tenants().map(tenant => ({

      value: tenant.id,

      label: tenant.name,

      disabled: tenant.disabled ?? false,

    })),

  );


  // ======================================
  // Status Options
  // ======================================

  readonly statusOptions: {

    value: UserAccountStatusFilter;

    label: string;

  }[] = [

    {
      value: 'ALL',
      label: 'All Statuses',
    },

    {
      value: 'ACTIVE',
      label: 'Active',
    },

    {
      value: 'INACTIVE',
      label: 'Inactive',
    },

    {
      value: 'LOCKED',
      label: 'Locked',
    },

  ];


  // ======================================
  // Derived State
  // ======================================

  readonly hasTenant = computed(() => {

    const tenantId = this.tenantId();

    return (

      tenantId !== null &&

      this.tenants().some(tenant =>

        tenant.id === tenantId &&
        !tenant.disabled

      )

    );

  });


  readonly isSearchInvalid = computed(() =>

    this.searchText().trim().length > 200,

  );


  readonly hasPendingSearch = computed(() =>

    (this.searchText().trim() || null) !==
    (this.search()?.trim() || null),

  );


  readonly hasFilters = computed(() =>

    this.searchText().trim().length > 0 ||

    this.status() !== 'ALL',

  );


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    // ====================================
    // Synchronize External Search State
    // ====================================

    effect(() => {

      const tenantId = this.tenantId();

      const search = this.search() ?? '';

      this.searchVersion++;

      this.searchText.set(
        tenantId === null ? '' : search,
      );

    });


    // ====================================
    // Debounced Search
    // ====================================

    this.searchRequests.pipe(

      debounceTime(350),

      takeUntilDestroyed(this.destroyRef),

    ).subscribe(request => {

      if (

        request.version !== this.searchVersion ||

        request.tenantId !== this.tenantId() ||

        !this.hasTenant()

      ) {
        return;
      }

      const search =
        request.value.trim() || null;

      if (
        search !== null &&
        search.length > 200
      ) {
        return;
      }

      if (search === this.search()) {
        return;
      }

      this.searchChange.emit(search);

    });

  }


  // ======================================
  // Tenant Selection
  // ======================================

  onTenantChange(
    value: string | number | null,
  ): void {

    if (this.isTenantsLoading()) {
      return;
    }

    if (value === null) {

      this.invalidatePendingSearch();

      this.tenantChange.emit(null);

      return;

    }

    if (
      typeof value !== 'number' ||
      !Number.isSafeInteger(value) ||
      value <= 0
    ) {
      return;
    }

    const isAvailable =
      this.tenants().some(tenant =>

        tenant.id === value &&
        !tenant.disabled

      );

    if (!isAvailable) {
      return;
    }

    if (value === this.tenantId()) {
      return;
    }

    this.invalidatePendingSearch();

    this.tenantChange.emit(value);

  }


  // ======================================
  // Search Input
  // ======================================

  onSearchChange(
    value: string,
  ): void {

    const tenantId = this.tenantId();

    if (
      tenantId === null ||
      !this.hasTenant()
    ) {
      return;
    }

    this.searchText.set(value);

    const version = ++this.searchVersion;

    if (this.isSearchInvalid()) {
      return;
    }

    this.searchRequests.next({

      value,

      tenantId,

      version,

    });

  }


  // ======================================
  // Status Selection
  // ======================================

  onStatusChange(
    value: string | number | null,
  ): void {

    if (!this.hasTenant()) {
      return;
    }

    if (

      value !== 'ALL' &&
      value !== 'ACTIVE' &&
      value !== 'INACTIVE' &&
      value !== 'LOCKED'

    ) {
      return;
    }

    if (value === this.status()) {
      return;
    }

    this.statusChange.emit(value);

  }


  // ======================================
  // Refresh
  // ======================================

  onRefresh(): void {

    if (

      !this.hasTenant() ||

      this.isLoading() ||

      this.isSearchInvalid() ||

      this.hasPendingSearch()

    ) {
      return;
    }

    this.refresh.emit();

  }


  // ======================================
  // Reset Filters
  // ======================================

  onReset(): void {

    if (!this.hasTenant()) {
      return;
    }

    this.invalidatePendingSearch();

    this.reset.emit();

  }


  // ======================================
  // Invalidate Pending Search
  // ======================================

  private invalidatePendingSearch(): void {

    this.searchVersion++;

    this.searchText.set('');

  }

}