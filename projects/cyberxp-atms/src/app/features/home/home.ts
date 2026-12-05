import { AuthenticationService } from 'cyberxp-iam';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Component, inject, signal,
} from '@angular/core';

// ========================================
// Home Page
// ========================================

@Component({
  selector: 'app-home',

  standalone: true,

  templateUrl: './home.html',

  styleUrl: './home.css',
})
export class HomePage {
  readonly registrations = signal<ReadonlyArray<{ reference: string; statusCode: string }>>([]);
  readonly registrationStatusUnavailable = signal(false);

  constructor() {
    inject(AuthenticationService).getSubscriberRegistrations().pipe(takeUntilDestroyed()).subscribe({
      next: registrations => this.registrations.set(registrations),
      error: () => this.registrationStatusUnavailable.set(true),
    });
  }

}