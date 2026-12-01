import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';

import {
  RouterLink,
} from '@angular/router';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpButton,
  CxpIconChevronLeft,
  CxpIconSubscriberSummary,
} from 'cyberxp-ui';

// ========================================
// Domain Models
// ========================================

import {
  RegistrationDetailsTab,
  RegistrationDetailsTabItem,
} from '../../../domain/models/registration-details-tab.model';

// ========================================
// Registration Details
// ========================================

@Component({

  selector: 'app-registration-details',

  standalone: true,

  imports: [

    RouterLink,

    CxpButton,
    CxpIconChevronLeft,
    CxpIconSubscriberSummary,

  ],

  templateUrl: './registration-details.html',

  styleUrl: './registration-details.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class RegistrationDetails {

  // ======================================
  // Selected Tab
  // ======================================

  private readonly _selectedTab =
    signal<RegistrationDetailsTab>('OVERVIEW');

  readonly selectedTab =
    this._selectedTab.asReadonly();

  // ======================================
  // Tabs
  // ======================================

  readonly tabs:
    readonly RegistrationDetailsTabItem[] = [

      {
        code: 'OVERVIEW',
        label: 'Overview',
        disabled: false,
      },

      {
        code: 'VERIFICATION',
        label: 'Verification',
        disabled: false,
      },

      {
        code: 'HISTORY',
        label: 'History',
        disabled: false,
      },

    ];

  // ======================================
  // Select Tab
  // ======================================

  selectTab(
    tab: RegistrationDetailsTab,
  ): void {

    const selected =
      this.tabs.find(item => item.code === tab);

    if (!selected || selected.disabled) {

      return;

    }

    this._selectedTab.set(tab);

  }

}