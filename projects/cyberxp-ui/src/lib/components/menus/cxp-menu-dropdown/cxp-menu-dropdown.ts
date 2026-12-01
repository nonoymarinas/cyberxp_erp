import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  afterRenderEffect,
  input,
  output,
  viewChild,
} from '@angular/core';

// ========================================
// Dropdown Component
// ========================================

@Component({

  selector: 'cxp-menu-dropdown',

  standalone: true,

  templateUrl: './cxp-menu-dropdown.html',

  styleUrl: './cxp-menu-dropdown.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class CxpMenuDropdown {

  // ======================================
  // Inputs
  // ======================================

  readonly isOpen = input(false);

  readonly ariaLabel = input('Actions');

  // ======================================
  // Outputs
  // ======================================

  readonly closeRequested = output<void>();

  // ======================================
  // Element References
  // ======================================

  private readonly trigger =
    viewChild.required<ElementRef<HTMLElement>>(
      'dropdownTrigger',
    );

  private readonly panel =
    viewChild.required<ElementRef<HTMLElement>>(
      'dropdownPanel',
    );

  // ======================================
  // Configuration
  // ======================================

  private readonly viewportMargin = 8;

  private readonly dropdownGap = 4;

  // ======================================
  // Constructor
  // ======================================

  constructor() {

    afterRenderEffect(() => {

      const isOpen = this.isOpen();

      const panel =
        this.panel().nativeElement;

      if (isOpen) {

        if (!panel.matches(':popover-open')) {

          panel.showPopover();

        }

        this.updatePosition();

      } else {

        if (panel.matches(':popover-open')) {

          panel.hidePopover();

        }

      }

    });

  }

  // ======================================
  // Update Dropdown Position
  // ======================================

  private updatePosition(): void {

    const trigger =
      this.trigger().nativeElement;

    const panel =
      this.panel().nativeElement;

    if (!panel.matches(':popover-open')) {

      return;

    }

    const triggerRect =
      trigger.getBoundingClientRect();

    const viewportWidth =
      document.documentElement.clientWidth;

    const viewportHeight =
      document.documentElement.clientHeight;

    const margin = this.viewportMargin;

    const gap = this.dropdownGap;

    // ====================================
    // Reset Previous Constraints
    // ====================================

    panel.style.maxWidth =
      `${Math.max(0, viewportWidth - margin * 2)}px`;

    panel.style.maxHeight =
      `${Math.max(0, viewportHeight - margin * 2)}px`;

    const panelRect =
      panel.getBoundingClientRect();

    // ====================================
    // Available Vertical Space
    // ====================================

    const spaceBelow = Math.max(
      0,
      viewportHeight -
        triggerRect.bottom -
        gap -
        margin,
    );

    const spaceAbove = Math.max(
      0,
      triggerRect.top -
        gap -
        margin,
    );

    const openAbove =
      panelRect.height > spaceBelow &&
      spaceAbove > spaceBelow;

    // ====================================
    // Vertical Constraint
    // ====================================

    const availableHeight =
      openAbove
        ? spaceAbove
        : spaceBelow;

    panel.style.maxHeight =
      `${availableHeight}px`;

    const finalRect =
      panel.getBoundingClientRect();

    // ====================================
    // Horizontal Position
    // ====================================

    const preferredLeft =
      triggerRect.right -
      finalRect.width;

    const maximumLeft =
      Math.max(
        margin,
        viewportWidth -
          finalRect.width -
          margin,
      );

    const left = Math.max(

      margin,

      Math.min(
        preferredLeft,
        maximumLeft,
      ),

    );

    // ====================================
    // Vertical Position
    // ====================================

    const preferredTop = openAbove

      ? triggerRect.top -
        finalRect.height -
        gap

      : triggerRect.bottom +
        gap;

    const maximumTop = Math.max(

      margin,

      viewportHeight -
        finalRect.height -
        margin,

    );

    const top = Math.max(

      margin,

      Math.min(
        preferredTop,
        maximumTop,
      ),

    );

    // ====================================
    // Apply Position
    // ====================================

    panel.style.left = `${left}px`;

    panel.style.top = `${top}px`;

  }

  // ======================================
  // Outside Click
  // ======================================

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {

    if (!this.isOpen()) {

      return;

    }

    const target = event.target;

    if (!(target instanceof Node)) {

      return;

    }

    const trigger =
      this.trigger().nativeElement;

    const panel =
      this.panel().nativeElement;

    if (
      !trigger.contains(target) &&
      !panel.contains(target)
    ) {

      this.close();

    }

  }

  // ======================================
  // Escape Key
  // ======================================

  @HostListener('document:keydown.escape')
  onEscape(): void {

    if (!this.isOpen()) {

      return;

    }

    this.close();

    this.restoreTriggerFocus();

  }

  // ======================================
  // Window Resize
  // ======================================

  @HostListener('window:resize')
  onWindowResize(): void {

    if (this.isOpen()) {

      this.close();

    }

  }

  // ======================================
  // Scroll Handling
  // ======================================

  @HostListener('document:scroll', ['$event'])
  onDocumentScroll(event: Event): void {

    if (!this.isOpen()) {

      return;

    }

    const target = event.target;

    if (
      target instanceof Node &&
      this.panel().nativeElement.contains(target)
    ) {

      return;

    }

    this.close();

  }

  // ======================================
  // Restore Trigger Focus
  // ======================================

  private restoreTriggerFocus(): void {

    const trigger =
      this.trigger().nativeElement;

    const focusableElement =
      trigger.querySelector<HTMLElement>(
        'button, [tabindex="0"], a[href]',
      );

    focusableElement?.focus();

  }

  // ======================================
  // Close Dropdown
  // ======================================

  close(): void {

    this.closeRequested.emit();

  }

}