import { Component, input } from '@angular/core';
import { CxpIconCyberxpApp } from 'cyberxp-ui';

@Component({
  selector: 'cxp-auth-page-layout',
  imports: [CxpIconCyberxpApp],
  templateUrl: './auth-page-layout.html',
  styleUrl: './auth-page-layout.css',
})
export class AuthPageLayout {
  readonly applicationCode = input.required<string>();
  readonly footerNotice = input('');
}
