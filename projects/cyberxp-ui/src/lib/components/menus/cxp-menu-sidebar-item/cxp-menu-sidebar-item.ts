import {
  ChangeDetectionStrategy,
  Component,
  Input,
  booleanAttribute,
  inject,
  signal,
  output,
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive,
} from '@angular/router';

// ========================================
// Sidebar Menu Item
// ========================================

@Component({
  selector: 'cxp-menu-sidebar-item',

  standalone: true,

  imports: [
    RouterLink,
    RouterLinkActive,
  ],

  templateUrl: './cxp-menu-sidebar-item.html',

  styleUrl: './cxp-menu-sidebar-item.css',

  changeDetection: ChangeDetectionStrategy.OnPush,

  host: {
    '[class.cxp-menu-sidebar-item--nested]': 'isNested',
    '[class.cxp-menu-sidebar-item--group]': 'group',
  },
})
export class CxpMenuSidebarItem {

  // ========================================
  // Navigation Inputs
  // ========================================

  @Input()
  route = '';

  @Input({ transform: booleanAttribute })
  exact = false;

  @Input({ transform: booleanAttribute })
  disabled = false;

  @Input()
  ariaLabel?: string;

  // ========================================
  // Group Inputs
  // ========================================

  @Input({ transform: booleanAttribute })
  group = false;

  @Input({ transform: booleanAttribute })
  set expanded(value: boolean) {

    this.isExpanded.set(value);
  }

  // ========================================
  // Action Outputs
  // ========================================

  readonly clicked = output<void>();

  // ========================================
  // Parent Menu
  // ========================================

  private readonly parentMenu = inject(
    CxpMenuSidebarItem,
    {
      optional: true,
      skipSelf: true,
    },
  );

  readonly isNested =
    this.parentMenu !== null;

  // ========================================
  // State
  // ========================================

  readonly isExpanded =
    signal(false);

  // ========================================
  // Menu Mode
  // ========================================

  get isNavigation(): boolean {

    return (
      !this.group &&
      this.route.trim().length > 0
    );
  }

  get isAction(): boolean {

    return (
      !this.group &&
      !this.isNavigation
    );
  }

  // ========================================
  // Toggle Group
  // ========================================

  toggleGroup(): void {

    if (
      !this.group ||
      this.disabled
    ) {
      return;
    }

    this.isExpanded.update(
      value => !value
    );
  }

  // ========================================
  // Handle Click
  // ========================================

  handleClick(event: MouseEvent): void {

    // ====================================
    // Disabled Menu Item
    // ====================================

    if (this.disabled) {

      event.preventDefault();

      event.stopPropagation();

      return;
    }

    // ====================================
    // Expandable Group
    // ====================================

    if (this.group) {

      event.preventDefault();

      this.toggleGroup();

      return;
    }

    // ====================================
    // Action Menu Item
    // ====================================

    if (this.isAction) {

      event.preventDefault();

      event.stopPropagation();

      this.clicked.emit();

      return;
    }

    // ====================================
    // Navigation Menu Item
    // ====================================

    // RouterLink handles navigation.
  }

  // ========================================
  // Keyboard Interaction
  // ========================================

  handleKeydown(event: KeyboardEvent): void {

    if (this.disabled) {

      return;
    }

    // Navigation items use native
    // anchor keyboard behavior.

    if (this.isNavigation) {

      return;
    }

    if (
      event.key !== 'Enter' &&
      event.key !== ' '
    ) {

      return;
    }

    event.preventDefault();

    event.stopPropagation();

    if (event.repeat) {

      return;
    }

    // ====================================
    // Expandable Group
    // ====================================

    if (this.group) {

      this.toggleGroup();

      return;
    }

    // ====================================
    // Action Menu Item
    // ====================================

    if (this.isAction) {

      this.clicked.emit();
    }
  }
}