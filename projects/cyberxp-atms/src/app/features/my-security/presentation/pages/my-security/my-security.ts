
import {
  Component,
} from '@angular/core';

// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpIconLockNav,
} from 'cyberxp-ui';

// ========================================
// Feature Components
// ========================================

import {
  CurrentSessionView,
} from '../../components/current-session-view/current-session-view';

// ========================================
// My Security Page
// ========================================

@Component({
  selector: 'atms-my-security',

  standalone: true,

  imports: [
    CxpIconLockNav,
    CurrentSessionView,
  ],

  templateUrl: './my-security.html',

  styleUrl: './my-security.css',
})
export class MySecurityPage {

}