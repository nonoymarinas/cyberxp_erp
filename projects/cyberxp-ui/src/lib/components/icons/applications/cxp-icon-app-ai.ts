import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'cxp-icon-app-ai',
  standalone: true,
  template: `<svg [attr.width]="pixels()" [attr.height]="pixels()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="4" y="7" width="16" height="13" rx="2"/><path d="M12 7V3m-2 0h4M1 11v5m22-5v5M9 16h6"/><circle cx="8" cy="11" r=".8"/><circle cx="16" cy="11" r=".8"/></svg>`,
  styles: [':host { display: inline-flex; flex-shrink: 0; align-items: center; } svg { display: block; }'],
})
export class CxpIconAppAi {
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly pixels = computed(() => ({ sm: 16, md: 24, lg: 32, xl: 48 })[this.size()]);
}
