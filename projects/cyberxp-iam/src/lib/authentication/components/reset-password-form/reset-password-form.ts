import { Component, effect, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CxpButton, CxpInputText, CxpLabelField } from 'cyberxp-ui';

@Component({
  selector: 'cxp-reset-password-form',
  imports: [ReactiveFormsModule, CxpButton, CxpInputText, CxpLabelField],
  templateUrl: './reset-password-form.html',
  styleUrl: './reset-password-form.css',
})
export class ResetPasswordForm {
  readonly form = input.required<FormGroup<{
    password: FormControl<string>;
    confirmPassword: FormControl<string>;
  }>>();
  readonly minimumLength = input.required<number>();
  readonly authenticatorCode = input<FormControl<string> | null>(null);
  readonly busy = input(false);
  readonly preview = input(false);
  readonly resetRequested = output<void>();

  protected readonly visible = signal(false);
  protected readonly confirmVisible = signal(false);

  constructor() {
    effect(() => {
      if (this.busy()) {
        this.visible.set(false);
        this.confirmVisible.set(false);
      }
    });
  }

  protected submit(): void {
    if (!this.preview() && !this.busy() && this.form().valid && !this.authenticatorCode()?.invalid) {
      this.resetRequested.emit();
    }
  }
}
