import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core';

// ========================================
// Types
// ========================================

export type CxpDisplayValueSize =
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl';

// ========================================
// Component
// ========================================

@Component({
  selector: 'cxp-display-value',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,

  // ========================================
  // Template
  // ========================================

  template: `
    <span
      class="display-value"
      [class]="'display-value--' + size()"
      [class.display-value--empty]="isEmpty()"
    >
      {{ displayValue() }}
    </span>
  `,

  // ========================================
  // Styles
  // ========================================

  styles: `
    /* ========================================
       Host
       ======================================== */

    :host {
      display: inline-block;

      min-width: 0;
      max-width: 100%;

      vertical-align: middle;
    }

    /* ========================================
       Base
       ======================================== */

    .display-value {
      display: inline;

      font-family: inherit;
      font-weight: var(--font-weight-light);

      color: var(--color-text-primary);

      white-space: pre-wrap;
      overflow-wrap: anywhere;

      user-select: text;
    }

    /* ========================================
       Empty Value
       ======================================== */

    .display-value--empty {
      color: var(--color-text-secondary);
    }

    /* ========================================
       Size — XS
       ======================================== */

    .display-value--xs {
      font-size: var(--font-size-xs);
    }

    /* ========================================
       Size — SM
       ======================================== */

    .display-value--sm {
      font-size: var(--font-size-sm);
    }

    /* ========================================
       Size — MD
       ======================================== */

    .display-value--md {
      font-size: var(--font-size-md);
    }

    /* ========================================
       Size — LG
       ======================================== */

    .display-value--lg {
      font-size: var(--font-size-lg);
    }

    /* ========================================
       Size — XL
       ======================================== */

    .display-value--xl {
      font-size: var(--font-size-xl);
    }
  `,
})
export class CxpDisplayValue {
  // ========================================
  // Inputs
  // ========================================

  readonly value =
    input<string | number | null | undefined>(null);

  readonly size =
    input<CxpDisplayValueSize>('md');

  readonly emptyText =
    input<string>('—');

  // ========================================
  // Computed State
  // ========================================

  protected readonly isEmpty = computed(() => {
    const value = this.value();

    return (
      value === null ||
      value === undefined ||
      (
        typeof value === 'string' &&
        value.trim().length === 0
      )
    );
  });

  protected readonly displayValue = computed(() => {
    if (this.isEmpty()) {
      return this.emptyText();
    }

    return String(this.value());
  });
}