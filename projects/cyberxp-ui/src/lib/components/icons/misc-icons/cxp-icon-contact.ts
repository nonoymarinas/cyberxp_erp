import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'cxp-icon-contact',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      @if (kind() === 'web') {
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      } @else {
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M4 7l8 6 8-6" />
      }
    </svg>
  `,
  styles: [`
    :host { display: inline-flex; flex: none; }
    svg { inline-size: var(--space-05); block-size: var(--space-05); }
  `],
})
export class CxpIconContact {
  readonly kind = input.required<'web' | 'email'>();
}
