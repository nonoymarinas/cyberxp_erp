import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { Router } from '@angular/router';
import { CxpModal, CxpButton } from 'cyberxp-ui';
import { PublicLegalDocument } from '../public-legal-document/public-legal-document';

@Component({
  selector: 'atms-privacy-policy',
  standalone: true,
  imports: [CxpModal, CxpButton, NgTemplateOutlet, PublicLegalDocument],
  templateUrl: './privacy-policy.html',
  styleUrl: './privacy-policy.css',
})
export class PrivacyPolicy {
  readonly embedded = input(false);
  isOpen = true;
  constructor(private router: Router) {}

  close(): void {
    this.isOpen = false;
    this.router.navigate(['/']);
  }

  accept(): void {
    // Save acceptance if needed

    this.router.navigate(['/']);
  }
}
