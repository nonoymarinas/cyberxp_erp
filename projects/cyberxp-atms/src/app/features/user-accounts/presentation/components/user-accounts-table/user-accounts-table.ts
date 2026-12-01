import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import {
  DatePipe,
  DecimalPipe,
} from '@angular/common';


// ========================================
// Domain Models
// ========================================

import {
  UserAccount,
} from '../../../domain/models/user-account.model';


// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpInputSelect,
} from 'cyberxp-ui';


// ========================================
// User Accounts Table
// ========================================

@Component({

  selector: 'app-user-accounts-table',

  standalone: true,

  imports: [
    DatePipe,
    DecimalPipe,
    CxpInputSelect,
  ],

  templateUrl: './user-accounts-table.html',

  styleUrl: './user-accounts-table.css',

  changeDetection: ChangeDetectionStrategy.OnPush,

})
export class UserAccountsTable {

  // ======================================
  // Inputs
  // ======================================

  readonly items =
    input.required<readonly UserAccount[]>();

  readonly pageNumber =
    input<number>(1);

  readonly pageSize =
    input<number>(25);

  readonly totalRecords =
    input<number>(0);

  readonly totalPages =
    input<number>(0);

  readonly hasTenant =
    input<boolean>(false);

  readonly isLoading =
    input<boolean>(false);

  readonly isLoaded =
    input<boolean>(false);

  readonly error =
    input<string | null>(null);

  readonly canManageUsers =
    input<boolean>(false);


  // ======================================
  // Outputs
  // ======================================

  readonly pageChange =
    output<number>();

  readonly pageSizeChange =
    output<number>();

  readonly viewUser =
    output<string>();

  readonly manageUser =
    output<UserAccount>();

  readonly retry =
    output<void>();


  // ======================================
  // Page Size Options
  // ======================================

  readonly pageSizeOptions = [

    {
      value: 10,
      label: '10',
    },

    {
      value: 25,
      label: '25',
    },

    {
      value: 50,
      label: '50',
    },

    {
      value: 100,
      label: '100',
    },

  ];


  // ======================================
  // Derived Pagination State
  // ======================================

  readonly firstRecord = computed(() => {

    if (
      !this.isLoaded() ||
      this.items().length === 0
    ) {
      return 0;
    }

    return (

      (this.pageNumber() - 1) *
      this.pageSize() + 1

    );

  });


  readonly lastRecord = computed(() => {

    if (this.firstRecord() === 0) {
      return 0;
    }

    return Math.min(

      this.firstRecord() +
      this.items().length - 1,

      this.totalRecords(),

    );

  });


  readonly canNavigate = computed(() =>

    this.hasTenant() &&
    this.isLoaded() &&
    !this.isLoading() &&
    !this.error(),

  );


  readonly hasPreviousPage = computed(() =>

    this.canNavigate() &&
    this.pageNumber() > 1,

  );


  readonly hasNextPage = computed(() =>

    this.canNavigate() &&
    this.pageNumber() < this.totalPages(),

  );


  // ======================================
  // Previous Page
  // ======================================

  onPreviousPage(): void {

    if (!this.hasPreviousPage()) {
      return;
    }

    this.pageChange.emit(
      this.pageNumber() - 1,
    );

  }


  // ======================================
  // Next Page
  // ======================================

  onNextPage(): void {

    if (!this.hasNextPage()) {
      return;
    }

    this.pageChange.emit(
      this.pageNumber() + 1,
    );

  }


  // ======================================
  // First Page
  // ======================================

  onFirstPage(): void {

    if (!this.hasPreviousPage()) {
      return;
    }

    this.pageChange.emit(1);

  }


  // ======================================
  // Last Page
  // ======================================

  onLastPage(): void {

    if (!this.hasNextPage()) {
      return;
    }

    this.pageChange.emit(
      this.totalPages(),
    );

  }


  // ======================================
  // Page Size Selection
  // ======================================

  onPageSizeChange(
    value: string | number | null,
  ): void {

    if (!this.canNavigate()) {
      return;
    }

    if (typeof value !== 'number') {
      return;
    }

    const isValid =
      this.pageSizeOptions.some(
        option => option.value === value,
      );

    if (
      !isValid ||
      value === this.pageSize()
    ) {
      return;
    }

    this.pageSizeChange.emit(value);

  }


  // ======================================
  // View User Details
  // ======================================

  onViewUser(
    user: UserAccount,
  ): void {

    if (!this.canNavigate()) {
      return;
    }

    const userGuid =
      user.userGuid?.trim().toLowerCase();

    if (
      !userGuid ||

      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
        .test(userGuid) ||

      userGuid ===
        '00000000-0000-0000-0000-000000000000'
    ) {
      return;
    }

    const exists =
      this.items().some(
        item =>
          item.userGuid.toLowerCase() ===
            userGuid,
      );

    if (!exists) {
      return;
    }

    this.viewUser.emit(userGuid);

  }


  // ======================================
  // Manage User
  // ======================================

  onManageUser(
    user: UserAccount,
  ): void {

    if (
      !this.canManageUsers() ||
      !this.canNavigate()
    ) {
      return;
    }

    this.manageUser.emit(user);

  }


  // ======================================
  // Retry
  // ======================================

  onRetry(): void {

    if (
      !this.hasTenant() ||
      this.isLoading()
    ) {
      return;
    }

    this.retry.emit();

  }

}