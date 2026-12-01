
import {
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  Router,
  RouterLink,
} from '@angular/router';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  finalize,
} from 'rxjs';


// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpInputText,
  CxpIconCyberxpApp,
  CxpIconEyePassword,
  CxpButton,
} from 'cyberxp-ui';


// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationService,
  AuthenticationState,
  LoginResult,
} from 'cyberxp-iam';


// ========================================
// Login Stage
// ========================================

type LoginStage =
  | 'CREDENTIALS'
  | 'MFA_VERIFICATION';


// ========================================
// Login Component
// ========================================

@Component({

  selector: 'app-login',

  standalone: true,

  imports: [

    RouterLink,

    CxpInputText,

    CxpIconCyberxpApp,

    CxpIconEyePassword,

    ReactiveFormsModule,

    CxpButton,

  ],

  templateUrl: './login.html',

  styleUrl: './login.css',

})
export class Login {

  // ======================================
  // Dependencies
  // ======================================

  private readonly fb =
    inject(FormBuilder);

  private readonly router =
    inject(Router);

  private readonly destroyRef =
    inject(DestroyRef);

  private readonly authenticationService =
    inject(AuthenticationService);

  private readonly authenticationState =
    inject(AuthenticationState);


  // ======================================
  // Login Stage
  // ======================================

  private readonly _stage =
    signal<LoginStage>('CREDENTIALS');

  readonly stage =
    this._stage.asReadonly();


  // ======================================
  // Computed Login Stage
  // ======================================

  readonly isCredentialsStage = computed(() =>

    this.stage() === 'CREDENTIALS',

  );

  readonly isMfaStage = computed(() =>

    this.stage() === 'MFA_VERIFICATION',

  );


  // ======================================
  // MFA Challenge
  // ======================================

  private challengeToken: string | null =
    null;


  // ======================================
  // Component State
  // ======================================

  readonly isSaving =
    signal(false);

  readonly errorMessage =
    signal<string | null>(null);

  passwordVisible = false;


  // ======================================
  // Login Form
  // ======================================

  readonly form = this.fb.nonNullable.group({

    email: [

      '',

      [
        Validators.required,
        Validators.email,
      ],

    ],

    password: [

      '',

      [
        Validators.required,
      ],

    ],

  });


  // ======================================
  // MFA Verification Form
  // ======================================

  readonly mfaForm =
    this.fb.nonNullable.group({

      code: [

        '',

        [
          Validators.required,

          Validators.pattern(
            /^[0-9]{6}$/,
          ),
        ],

      ],

    });


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    this.destroyRef.onDestroy(() => {

      this.challengeToken = null;

      this.form.controls.password.reset();

      this.mfaForm.reset();

    });

  }


  // ======================================
  // Password Visibility
  // ======================================

  get passwordHidden(): boolean {

    return !this.passwordVisible;

  }


  togglePasswordVisibility(): void {

    if (

      this.isSaving() ||

      !this.isCredentialsStage()

    ) {

      return;

    }

    this.passwordVisible =
      !this.passwordVisible;

  }


  // ======================================
  // Sign In
  // ======================================

  signIn(): void {

    // ====================================
    // Prevent Invalid Submission
    // ====================================

    if (

      this.isSaving() ||

      !this.isCredentialsStage()

    ) {

      return;

    }


    // ====================================
    // Clear Previous Authentication Error
    // ====================================

    this.errorMessage.set(null);


    // ====================================
    // Clear Previous MFA Challenge
    // ====================================

    this.clearMfaChallenge();


    // ====================================
    // Normalize Email
    // ====================================

    this.form.controls.email.setValue(

      this.form.controls.email.value.trim(),

    );


    // ====================================
    // Validate Login Form
    // ====================================

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.errorMessage.set(

        'Please enter a valid email and password.',

      );

      return;

    }


    // ====================================
    // Retrieve Login Credentials
    // ====================================

    const {

      email,

      password,

    } = this.form.getRawValue();


    // ====================================
    // Start Authentication
    // ====================================

    this.isSaving.set(true);


    this.authenticationService
      .login(

        email,

        password,

      )
      .pipe(

        takeUntilDestroyed(
          this.destroyRef,
        ),

        finalize(() => {

          this.isSaving.set(false);

        }),

      )
      .subscribe({

        next: result => {

          this.handleLoginResult(
            result,
          );

        },

        error: (error: unknown) => {

          this.handleLoginError(
            error,
          );

        },

      });

  }


  // ======================================
  // Verify MFA
  // ======================================

  verifyMfa(): void {

    // ====================================
    // Prevent Invalid Submission
    // ====================================

    if (

      this.isSaving() ||

      !this.isMfaStage()

    ) {

      return;

    }


    // ====================================
    // Clear Previous Error
    // ====================================

    this.errorMessage.set(null);


    // ====================================
    // Validate Authentication Challenge
    // ====================================

    const challengeToken =
      this.challengeToken;

    if (!challengeToken) {

      this.returnToCredentials(

        'Your authentication challenge is no longer available. Please sign in again.',

      );

      return;

    }


    // ====================================
    // Normalize Verification Code
    // ====================================

    this.mfaForm.controls.code.setValue(

      this.mfaForm.controls.code.value.trim(),

    );


    // ====================================
    // Validate MFA Form
    // ====================================

    if (this.mfaForm.invalid) {

      this.mfaForm.markAllAsTouched();

      this.errorMessage.set(

        'Please enter a valid six-digit verification code.',

      );

      return;

    }


    // ====================================
    // Retrieve Verification Code
    // ====================================

    const code =
      this.mfaForm.controls.code.value;


    // ====================================
    // Begin MFA Verification
    // ====================================

    this.isSaving.set(true);


    this.authenticationService
      .verifyMfa(

        challengeToken,

        code,

      )
      .pipe(

        takeUntilDestroyed(
          this.destroyRef,
        ),

        finalize(() => {

          this.isSaving.set(false);

        }),

      )
      .subscribe({

        next: result => {

          this.handleMfaResult(
            result,
          );

        },

        error: (error: unknown) => {

          this.handleMfaError(
            error,
          );

        },

      });

  }


  // ======================================
  // Handle Login Result
  // ======================================

  private handleLoginResult(

    result: LoginResult,

  ): void {

    switch (result.authenticationStatus) {

      // ==================================
      // Authenticated
      // ==================================

      case 'AUTHENTICATED':

        this.completeAuthentication();

        return;


      // ==================================
      // Two-Factor Authentication Required
      // ==================================

      case 'TWO_FACTOR_REQUIRED':

        this.beginMfaVerification(
          result,
        );

        return;


      // ==================================
      // Invalid Credentials
      // ==================================

      case 'INVALID_CREDENTIALS':

        this.errorMessage.set(

          'Invalid email or password.',

        );

        return;


      // ==================================
      // Password Change Required
      // ==================================

      case 'PASSWORD_CHANGE_REQUIRED':

        this.form.controls.password.reset();

        this.errorMessage.set(

          'You must change your password before signing in.',

        );

        return;


      // ==================================
      // Email Verification Required
      // ==================================

      case 'EMAIL_VERIFICATION_REQUIRED':

        this.form.controls.password.reset();

        this.errorMessage.set(

          'You must verify your email before signing in.',

        );

        return;


      // ==================================
      // Unsupported Authentication Status
      // ==================================

      default:

        this.returnToCredentials(

          'Unable to complete authentication.',

        );

    }

  }


  // ======================================
  // Begin MFA Verification
  // ======================================

  private beginMfaVerification(

    result: LoginResult,

  ): void {

    // ====================================
    // Validate MFA Challenge
    // ====================================

    if (

      result.requiresTwoFactorAuthentication !== true ||

      typeof result.challengeToken !== 'string' ||

      result.challengeToken.trim().length === 0

    ) {

      this.returnToCredentials(

        'Unable to establish a valid authentication challenge.',

      );

      return;

    }


    // ====================================
    // Store Challenge in Component Memory
    // ====================================

    this.challengeToken =
      result.challengeToken;


    // ====================================
    // Clear Sensitive Form Data
    // ====================================

    this.form.controls.password.reset();

    this.passwordVisible = false;

    this.mfaForm.reset();

    this.errorMessage.set(null);


    // ====================================
    // Switch to MFA Verification Stage
    // ====================================

    this._stage.set(
      'MFA_VERIFICATION',
    );

  }


  // ======================================
  // Handle MFA Result
  // ======================================

  private handleMfaResult(

    result: LoginResult,

  ): void {

    // ====================================
    // Clear Submitted Verification Code
    // ====================================

    this.mfaForm.reset();


    switch (result.authenticationStatus) {

      // ==================================
      // Authenticated
      // ==================================

      case 'AUTHENTICATED':

        this.completeAuthentication();

        return;


      // ==================================
      // Invalid Credentials
      // ==================================

      case 'INVALID_CREDENTIALS':

        this.returnToCredentials(

          'Verification failed. Please sign in again.',

        );

        return;


      // ==================================
      // Password Change Required
      // ==================================

      case 'PASSWORD_CHANGE_REQUIRED':

        this.returnToCredentials(

          'You must change your password before signing in.',

        );

        return;


      // ==================================
      // Email Verification Required
      // ==================================

      case 'EMAIL_VERIFICATION_REQUIRED':

        this.returnToCredentials(

          'You must verify your email before signing in.',

        );

        return;


      // ==================================
      // Unexpected Authentication Status
      // ==================================

      default:

        this.returnToCredentials(

          'Unable to complete two-factor authentication. Please sign in again.',

        );

    }

  }


  // ======================================
  // Complete Authentication
  // ======================================

  private completeAuthentication(): void {

    // ====================================
    // Clear Sensitive Authentication Data
    // ====================================

    this.clearMfaChallenge();

    this.form.controls.password.reset();

    this.passwordVisible = false;


    // ====================================
    // Validate Authenticated Session
    // ====================================

    if (

      !this.authenticationState
        .isAuthenticated() ||

      !this.authenticationState
        .hasValidSession()

    ) {

      this.authenticationState.clear();

      this.returnToCredentials(

        'Unable to establish an authenticated session.',

      );

      return;

    }


    // ====================================
    // Clear Authentication Error
    // ====================================

    this.errorMessage.set(null);


    // ====================================
    // Navigate to ATMS-ADM Dashboard
    // ====================================

    void this.router.navigateByUrl(

      '/app/dashboard',

      {
        replaceUrl: true,
      },

    );

  }


  // ======================================
  // Back to Sign In
  // ======================================

  backToSignIn(): void {

    if (this.isSaving()) {

      return;

    }

    this.returnToCredentials();

  }


  // ======================================
  // Return to Credential Authentication
  // ======================================

  private returnToCredentials(

    message: string | null = null,

  ): void {

    this.clearMfaChallenge();

    this.form.controls.password.reset();

    this.passwordVisible = false;

    this._stage.set(
      'CREDENTIALS',
    );

    this.errorMessage.set(
      message,
    );

  }


  // ======================================
  // Clear MFA Challenge
  // ======================================

  private clearMfaChallenge(): void {

    this.challengeToken = null;

    this.mfaForm.reset();

  }


  // ======================================
  // Handle Login Error
  // ======================================

  private handleLoginError(

    error: unknown,

  ): void {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        // ================================
        // Connection Failure
        // ================================

        case 0:

          this.errorMessage.set(

            'Unable to connect to the authentication server.',

          );

          return;


        // ================================
        // Invalid Credentials
        // ================================

        case 401:

          this.errorMessage.set(

            'Authentication failed. Please check your credentials and try again.',

          );

          return;


        // ================================
        // Access Denied
        // ================================

        case 403:

          this.errorMessage.set(

            'Authentication request was denied.',

          );

          return;


        // ================================
        // Too Many Requests
        // ================================

        case 429:

          this.errorMessage.set(

            'Too many sign-in attempts. Please try again later.',

          );

          return;


        // ================================
        // Other HTTP Errors
        // ================================

        default:

          if (error.status >= 500) {

            this.errorMessage.set(

              'The authentication server is temporarily unavailable.',

            );

            return;

          }

      }

    }


    // ====================================
    // Unexpected Authentication Error
    // ====================================

    this.errorMessage.set(

      'Unable to complete authentication. Please try again.',

    );

  }


  // ======================================
  // Handle MFA Verification Error
  // ======================================

  private handleMfaError(

    error: unknown,

  ): void {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        // ================================
        // Connection Failure
        // ================================

        case 0:

          this.returnToCredentials(

            'Unable to confirm authentication. Please sign in again.',

          );

          return;


        // ================================
        // Invalid or Expired Challenge
        // ================================

        case 400:

        case 401:

        case 403:

        case 410:

          this.returnToCredentials(

            'Verification failed or the authentication challenge has expired. Please sign in again.',

          );

          return;


        // ================================
        // Too Many Verification Attempts
        // ================================

        case 429:

          this.returnToCredentials(

            'Too many verification attempts. Please try again later.',

          );

          return;


        // ================================
        // Other HTTP Errors
        // ================================

        default:

          if (error.status >= 500) {

            this.returnToCredentials(

              'The authentication server is temporarily unavailable. Please sign in again.',

            );

            return;

          }

      }

    }


    // ====================================
    // Unexpected MFA Verification Error
    // ====================================

    this.returnToCredentials(

      'Unable to complete two-factor authentication. Please sign in again.',

    );

  }

}
