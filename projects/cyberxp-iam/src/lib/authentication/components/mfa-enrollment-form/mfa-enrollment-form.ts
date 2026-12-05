import { Component, input, output, OnChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CxpButton, CxpQrCode } from 'cyberxp-ui';

@Component({
  selector: 'cxp-mfa-enrollment-form',
  imports: [ReactiveFormsModule, CxpButton, CxpQrCode],
  templateUrl: './mfa-enrollment-form.html',
  styleUrl: './mfa-enrollment-form.css',
})
export class MfaEnrollmentForm implements OnChanges {
  readonly uri = input<string | null>(null);
  readonly busy = input(false);
  readonly preview = input(false);
  readonly error = input<string | null>(null);
  readonly verify = output<string>();

  readonly form = new FormGroup({
    code: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{6}$/)] }),
  });

  ngOnChanges(): void {
    if (this.error()) this.form.reset();
  }

  submit(): void {
    if (!this.uri() || this.busy() || this.preview() || this.form.invalid) return;
    this.verify.emit(this.form.controls.code.value);
  }
}
