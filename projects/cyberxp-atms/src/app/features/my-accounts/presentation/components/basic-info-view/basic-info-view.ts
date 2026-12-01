import {
  Component,
  inject,
} from '@angular/core';

// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpIconUserCircle,
} from 'cyberxp-ui';

// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationState,
} from 'cyberxp-iam';

// ========================================
// Basic Information View
// ========================================

@Component({
  selector: 'basic-info-view',

  standalone: true,

  imports: [
    CxpIconUserCircle,
  ],

  templateUrl: './basic-info-view.html',

  styleUrl: './basic-info-view.css',
})
export class BasicInfoView {

  // ======================================
  // Dependencies
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);

  // ======================================
  // Authenticated User Information
  // ======================================

  readonly user =
    this.authenticationState.user;

  readonly userGuid =
    this.authenticationState.userGuid;

  readonly displayName =
    this.authenticationState.displayName;

  readonly email =
    this.authenticationState.email;

  readonly isEmailVerified =
    this.authenticationState.isEmailVerified;

}