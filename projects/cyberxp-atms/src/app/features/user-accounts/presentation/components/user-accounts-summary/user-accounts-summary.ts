import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

import {
  DecimalPipe,
} from '@angular/common';


// ========================================
// Domain Models
// ========================================

import {
  UserAccountsSummary as UserAccountsSummaryModel,
} from '../../../domain/models/user-accounts-summary.model';


// ========================================
// User Accounts Summary Component
// ========================================

@Component({

  selector: 'app-user-accounts-summary',

  standalone: true,

  imports: [
    DecimalPipe,
  ],

  templateUrl: './user-accounts-summary.html',

  styleUrl: './user-accounts-summary.css',

  changeDetection: ChangeDetectionStrategy.OnPush,

})
export class UserAccountsSummary {

  // ======================================
  // Inputs
  // ======================================

  readonly summary =
    input.required<UserAccountsSummaryModel | null>();

  readonly isLoading =
    input<boolean>(false);

}