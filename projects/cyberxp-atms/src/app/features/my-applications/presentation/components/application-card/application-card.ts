import {
  Component,
  computed,
  input,
} from '@angular/core';

// ========================================
// CyberXP UI
// ========================================

import {
  CxpIconApplication,
} from 'cyberxp-ui';

// ========================================
// CyberXP IAM Models
// ========================================

import {
  AvailableApplication,
} from 'cyberxp-iam';

// ========================================
// Application Short Descriptions
// ========================================

const APPLICATION_DESCRIPTIONS:
  Readonly<Record<string, string>> = {

    HRMS: 'Human Resources',

    ATMS: 'Account Management',

    IMS: 'Inventory',

    FMS: 'Finance',

    PMS: 'Projects',

    EMS: 'Equipment',

    DMS: 'Documents',

    SCM: 'Supply Chain',

    CRM: 'Customer Relations',

    AMS: 'Assets',

    BI: 'Business Intelligence',

    AI: 'AI Agents',

  };

// ========================================
// Application Card
// ========================================

@Component({
  selector: 'application-card',

  standalone: true,

  imports: [
    CxpIconApplication,
  ],

  templateUrl: './application-card.html',

  styleUrl: './application-card.css',
})
export class ApplicationCard {

  // ======================================
  // Application Input
  // ======================================

  readonly application =
    input.required<AvailableApplication>();

  // ======================================
  // Application Acronym
  // ======================================

  readonly acronym = computed(() =>

    this.application()
      .applicationCode
      .trim()
      .toUpperCase()
      .replace(/^CXP[-_]/, '')

  );

  // ======================================
  // Short Application Description
  // ======================================

  readonly description = computed(() => {

    const code = this.acronym();

    return Object.hasOwn(
      APPLICATION_DESCRIPTIONS,
      code
    )
      ? APPLICATION_DESCRIPTIONS[code]
      : this.application().applicationName;

  });

  // ======================================
  // Full Application Description
  // ======================================

  readonly fullDescription = computed(() =>

    this.application().description?.trim() ||

    this.application().applicationName

  );

}