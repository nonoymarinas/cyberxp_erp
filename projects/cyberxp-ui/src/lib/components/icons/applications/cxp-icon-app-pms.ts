import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'cxp-icon-app-pms',
  standalone: true,
  template: `<svg [attr.width]="pixels()" [attr.height]="pixels()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="4" width="14" height="18" rx="1"/><path d="M9 4V2h6v2M8 10l1 1 2-2m2 1h3M8 16l1 1 2-2m2 1h3"/></svg>`,
  styles: [':host { display: inline-flex; flex-shrink: 0; align-items: center; } svg { display: block; }'],
})
export class CxpIconAppPms {
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly pixels = computed(() => ({ sm: 16, md: 24, lg: 32, xl: 48 })[this.size()]);
}
