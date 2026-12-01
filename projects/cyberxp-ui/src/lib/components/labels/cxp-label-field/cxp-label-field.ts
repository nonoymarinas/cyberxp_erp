import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
  booleanAttribute,
} from '@angular/core';

// ========================================
// Types
// ========================================

export type CxpLabelFieldSize =
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl';

// ========================================
// Component
// ========================================

@Component({
  selector: 'cxp-label-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,

  // ========================================
  // Template
  // ========================================

  template: `
    <label
      [class]="labelClasses()"
      [attr.for]="for()"
    >
      {{ text() }}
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
       Field Label
       ======================================== */

    .cxp-label {
      font-weight: var(--font-weight-light);
    }
  `,
})
export class CxpLabelField {
  // ========================================
  // Inputs
  // ========================================

  readonly text = input<string>('');

  readonly size = input<CxpLabelFieldSize>('md');

  readonly for = input<string | null>(null);

  readonly required = input(false, {
    transform: booleanAttribute,
  });

  readonly disabled = input(false, {
    transform: booleanAttribute,
  });

  // ========================================
  // Computed Classes
  // ========================================

  protected readonly labelClasses = computed(() => {
    const classes: string[] = [
      'cxp-label',
      'cxp-label-' + this.size(),
    ];

    if (this.required()) {
      classes.push('cxp-label-required');
    }

    if (this.disabled()) {
      classes.push('cxp-label-disabled');
    }

    return classes.join(' ');
  });
}