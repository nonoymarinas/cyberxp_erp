import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { Router } from '@angular/router';
import { CxpModal, CxpButton } from 'cyberxp-ui';
import { PublicLegalDocument } from '../public-legal-document/public-legal-document';

@Component({
  selector: 'ams-terms-of-service',
  standalone: true,
  imports: [CxpModal, CxpButton, NgTemplateOutlet, PublicLegalDocument],
  templateUrl: './terms-of-service.html',
  styleUrl: './terms-of-service.css',
})
export class TermsOfService {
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
