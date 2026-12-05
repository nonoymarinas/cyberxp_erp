import { Component, effect, input, output, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CxpButton, CxpInputText } from 'cyberxp-ui';

export function createLoginCredentialsForm(fb: FormBuilder) {
  return fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    password: ['', [Validators.required, Validators.maxLength(128)]],
  });
}

@Component({
  selector: 'cxp-login-form',
  imports: [ReactiveFormsModule, CxpButton, CxpInputText],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
})
export class LoginForm {
  readonly applicationCode = input.required<string>();
  readonly form = input.required<FormGroup<{ email: FormControl<string>; password: FormControl<string> }>>();
  readonly busy = input(false);
  readonly error = input<string | null>(null);
  readonly createAccountUrl = input.required<string>();
  readonly accountPortalUrl = input('');
  protected readonly validationError = signal<string | null>(null);
  readonly forgotPasswordRoute = input('/forgot-password');
  readonly termsRoute = input('/atms-terms-of-service');
  readonly privacyRoute = input('/atms-privacy-policy');
  readonly signIn = output<void>();
  protected readonly passwordVisible = signal(false);

  constructor() {
    effect(() => {
      if (this.busy()) this.passwordVisible.set(false);
    });
  }

  protected requestSignIn(): void {
    if (this.busy()) return;

    const form = this.form();
    const email = form.controls.email;
    email.setValue(email.value.trim());

    if (form.invalid || !form.controls.password.value.trim()) {
      form.markAllAsTouched();
      this.validationError.set('Please enter a valid email and password.');
      return;
    }

    this.validationError.set(null);
    this.passwordVisible.set(false);
    this.signIn.emit();
  }
}
