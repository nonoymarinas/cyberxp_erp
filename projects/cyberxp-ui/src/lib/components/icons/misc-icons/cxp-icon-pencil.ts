import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'cxp-icon-pencil',
  standalone: true,
  template: `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="m14 6 4 4M4 20l4-.8L20 7l-4-4L4.8 16z" />
    </svg>
  `,
  styles: [':host { display: inline-flex; flex: none; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CxpIconPencil {}
