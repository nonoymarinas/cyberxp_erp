import {
  Component,
  OnInit,
  inject,
} from '@angular/core';

import {
  TitleCasePipe,
} from '@angular/common';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpButton,
  CxpIconAppCompany,
} from 'cyberxp-ui';

// ========================================
// CyberXP IAM
// ========================================

import {
  ApplicationAccessFacade,
} from 'cyberxp-iam';

// ========================================
// Application Card
// ========================================

import {
  ApplicationCard,
} from '../../components/application-card/application-card';

// ========================================
// My Applications Page
// ========================================

@Component({
  selector: 'app-my-applications',

  standalone: true,

  imports: [
    TitleCasePipe,
    CxpButton,
    CxpIconAppCompany,
    ApplicationCard,
  ],

  templateUrl: './my-applications.html',

  styleUrl: './my-applications.css',
})
export class MyApplicationsPage implements OnInit {

  // ======================================
  // Dependencies
  // ======================================

  private readonly applicationAccessFacade =
    inject(ApplicationAccessFacade);

  // ======================================
  // Application Access State
  // ======================================

  readonly tenants =
    this.applicationAccessFacade.tenants;

  readonly isLoading =
    this.applicationAccessFacade.isLoading;

  readonly isLoaded =
    this.applicationAccessFacade.isLoaded;

  readonly isEmpty =
    this.applicationAccessFacade.isEmpty;

  readonly error =
    this.applicationAccessFacade.error;

  // ======================================
  // Application Summary
  // ======================================

  readonly totalTenants =
    this.applicationAccessFacade.totalTenants;

  readonly totalCompanies =
    this.applicationAccessFacade.totalCompanies;

  readonly totalApplications =
    this.applicationAccessFacade.totalApplications;

  // ======================================
  // Initialization
  // ======================================

  ngOnInit(): void {

    this.applicationAccessFacade.load();

  }

  // ======================================
  // Refresh Applications
  // ======================================

  refreshApplications(): void {

    if (this.isLoading()) {
      return;
    }

    this.applicationAccessFacade.refresh();

  }

}