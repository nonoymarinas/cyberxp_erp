import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpButton,
  CxpMenuDropdown,
  CxpIconEllipsis,
} from 'cyberxp-ui';

// ========================================
// Domain Models
// ========================================

import {
  RegistrationAction,
} from '../../../domain/models/registration-action.model';

import {
  SubscriberRegistrationItem,
} from '../../../domain/models/subscriber-summary-result.model';

// ========================================
// Domain Policy
// ========================================

import {
  getRegistrationActions,
} from '../../../domain/policies/registration-action.policy';

// ========================================
// Registration Action Menu
// ========================================

@Component({

  selector: 'app-registration-action-menu',

  standalone: true,

  imports: [

    CxpButton,
    CxpMenuDropdown,
    CxpIconEllipsis,

  ],

  templateUrl: './registration-action-menu.html',

  styleUrl: './registration-action-menu.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class RegistrationActionMenu {

  // ======================================
  // Inputs
  // ======================================

  readonly registration =
    input.required<SubscriberRegistrationItem>();

  readonly isOpen =
    input(false);

  readonly canRead =
    input(false);

  readonly canEdit =
    input(false);

  readonly canCancel =
    input(false);

  // ======================================
  // Outputs
  // ======================================

  readonly toggleRequested =
    output<void>();

  readonly closeRequested =
    output<void>();

  readonly actionSelected =
    output<RegistrationAction>();

  // ======================================
  // Available Actions
  // ======================================

  readonly actions = computed(() =>

    getRegistrationActions(

      this.registration().statusCode,

      {
        canRead: this.canRead(),
        canEdit: this.canEdit(),
        canCancel: this.canCancel(),
      },

    ),

  );

  // ======================================
  // Toggle Menu
  // ======================================

  toggleMenu(): void {

    this.toggleRequested.emit();

  }

  // ======================================
  // Close Menu
  // ======================================

  closeMenu(): void {

    this.closeRequested.emit();

  }

  // ======================================
  // Select Action
  // ======================================

  selectAction(
    action: RegistrationAction,
  ): void {

    const selectedAction =
      this.actions().find(
        item => item.action === action,
      );

    if (
      !selectedAction ||
      selectedAction.disabled
    ) {

      return;

    }

    this.closeMenu();

    this.actionSelected.emit(action);

  }

}