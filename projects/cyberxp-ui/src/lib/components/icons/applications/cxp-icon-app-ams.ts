import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'cxp-icon-app-ams',
  standalone: true,
  template: `<svg [attr.width]="pixels()" [attr.height]="pixels()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 22V3h12v19m0-12h6v12M1 22h22M7 7h4m-4 4h4m-4 4h4m-3 7v-4h2v4"/></svg>`,
  styles: [':host { display: inline-flex; flex-shrink: 0; align-items: center; } svg { display: block; }'],
})
export class CxpIconAppAms {
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly pixels = computed(() => ({ sm: 16, md: 24, lg: 32, xl: 48 })[this.size()]);
}
