import { Component, DestroyRef, inject, isDevMode, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthenticationService, ResetPasswordForm } from 'cyberxp-iam';
import { CxpIconCyberxpApp } from 'cyberxp-ui';

@Component({
  selector: 'app-reset-password',
  imports: [RouterLink, CxpIconCyberxpApp, ResetPasswordForm],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export class ResetPassword {
  private readonly auth = inject(AuthenticationService);
  private readonly router = inject(Router);
  private token = new URLSearchParams(location.hash.slice(1)).get('token') ?? '';
  readonly preview = isDevMode() && location.hostname === 'localhost' && location.port === '4248'
    && new URLSearchParams(location.search).get('preview') === '1';
  readonly minimumLength = signal(this.preview && new URLSearchParams(location.search).get('policy') !== 'strict'
    ? 8 : 15);
  readonly policyReady = signal(false);
  readonly loading = signal(false);
  readonly recoveryRequiresMfa = signal(false);
  readonly recoveryMfaUnavailable = signal(false);
  readonly authenticatorCode = inject(FormBuilder).nonNullable.control('', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]);
  readonly busy = signal(false);
  readonly complete = signal(false);
  readonly error = signal('');
  readonly form = inject(FormBuilder).nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(this.minimumLength()), Validators.maxLength(128), Validators.pattern(/\S/)]],
    confirmPassword: ['', [Validators.required, Validators.maxLength(128)]],
  }, { validators: control => control.get('password')?.value === control.get('confirmPassword')?.value
    ? null : { mismatch: true } });

  constructor() {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    void this.loadPolicy();
    inject(DestroyRef).onDestroy(() => {
      this.token = '';
      this.form.reset();
      this.authenticatorCode.reset();
    });
  }

  private async loadPolicy(): Promise<void> {
    if (this.preview || !/^[a-fA-F0-9]{64}$/.test(this.token)) return;
    this.loading.set(true);
    try {
      const policy = await firstValueFrom(this.auth.getPasswordResetPolicy(this.token));
      if (!this.token) return;
      this.minimumLength.set(policy.minimumLength);
      this.form.controls.password.setValidators([
        Validators.required, Validators.minLength(policy.minimumLength),
        Validators.maxLength(policy.maximumLength), Validators.pattern(/\S/),
      ]);
      this.form.controls.confirmPassword.setValidators([Validators.required, Validators.maxLength(policy.maximumLength)]);
      this.form.controls.password.updateValueAndValidity();
      this.form.controls.confirmPassword.updateValueAndValidity();
      this.recoveryRequiresMfa.set(policy.mfaRequired || policy.mfaEnrolled);
      this.recoveryMfaUnavailable.set(policy.mfaRequired && !policy.mfaEnrolled);
      this.policyReady.set(true);
    } catch {
      this.token = '';
    } finally {
      this.loading.set(false);
    }
  }

  async reset(): Promise<void> {
    if (this.preview || !this.policyReady() || this.recoveryMfaUnavailable() || !this.token || this.busy() || this.form.invalid || (this.recoveryRequiresMfa() && this.authenticatorCode.invalid)) return;
    const { password, confirmPassword } = this.form.getRawValue();
    this.busy.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.auth.completePasswordReset(this.token, password, confirmPassword,
        this.recoveryRequiresMfa() ? this.authenticatorCode.value : undefined));
      this.token = '';
      this.complete.set(true);
      await this.router.navigateByUrl("/", { replaceUrl: true });
    } catch {
      this.error.set('Unable to reset your password. Try again or request a new reset link.');
    } finally {
      this.form.reset();
      this.authenticatorCode.reset();
      this.busy.set(false);
    }
  }
}
