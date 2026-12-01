import {
  Component,
  input,
  booleanAttribute,
  ChangeDetectionStrategy,
} from '@angular/core';

// ========================================
// Types
// ========================================

export type CxpStepSize =
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl';

export type CxpStepState =
  | 'inactive'
  | 'active'
  | 'completed';

// ========================================
// Component
// ========================================

@Component({
  selector: 'cxp-step-default',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,

  host: {
    '[attr.aria-current]':
      'state() === "active" ? "step" : null',

    '[attr.aria-label]':
      'accessibleLabel()',
  },

  // ========================================
  // Template
  // ========================================

  template: `
    <span
      class="step"
      [class]="'step--' + size() + ' step--' + state()"
    >
      <span
        class="step__icon"
        [class.step__icon--hidden]="!showIcon()"
        aria-hidden="true"
      >
        <ng-content select="[step-icon]"></ng-content>
      </span>

      @if (number() !== null && number() !== '') {
        <span class="step__number">
          {{ number() }}
        </span>
      }

      @if (label()) {
        <span class="step__label">
          {{ label() }}
        </span>
      }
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
      display: inline-flex;
      flex-shrink: 0;
      vertical-align: middle;
    }

    /* ========================================
       Base
       ======================================== */

    .step {
      display: inline-flex;
      align-items: center;
      justify-content: center;

      box-sizing: border-box;
      width: fit-content;

      background-color: var(--step-background);
      border: 1px solid var(--step-border);
      border-radius: var(--border-radius-step);

      color: var(--step-text);

      font-family: var(--font-family);
      font-weight: var(--font-weight-medium);
      line-height: var(--line-height-tight);

      white-space: nowrap;
    }

    /* ========================================
       State — Inactive
       ======================================== */

    .step--inactive {
      --step-background:
        var(--color-step-background);

      --step-border:
        var(--color-step-border);

      --step-text:
        var(--color-step-text);

      --step-icon:
        var(--color-step-icon);
    }

    /* ========================================
       State — Active
       ======================================== */

    .step--active {
      --step-background:
        var(--color-step-active-background);

      --step-border:
        var(--color-step-active-border);

      --step-text:
        var(--color-step-active-text);

      --step-icon:
        var(--color-step-active-icon);
    }

    /* ========================================
       State — Completed
       ======================================== */

    .step--completed {
      --step-background:
        var(--color-step-completed-background);

      --step-border:
        var(--color-step-completed-border);

      --step-text:
        var(--color-step-completed-text);

      --step-icon:
        var(--color-step-completed-icon);
    }

    /* ========================================
       Size — XS
       ======================================== */

    .step--xs {
      --step-icon-size: var(--text-size-04);

      font-size: var(--font-size-xs);
      gap: var(--space-01);

      padding: var(--space-03) var(--space-04);
    }

    /* ========================================
       Size — SM
       ======================================== */

    .step--sm {
      --step-icon-size: var(--text-size-05);

      font-size: var(--font-size-sm);
      gap: var(--space-02);

      padding: var(--space-03) var(--space-04);
    }

    /* ========================================
       Size — MD
       ======================================== */

    .step--md {
      --step-icon-size: var(--text-size-06);

      font-size: var(--font-size-md);
      gap: var(--space-02);

       padding: var(--space-03) var(--space-04);
    }

    /* ========================================
       Size — LG
       ======================================== */

    .step--lg {
      --step-icon-size: var(--text-size-07);

      font-size: var(--font-size-lg);
      gap: var(--space-03);

      padding:
        var(--space-03)
        var(--space-05);
    }

    /* ========================================
       Size — XL
       ======================================== */

    .step--xl {
      --step-icon-size: var(--text-size-08);

      font-size: var(--font-size-xl);
      gap: var(--space-03);

      padding:
        var(--space-04)
        var(--space-06);
    }

    /* ========================================
       Icon
       ======================================== */

    .step__icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;

      flex-shrink: 0;

      width: var(--step-icon-size);
      height: var(--step-icon-size);

      font-size: var(--step-icon-size);
      color: var(--step-icon);

      line-height: 1;
    }

    .step__icon--hidden,
    .step__icon:empty {
      display: none;
    }

    /* ========================================
       Number
       ======================================== */

    .step__number {
      display: inline-flex;
      align-items: center;
      justify-content: center;

      flex-shrink: 0;

      font-size: inherit;
      font-weight: inherit;
      color: inherit;
    }

    /* ========================================
       Label
       ======================================== */

    .step__label {
      display: inline-block;

      font-size: inherit;
      font-weight: inherit;
      color: inherit;
    }
  `,
})
export class CxpStepDefault {
  // ========================================
  // Inputs
  // ========================================

  readonly size = input<CxpStepSize>('md');

  readonly state = input<CxpStepState>('inactive');

  readonly number = input<number | string | null>(null);

  readonly label = input<string>('');

  readonly showIcon = input(false, {
    transform: booleanAttribute,
  });

  readonly accessibleLabel = input<string | null>(null);
}