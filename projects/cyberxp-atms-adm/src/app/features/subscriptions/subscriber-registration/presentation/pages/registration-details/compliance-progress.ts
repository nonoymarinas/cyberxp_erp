import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CxpIconChartNav } from 'cyberxp-ui';

export interface ComplianceProgressTotals {
  verified: number;
  overridden: number;
  outstanding: number;
  total: number;
  satisfied: number;
  percent: number;
}

@Component({
  selector: 'app-compliance-progress',
  imports: [CxpIconChartNav],
  templateUrl: './compliance-progress.html',
  styleUrl: './compliance-progress.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplianceProgress {
  readonly progress = input.required<ComplianceProgressTotals | null>();
  readonly message = input.required<string>();
}
