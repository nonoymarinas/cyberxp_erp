import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'cxp-icon-app-scm',
  standalone: true,
  template: `<svg [attr.width]="pixels()" [attr.height]="pixels()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="2" width="6" height="6"/><rect x="2" y="16" width="6" height="6"/><rect x="16" y="16" width="6" height="6"/><path d="M12 8v4H5v4m7-4h7v4"/></svg>`,
  styles: [':host { display: inline-flex; flex-shrink: 0; align-items: center; } svg { display: block; }'],
})
export class CxpIconAppScm {
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly pixels = computed(() => ({ sm: 16, md: 24, lg: 32, xl: 48 })[this.size()]);
}
