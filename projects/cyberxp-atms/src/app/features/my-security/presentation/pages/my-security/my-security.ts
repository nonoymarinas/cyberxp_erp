
import {
  Component, DestroyRef, inject, signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthenticationService, MfaEnrollmentForm } from 'cyberxp-iam';
import { finalize } from 'rxjs';

// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpButton, CxpInputText, CxpLabelField, CxpIconLockNav,
} from 'cyberxp-ui';

// ========================================
// Feature Components
// ========================================

import {
  CurrentSessionView,
} from '../../components/current-session-view/current-session-view';

// ========================================
// My Security Page
// ========================================

@Component({
  selector: 'atms-my-security',

  standalone: true,

  imports: [
    CxpButton, CxpInputText, CxpLabelField, CxpIconLockNav,
    CurrentSessionView, ReactiveFormsModule, MfaEnrollmentForm,
  ],

  templateUrl: './my-security.html',

  styleUrl: './my-security.css',
})
export class MySecurityPage {
  private readonly authentication = inject(AuthenticationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly password = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  readonly enrollment = signal<{ authenticatorGuid: string; enrollmentUri: string } | null>(null);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  beginEnrollment(): void {
    if (this.busy() || this.password.invalid) return;

    this.error.set(null);
    this.busy.set(true);
    this.authentication.beginOptionalMfaEnrollment(this.password.value).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.password.reset();
        this.busy.set(false);
      }),
    ).subscribe({
      next: enrollment => this.enrollment.set(enrollment),
      error: () => this.error.set('Could not start setup. Check your current password and try again.'),
    });
  }

  confirmEnrollment(code: string): void {
    const enrollment = this.enrollment();
    if (this.busy() || !enrollment) return;

    this.error.set(null);
    this.busy.set(true);
    this.authentication.confirmOptionalMfaEnrollment(enrollment.authenticatorGuid, code).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: confirmed => {
        if (!confirmed) {
          this.error.set('Could not verify the code. Try the next code from your authenticator.');
          return;
        }
        this.enrollment.set(null);
        void this.router.navigateByUrl('/login');
      },
      error: () => this.error.set('Could not verify the code. If setup expired, start again.'),
    });
  }

  cancelEnrollment(): void {
    this.enrollment.set(null);
    this.error.set(null);
  }

}