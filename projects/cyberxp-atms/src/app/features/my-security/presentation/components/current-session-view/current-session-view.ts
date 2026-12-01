import {
  Component,
  inject,
} from '@angular/core';

import {
  DatePipe,
} from '@angular/common';

// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationState,
} from 'cyberxp-iam';

// ========================================
// Current Session View
// ========================================

@Component({
  selector: 'current-session-view',

  standalone: true,

  imports: [
    DatePipe,
  ],

  templateUrl: './current-session-view.html',

  styleUrl: './current-session-view.css',
})
export class CurrentSessionView {

  // ======================================
  // Dependencies
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);

  // ======================================
  // Session State
  // ======================================

  readonly session =
    this.authenticationState.session;

}