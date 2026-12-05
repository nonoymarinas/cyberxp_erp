import { Component, inject } from '@angular/core';

// ========================================
// CyberXP IAM
// ========================================

import {
  CxpLogoutMenuItem,
  HeaderUserIcon,
  LogoutAction,
} from 'cyberxp-iam';


// ========================================
// CyberXP UI Components
// ========================================

import {

  // Layout
  CxpLayoutMain,
  CxpMenuSidebarItem,

  // Header Icons
  CxpIconAppNav,

  // Personal Navigation Icons
  CxpIconHome,
  CxpIconMyApplications,
  CxpIconMyAccount,
  CxpIconMySecurity,

  // Footer Icons
  CxpIconSettingsNav,

} from 'cyberxp-ui';


// ========================================
// Header Components
// ========================================

import {
  HeaderAppsIcon,
} from './components/header-apps-icon/header-apps-icon';



// ========================================
// Main Layout Component
// ========================================

@Component({

  selector: 'app-main-layout',

  standalone: true,

  imports: [

    // Layout
    CxpLayoutMain,
    CxpMenuSidebarItem,

    // Header
    CxpIconAppNav,
    HeaderAppsIcon,
    HeaderUserIcon,

    // Personal Navigation
    CxpIconHome,
    CxpIconMyApplications,
    CxpIconMyAccount,
    CxpIconMySecurity,

    // Footer
    CxpIconSettingsNav,
    CxpLogoutMenuItem,

  ],

  templateUrl: './main-layout.html',

  styleUrl: './main-layout.css',

  providers: [LogoutAction],

})
export class MainLayout {

  private readonly logoutAction = inject(LogoutAction);
  readonly isLoggingOut = this.logoutAction.isLoggingOut;
  readonly logoutError = this.logoutAction.logoutError;

  sidebarOpen = false;
  sidebarWidth = 260;

  logout(): void {
    this.logoutAction.logout(() => { this.sidebarOpen = false; });
  }
}
