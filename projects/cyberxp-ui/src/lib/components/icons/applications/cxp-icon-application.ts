import { Component, computed, input } from '@angular/core';
import { CxpIconAppHrms } from './cxp-icon-app-hrms';
import { CxpIconAppAtms } from './cxp-icon-app-atms';
import { CxpIconAppIms } from './cxp-icon-app-ims';
import { CxpIconAppFms } from './cxp-icon-app-fms';
import { CxpIconAppPms } from './cxp-icon-app-pms';
import { CxpIconAppEms } from './cxp-icon-app-ems';
import { CxpIconAppDms } from './cxp-icon-app-dms';
import { CxpIconAppScm } from './cxp-icon-app-scm';
import { CxpIconAppCrm } from './cxp-icon-app-crm';
import { CxpIconAppAms } from './cxp-icon-app-ams';
import { CxpIconAppBi } from './cxp-icon-app-bi';
import { CxpIconAppAi } from './cxp-icon-app-ai';
import { CxpIconAppDefault } from './cxp-icon-app-default';
@Component({
  selector: 'cxp-icon-application',
  standalone: true,
  imports: [CxpIconAppHrms, CxpIconAppAtms, CxpIconAppIms, CxpIconAppFms, CxpIconAppPms, CxpIconAppEms, CxpIconAppDms, CxpIconAppScm, CxpIconAppCrm, CxpIconAppAms, CxpIconAppBi, CxpIconAppAi, CxpIconAppDefault],
  template: `@switch (code()) {
    @case ('HRMS') { <cxp-icon-app-hrms [size]="size()" /> }
@case ('ATMS') { <cxp-icon-app-atms [size]="size()" /> }
@case ('IMS') { <cxp-icon-app-ims [size]="size()" /> }
@case ('FMS') { <cxp-icon-app-fms [size]="size()" /> }
@case ('PMS') { <cxp-icon-app-pms [size]="size()" /> }
@case ('EMS') { <cxp-icon-app-ems [size]="size()" /> }
@case ('DMS') { <cxp-icon-app-dms [size]="size()" /> }
@case ('SCM') { <cxp-icon-app-scm [size]="size()" /> }
@case ('CRM') { <cxp-icon-app-crm [size]="size()" /> }
@case ('AMS') { <cxp-icon-app-ams [size]="size()" /> }
@case ('BI') { <cxp-icon-app-bi [size]="size()" /> }
@case ('AI') { <cxp-icon-app-ai [size]="size()" /> }
    @default { <cxp-icon-app-default [size]="size()" /> }
  }`,
  styles: [':host { display: inline-flex; align-items: center; flex-shrink: 0; }'],
})
export class CxpIconApplication {
  readonly applicationCode = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly code = computed(() => this.applicationCode().trim().toUpperCase().replace(/^CXP[-_]/, ''));
}
