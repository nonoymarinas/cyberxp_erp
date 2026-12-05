import { Component, DestroyRef, inject, isDevMode, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthenticationService, describeSubscriberMfa } from 'cyberxp-iam';
import { CxpButton, CxpIconCyberxpApp, CxpInputText, CxpLabelField } from 'cyberxp-ui';

@Component({
  selector: 'app-create-password',
  imports: [ReactiveFormsModule, CxpButton, CxpIconCyberxpApp, CxpInputText, CxpLabelField],
  templateUrl: './create-password.html',
  styleUrl: './create-password.css',
})
export class CreatePassword {
  private readonly auth = inject(AuthenticationService);
  private readonly router = inject(Router);
  private grant = '';
  private destroyed = false;
  private readonly mfaPreparationNote =
    'Your account requires multi-factor authentication (MFA). Have an authenticator app ready on your phone. ' +
    'When prompted, follow the setup instructions and enter the six-digit code from the app to finish signing in.';

  readonly guidance = signal('');
  readonly email = signal('');
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly visible = signal(false);
  readonly confirmVisible = signal(false);
  readonly preview = isDevMode() && location.hostname === 'localhost' && location.port === '4248'
    && new URLSearchParams(location.search).get('preview') === '1';
  readonly form = inject(FormBuilder).nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
    confirmPassword: ['', Validators.required],
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.grant = '';
      this.form.reset();
    });
    this.grant = new URLSearchParams(location.hash.slice(1)).get('activation') ?? '';
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    void this.loadDetails();
  }

  get canActivate(): boolean {
    const { password, confirmPassword } = this.form.getRawValue();
    return !this.preview && !!this.email() && !this.busy() && this.form.valid
      && !!password.trim() && password === confirmPassword;
  }

  async activate(): Promise<void> {
    if (!this.canActivate) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { password, confirmPassword } = this.form.getRawValue();
      const result = await firstValueFrom(this.auth.activateSubscriber(this.grant, password, confirmPassword));
      if (this.destroyed) return;
      this.grant = '';
      if (result.authenticationStatus === 'AUTHENTICATED') {
        await this.router.navigateByUrl('/app/home', { replaceUrl: true });
      } else {
        this.email.set('');
        this.error.set('Your password was created. Sign in to finish authentication.');
      }
    } catch {
      if (!this.destroyed) this.error.set('Activation could not be completed. If you already created your password, try signing in.');
    } finally {
      this.form.reset();
      this.busy.set(false);
    }
  }

  private async loadDetails(): Promise<void> {
    try {
      if (this.preview) {
        this.email.set('demo@cyberxp.example');
        if (new URLSearchParams(location.search).get('mfa') !== 'optional') {
          this.guidance.set(this.mfaPreparationNote);
        }
        return;
      }
      if (!/^[a-fA-F0-9]{64}$/.test(this.grant)) throw new Error();
      const details = await firstValueFrom(this.auth.getSubscriberActivation(this.grant));
      if (!this.destroyed) {
        this.email.set(details.email);
        const policy = details.authenticationGuidance;
        if (policy?.mfaRequired === true) {
          this.guidance.set(policy.nextAuthenticationAction === 'MFA_ENROLLMENT_REQUIRED' && !policy.mfaEnrolled
            ? this.mfaPreparationNote
            : describeSubscriberMfa(policy).text);
        }
      }
    } catch {
      this.grant = '';
      if (!this.destroyed) this.error.set('This activation link is invalid, expired or already used.');
    } finally {
      this.loading.set(false);
    }
  }
}
