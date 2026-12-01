import {
  Component,
} from '@angular/core';

// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpIconUserCircle,
} from 'cyberxp-ui';

// ========================================
// Feature Components
// ========================================

import {
  BasicInfoView,
} from '../../components/basic-info-view/basic-info-view';

// ========================================
// My Account Page
// ========================================

@Component({
  selector: 'atms-my-account',

  standalone: true,

  imports: [
    BasicInfoView,
    CxpIconUserCircle,
  ],

  templateUrl: './my-account.html',

  styleUrl: './my-account.css',
})
export class MyAccountPage {

}