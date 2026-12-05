import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PrivacyPolicy, TermsOfService } from 'cyberxp-iam';
import { CxpButton } from 'cyberxp-ui';

@Component({
  selector: 'app-subscription-terms',
  imports: [CxpButton, PrivacyPolicy, TermsOfService],
  template: `
    <section class="registration" [attr.aria-label]="privacy ? 'Data Privacy' : 'Terms and Conditions'">
      <div class="registration-content terms-content">
        <cxp-button class="terms-back" type="button" size="sm" variant="secondary" (clicked)="back()">Back</cxp-button>
        @if (privacy) {
          <atms-privacy-policy [embedded]="true" />
        } @else {
          <ams-terms-of-service [embedded]="true" />
        }
      </div>
    </section>
  `,
  styleUrl: './subscription-layout.css',
  styles: `
    .terms-content { position: relative; }
    .terms-back {
      position: absolute;
      inset-block-start: var(--space-07);
      inset-inline-end: var(--registration-panel-padding);
    }
  `,
})
export class SubscriptionTerms {
  private readonly router = inject(Router);
  readonly privacy = inject(ActivatedRoute).snapshot.data['privacy'] === true;

  back(): void {
    void this.router.navigate(['/subscribe']);
  }
}
