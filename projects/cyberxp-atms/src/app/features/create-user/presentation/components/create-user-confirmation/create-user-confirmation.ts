import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import {
  DatePipe,
} from '@angular/common';


// ========================================
// Domain Models
// ========================================

import {
  CreateUserResult,
} from '../../../domain/models/create-user-result.model';


// ========================================
// Create User Confirmation
// ========================================

@Component({

  selector: 'app-create-user-confirmation',

  standalone: true,

  imports: [

    DatePipe,

  ],

  templateUrl: './create-user-confirmation.html',

  styleUrl: './create-user-confirmation.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class CreateUserConfirmation {

  // ======================================
  // Inputs
  // ======================================

  readonly result =
    input.required<CreateUserResult | null>();

  readonly tenantName =
    input<string | null>(null);

  readonly message =
    input<string | null>(null);

  readonly canViewUserAccounts =
    input<boolean>(false);


  // ======================================
  // Outputs
  // ======================================

  readonly createAnother =
    output<void>();

  readonly returnRequested =
    output<void>();


  // ======================================
  // Create Another User
  // ======================================

  onCreateAnother(): void {

    this.createAnother.emit();

  }


  // ======================================
  // Return
  // ======================================

  onReturn(): void {

    this.returnRequested.emit();

  }

}