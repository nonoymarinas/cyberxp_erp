import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'cxp-icon-app-crm',
  standalone: true,
  template: `<svg [attr.width]="pixels()" [attr.height]="pixels()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M5 17v-1a4 4 0 0 1 8 0v1m2-8h3m-3 4h3"/></svg>`,
  styles: [':host { display: inline-flex; flex-shrink: 0; align-items: center; } svg { display: block; }'],
})
export class CxpIconAppCrm {
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly pixels = computed(() => ({ sm: 16, md: 24, lg: 32, xl: 48 })[this.size()]);
}
