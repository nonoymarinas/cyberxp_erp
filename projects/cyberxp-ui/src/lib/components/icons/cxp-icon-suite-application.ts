import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ProductIconKind = 'hrms' | 'attendance' | 'payroll' | 'employee';

@Component({
  selector: 'cxp-icon-suite-application',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 80 80" [attr.width]="size()" [attr.height]="size()" fill="none" stroke="currentColor"
      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      @switch (kind()) {
        @case ('hrms') {
          <rect x="10" y="22" width="60" height="43" rx="3" />
          <path d="M32 22v-7h16v7m-12-3h8M42 35h19m-19 8h19m-19 8h13" />
          <circle cx="27" cy="38" r="5.5" />
          <path d="M17 54a10 10 0 0 1 20 0" />
        }
        @case ('attendance') {
          <path d="M49 63H14a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3h47a3 3 0 0 1 3 3v24M11 31h53M25 12v12m25-12v12m-30 16h5m10 0h5m10 0h5m-35 9h5m10 0h5m-20 9h5m10 0h5" />
          <circle cx="61" cy="57" r="14" />
          <path d="M61 49v8l6 4" />
        }
        @case ('payroll') {
          <path d="M44 70H19a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3h27l15 15v17M46 9v15h15M25 35h25M25 44h19M25 53h10" />
          <circle cx="58" cy="57" r="15" />
          <path d="M54 65V49h5a5 5 0 0 1 0 10h-5m-4-6h16m-16 4h16" />
        }
        @case ('employee') {
          <rect x="23" y="8" width="34" height="64" rx="4" />
          <path d="M36 15h8m-8 50h8m-13-8h18m-14-5h10" />
          <circle cx="40" cy="34" r="5" />
          <path d="M31 46a9 9 0 0 1 18 0" />
        }
      }
    </svg>
  `,
  styles: [`:host { display: inline-flex; line-height: 0; } svg { display: block; }`],
})
export class CxpIconSuiteApplication {
  readonly kind = input.required<ProductIconKind>();
  readonly size = input(64);
}
