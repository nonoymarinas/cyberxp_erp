import {
  Component,
  ChangeDetectionStrategy,
  forwardRef,
  input,
  signal,
  booleanAttribute,
} from '@angular/core';

import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';

// ========================================
// Types
// ========================================

export type CxpCheckboxSize =
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl';

// ========================================
// Component
// ========================================

@Component({
  selector: 'cxp-input-checkbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,

  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CxpInputCheckbox),
      multi: true,
    },
  ],

  // ========================================
  // Template
  // ========================================

  template: `
    <label
      class="checkbox"
      [class]="'checkbox--' + size()"
      [class.checkbox--disabled]="isDisabled()"
    >
      <input
        class="checkbox__input"
        type="checkbox"
        [attr.id]="inputId()"
        [attr.name]="name()"
        [attr.aria-label]="accessibleLabel()"
        [checked]="checked()"
        [disabled]="isDisabled()"
        [required]="required()"
        (change)="handleChange($event)"
        (blur)="handleBlur()"
      />

      @if (label()) {
        <span class="checkbox__label">
          {{ label() }}
        </span>
      }
    </label>
  `,

  // ========================================
  // Styles
  // ========================================

  styles: `
    /* ========================================
       Host
       ======================================== */

    :host {
      display: inline-flex;
      vertical-align: middle;
    }

    /* ========================================
       Base
       ======================================== */

    .checkbox {
      display: inline-flex;
      align-items: center;

      box-sizing: border-box;

      gap: var(--space-03);

      font-family: inherit;
      font-weight: var(--font-weight-light);

      color: var(--color-input-text);

      cursor: pointer;
    }

    /* ========================================
       Input
       ======================================== */

    .checkbox__input {
      appearance: none;
      -webkit-appearance: none;

      display: inline-grid;
      place-content: center;

      box-sizing: border-box;
      flex-shrink: 0;

      width: var(--checkbox-size);
      height: var(--checkbox-size);

      margin: 0;
      padding: 0;

      background-color:
        var(--color-input-background);

      border:
        1px solid var(--color-input-border);

      border-radius:
        var(--border-radius-input);

      color:
        var(--color-input-icon);

      cursor: inherit;
    }

    /* ========================================
       Checkmark
       ======================================== */

    .checkbox__input::before {
      content: '';

      display: block;

      box-sizing: border-box;

      width: calc(var(--checkbox-size) * 0.28);
      height: calc(var(--checkbox-size) * 0.50);

      border-right: 2px solid currentColor;
      border-bottom: 2px solid currentColor;

      transform: rotate(45deg);

      visibility: hidden;
    }

    /* ========================================
       Checked
       ======================================== */

    .checkbox__input:checked {
      background-color:
        var(--color-accent-background);

      border-color:
        var(--color-accent-border);

      color:
        var(--color-accent-icon);
    }

    .checkbox__input:checked::before {
      visibility: visible;
    }

    /* ========================================
       Hover
       ======================================== */

    .checkbox__input:not(:disabled):hover {
      border-color:
        var(--color-input-hover-border);
    }

    /* ========================================
       Focus
       ======================================== */

    .checkbox__input:focus-visible {
      outline:
        2px solid var(--color-control-focus-ring);

      outline-offset:
        var(--space-01);

      border-color:
        var(--color-input-focus-border);
    }

    /* ========================================
       Disabled
       ======================================== */

    .checkbox--disabled {
      color:
        var(--color-input-disabled-text);

      cursor: not-allowed;
    }

    .checkbox__input:disabled {
      background-color:
        var(--color-control-disabled-background);

      border-color:
        var(--color-control-disabled-border);

      color:
        var(--color-input-disabled-icon);

      cursor: not-allowed;
    }

    /* ========================================
       Label
       ======================================== */

    .checkbox__label {
      font-size: inherit;
      font-weight: inherit;
      color: inherit;
    }

    /* ========================================
       Size — XS
       ======================================== */

    .checkbox--xs {
      --checkbox-size: var(--text-size-04);

      font-size: var(--font-size-xs);
      gap: var(--space-02);
    }

    /* ========================================
       Size — SM
       ======================================== */

    .checkbox--sm {
      --checkbox-size: var(--text-size-05);

      font-size: var(--font-size-sm);
      gap: var(--space-02);
    }

    /* ========================================
       Size — MD
       ======================================== */

    .checkbox--md {
      --checkbox-size: var(--text-size-06);

      font-size: var(--font-size-md);
      gap: var(--space-03);
    }

    /* ========================================
       Size — LG
       ======================================== */

    .checkbox--lg {
      --checkbox-size: var(--text-size-08);

      font-size: var(--font-size-lg);
      gap: var(--space-03);
    }

    /* ========================================
       Size — XL
       ======================================== */

    .checkbox--xl {
      --checkbox-size: var(--text-size-10);

      font-size: var(--font-size-xl);
      gap: var(--space-04);
    }

    /* ========================================
       Forced Colors Accessibility
       ======================================== */

    @media (forced-colors: active) {
      .checkbox__input {
        appearance: auto;
        -webkit-appearance: auto;
      }

      .checkbox__input::before {
        display: none;
      }
    }
  `,
})
export class CxpInputCheckbox
  implements ControlValueAccessor {

  // ========================================
  // Inputs
  // ========================================

  readonly size =
    input<CxpCheckboxSize>('md');

  readonly label =
    input<string>('');

  readonly inputId =
    input<string | null>(null);

  readonly name =
    input<string | null>(null);

  readonly accessibleLabel =
    input<string | null>(null);

  readonly required = input(false, {
    transform: booleanAttribute,
  });

  // ========================================
  // Internal State
  // ========================================

  protected readonly checked =
    signal<boolean>(false);

  protected readonly isDisabled =
    signal<boolean>(false);

  // ========================================
  // ControlValueAccessor Callbacks
  // ========================================

  private onChange:
    (value: boolean) => void = () => {};

  private onTouched:
    () => void = () => {};

  // ========================================
  // ControlValueAccessor
  // ========================================

  writeValue(value: boolean | null): void {
    this.checked.set(value === true);
  }

  registerOnChange(
    fn: (value: boolean) => void,
  ): void {
    this.onChange = fn;
  }

  registerOnTouched(
    fn: () => void,
  ): void {
    this.onTouched = fn;
  }

  setDisabledState(
    isDisabled: boolean,
  ): void {
    this.isDisabled.set(isDisabled);
  }

  // ========================================
  // Events
  // ========================================

  protected handleChange(event: Event): void {
    if (this.isDisabled()) {
      return;
    }

    const target =
      event.target as HTMLInputElement;

    const value = target.checked;

    this.checked.set(value);

    this.onChange(value);
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}