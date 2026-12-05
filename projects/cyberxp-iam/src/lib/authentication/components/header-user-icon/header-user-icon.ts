import {
  Component,
  inject,
  input,
  output,
} from '@angular/core';

// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationState,
} from '../../state/authentication.state';

import { CxpLogoutMenuItem } from '../logout-menu-item';

// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpMenuSidebarItem,
  CxpModalMenu,
  CxpButton,
  CxpIconUserCircle,
  CxpIconSettingsNav,
} from 'cyberxp-ui';

// ========================================
// Header User Icon
// ========================================

@Component({
  selector: 'header-user-icon',

  standalone: true,

  imports: [
    CxpMenuSidebarItem,
    CxpLogoutMenuItem,
    CxpModalMenu,
    CxpButton,
    CxpIconUserCircle,
    CxpIconSettingsNav,
  ],

  templateUrl: './header-user-icon.html',

  styleUrl: './header-user-icon.css',
})
export class HeaderUserIcon {

  // ======================================
  // Dependencies
  // ======================================

  private readonly authenticationState =
    inject(AuthenticationState);

  // ======================================
  // Inputs
  // ======================================

  readonly isLoggingOut =
    input(false);

  readonly settingsRoute = input<string | null>('/app/settings');

  // ======================================
  // Outputs
  // ======================================

  readonly logoutRequested =
    output<void>();

  // ======================================
  // Authenticated User
  // ======================================

  readonly user =
    this.authenticationState.user;

  readonly displayName =
    this.authenticationState.displayName;

  readonly email =
    this.authenticationState.email;

  readonly isEmailVerified =
    this.authenticationState.isEmailVerified;

  // ======================================
  // Menu State
  // ======================================

  isAppMenuOpen = false;

  // ======================================
  // Toggle Menu
  // ======================================

  toggleAppMenu(): void {

    this.isAppMenuOpen =
      !this.isAppMenuOpen;
  }

  // ======================================
  // Close Menu
  // ======================================

  closeAppMenu(): void {

    this.isAppMenuOpen = false;
  }

  // ======================================
  // Request Logout
  // ======================================

  requestLogout(): void {

    if (this.isLoggingOut()) {

      return;
    }

    this.closeAppMenu();

    this.logoutRequested.emit();
  }
}