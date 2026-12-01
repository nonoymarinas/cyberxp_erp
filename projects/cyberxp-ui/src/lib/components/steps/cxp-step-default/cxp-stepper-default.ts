import {
  Component,
  input,
  booleanAttribute,
  ChangeDetectionStrategy,
} from '@angular/core';

import {
  CxpStepSize,
} from './cxp-step-default';

// ========================================
// Types
// ========================================

export type CxpStepperOrientation =
  | 'horizontal'
  | 'vertical';

// ========================================
// Component
// ========================================

@Component({
  selector: 'cxp-stepper-default',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,

  // ========================================
  // Host
  // ========================================

  host: {
    'role': 'group',

    '[attr.aria-label]':
      'accessibleLabel()',

    '[class.stepper--horizontal]':
      'orientation() === "horizontal"',

    '[class.stepper--vertical]':
      'orientation() === "vertical"',

    '[class.stepper--xs]':
      'size() === "xs"',

    '[class.stepper--sm]':
      'size() === "sm"',

    '[class.stepper--md]':
      'size() === "md"',

    '[class.stepper--lg]':
      'size() === "lg"',

    '[class.stepper--xl]':
      'size() === "xl"',

    '[class.stepper--connectors]':
      'showConnectors()',

    '[class.stepper--wrap]':
      'wrap() && !showConnectors()',
  },

  // ========================================
  // Template
  // ========================================

  template: `
    <ng-content select="cxp-step-default"></ng-content>
  `,

  // ========================================
  // Styles
  // ========================================

  styles: `
    /* ========================================
       Host
       ======================================== */

    :host {
      display: flex;

      box-sizing: border-box;

      width: fit-content;
      max-width: 100%;
      min-width: 0;

      border-radius: var(--border-radius-stepper);

      font-family: inherit;
      font-weight: var(--font-weight-light);

      gap: var(--stepper-gap);
    }

    /* ========================================
       Orientation — Horizontal
       ======================================== */

    :host(.stepper--horizontal) {
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
    }

    /* ========================================
       Orientation — Vertical
       ======================================== */

    :host(.stepper--vertical) {
      flex-direction: column;
      align-items: flex-start;
      justify-content: flex-start;
    }

    /* ========================================
       Wrapping
       ======================================== */

    :host(.stepper--horizontal.stepper--wrap) {
      flex-wrap: wrap;
    }

    :host(.stepper--horizontal:not(.stepper--wrap)) {
      flex-wrap: nowrap;
      overflow-x: auto;
    }

    /* ========================================
       Size — XS
       ======================================== */

    :host(.stepper--xs) {
      --stepper-gap: var(--space-02);
      --stepper-connector-size: var(--space-03);
    }

    /* ========================================
       Size — SM
       ======================================== */

    :host(.stepper--sm) {
      --stepper-gap: var(--space-02);
      --stepper-connector-size: var(--space-04);
    }

    /* ========================================
       Size — MD
       ======================================== */

    :host(.stepper--md) {
      --stepper-gap: var(--space-02);
      --stepper-connector-size: var(--space-05);
    }

    /* ========================================
       Size — LG
       ======================================== */

    :host(.stepper--lg) {
      --stepper-gap: var(--space-02);
      --stepper-connector-size: var(--space-06);
    }

    /* ========================================
       Size — XL
       ======================================== */

    :host(.stepper--xl) {
      --stepper-gap: var(--space-02);
      --stepper-connector-size: var(--space-07);
    }

    /* ========================================
       Connectors
       ======================================== */

    :host(.stepper--connectors) {
      gap: 0;
    }

    :host(.stepper--connectors) {
      --cxp-step-connector-color:
        var(--color-step-border);
    }

    :host(.stepper--horizontal.stepper--connectors) {
      --cxp-step-connector-width:
        var(--stepper-connector-size);

      --cxp-step-connector-height: 1px;
      --cxp-step-connector-direction: row;
    }

    :host(.stepper--vertical.stepper--connectors) {
      --cxp-step-connector-width: 1px;

      --cxp-step-connector-height:
        var(--stepper-connector-size);

      --cxp-step-connector-direction: column;
    }

    :host(:not(.stepper--connectors)) {
      --cxp-step-connector-width: 0px;
      --cxp-step-connector-height: 0px;
      --cxp-step-connector-direction: row;
    }
  `,
})
export class CxpStepperDefault {
  // ========================================
  // Inputs
  // ========================================

  readonly orientation =
    input<CxpStepperOrientation>('horizontal');

  readonly size =
    input<CxpStepSize>('md');

  readonly showConnectors = input(false, {
    transform: booleanAttribute,
  });

  readonly wrap = input(true, {
    transform: booleanAttribute,
  });

  readonly accessibleLabel =
    input<string>('Workflow progress');
}