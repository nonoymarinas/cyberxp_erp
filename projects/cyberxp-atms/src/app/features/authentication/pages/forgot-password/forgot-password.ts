import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthenticationService } from 'cyberxp-iam';
import { CxpButton, CxpIconCyberxpApp, CxpInputText, CxpLabelField } from 'cyberxp-ui';

@Component({
  selector: 'forgot-password',
  imports: [ReactiveFormsModule, RouterLink, CxpButton, CxpIconCyberxpApp, CxpInputText, CxpLabelField],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {
  private readonly authentication = inject(AuthenticationService);
  private submittedIdentifier = '';

  readonly busy = signal(false);
  readonly sent = signal(false);
  readonly error = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    identifier: ['', [Validators.required, Validators.maxLength(255), Validators.pattern(/^[^\s@]+(?:@[^\s@]+\.[^\s@]+)?$/)]],
  });

  async requestReset(): Promise<void> {
    if (this.busy() || (!this.sent() && this.form.invalid)) return;

    const identifier = this.sent() ? this.submittedIdentifier : this.form.controls.identifier.value.trim();
    if (!identifier) return;

    this.busy.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.authentication.requestPasswordReset(identifier));
      this.submittedIdentifier = identifier;
      this.sent.set(true);
    } catch {
      this.error.set('We couldn’t process your request right now. Please try again later.');
    } finally {
      this.busy.set(false);
    }
  }
}
