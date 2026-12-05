import { LoginForm, MfaEnrollmentForm } from 'cyberxp-iam';

import {
  Component,
  DestroyRef,
  computed,
  inject,
  isDevMode,
  signal,
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  Router,
} from '@angular/router';

import {
  HttpErrorResponse,
} from '@angular/common/http';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
  finalize,
  Subject,
  takeUntil,
  timer,
} from 'rxjs';


// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpInputText,
  CxpIconCyberxpApp,
  CxpButton,
} from 'cyberxp-ui';


// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationService,
  createLoginCredentialsForm,
  AuthenticationState,
  LoginResult,
} from 'cyberxp-iam';


// ========================================
// Login Stage
// ========================================

type LoginStage =
  | 'CREDENTIALS'
  | 'PASSWORD_CHANGE'
  | 'INITIAL_MFA_ENROLLMENT'
  | 'MFA_VERIFICATION';


// ========================================
// Login Component
// ========================================

@Component({

  selector: 'app-login',

  standalone: true,

  imports: [


    CxpInputText,

    CxpIconCyberxpApp,


    ReactiveFormsModule,

    CxpButton,
    LoginForm,
    MfaEnrollmentForm,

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

  readonly passwordChanged = signal(false);
  readonly initialMfaCompleted = signal(false);
  readonly enrollmentUri = signal<string | null>(null);
  readonly enrollmentAccount = signal('');
  readonly mfaPreview = isDevMode() && location.hostname === 'localhost' && location.port === '4250'
    && new URLSearchParams(location.search).get('preview') === 'mfa-qr';
  private readonly enrollmentCancelled = new Subject<void>();
  private enrollmentExpiresAt = 0;
  private initialMfaToken: string | null = null;
  private enrollmentGuid: string | null = null;
  readonly passwordChangeForm = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(15), Validators.maxLength(128)]],
    confirmPassword: ['', [Validators.required, Validators.maxLength(128)]],
  });
  private passwordChangeToken: string | null = null;



  // ======================================
  // Login Form
  // ======================================

  readonly createAccountUrl = location.hostname === 'localhost' ? 'https://localhost:4249/subscribe' : 'https://www-staging.cyberxp.ai/subscribe';
  readonly accountPortalUrl = location.hostname === 'localhost' ? 'https://localhost:4248' : 'https://atms-staging.cyberxp.ai';
  readonly form = createLoginCredentialsForm(this.fb);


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
    if (this.mfaPreview) {
      const account = 'demo@cyberxp.example';
      const demoKey = 'JBSWY3DPEHPK3PXP';
      this.enrollmentAccount.set(account);
      this.enrollmentUri.set('otpauth://totp/CyberXP:' + encodeURIComponent(account)
        + '?secret=' + demoKey + '&issuer=CyberXP');
      this._stage.set('INITIAL_MFA_ENROLLMENT');
    }

    this.destroyRef.onDestroy(() => {

      this.challengeToken = null;

      this.form.controls.password.reset();

      this.mfaForm.reset();
      this.clearPasswordChange();
      this.clearInitialMfa();

    });

  }


  // ======================================
  // Password Visibility
  // ======================================




  // ======================================
  // Sign In
  // ======================================

  signIn(): void {
    this.passwordChanged.set(false);
    this.initialMfaCompleted.set(false);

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

      case 'MFA_ENROLLMENT_REQUIRED':
        this.form.controls.password.reset();

        if (!result.requiresMfaEnrollment || result.challengeToken?.length !== 43) {
          this.returnToCredentials('Authenticator setup is unavailable. Please sign in again.');
          return;
        }

        this.clearInitialMfa();
        this.initialMfaToken = result.challengeToken;
        this.enrollmentAccount.set(this.form.controls.email.value.trim());
        this._stage.set('INITIAL_MFA_ENROLLMENT');
        // Begin after the sign-in request has released the pending state.
        queueMicrotask(() => {
          if (!this.destroyRef.destroyed && this.stage() === 'INITIAL_MFA_ENROLLMENT') {
            this.beginInitialMfa();
          }
        });
        return;

      case 'PASSWORD_CHANGE_REQUIRED':
        this.form.controls.password.reset();

        if (!result.challengeToken || result.challengeToken.length !== 43) {
          this.returnToCredentials('The password change challenge is unavailable. Please sign in again.');
          return;
        }

        this.clearPasswordChange();
        this.passwordChangeToken = result.challengeToken;
        this._stage.set('PASSWORD_CHANGE');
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


  private beginInitialMfa(): void {
    const token = this.initialMfaToken;
    if (!token || this.enrollmentGuid) return;

    this.errorMessage.set(null);
    this.isSaving.set(true);
    this.authenticationService.beginInitialMfaEnrollment(token)
      .pipe(takeUntil(this.enrollmentCancelled), takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: setup => {
          let uri: URL;
          try {
            uri = new URL(setup.enrollmentUri);
          } catch {
            this.returnToCredentials('Authenticator setup is unavailable. Please sign in again.');
            return;
          }

          const key = uri.searchParams.get('secret');
          const account = this.enrollmentAccount();
          const expires = Date.parse(setup.expiresAt);
          if (uri.protocol !== 'otpauth:' || uri.hostname !== 'totp' || !key || !account ||
              !setup.authenticatorGuid || !Number.isFinite(expires) || expires <= Date.now()) {
            this.returnToCredentials('Authenticator setup is unavailable or expired. Please sign in again.');
            return;
          }

          // The API supplies the secret and TOTP parameters. Only the authenticator label changes.
          uri.pathname = '/CyberXP:' + encodeURIComponent(account);
          uri.searchParams.set('issuer', 'CyberXP');
          this.enrollmentGuid = setup.authenticatorGuid;
          this.enrollmentExpiresAt = expires;
          this.enrollmentUri.set(uri.toString());
          this.updateEnrollmentTime();
          timer(250, 250).pipe(takeUntil(this.enrollmentCancelled), takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.updateEnrollmentTime());
        },
        error: () => this.returnToCredentials('Authenticator setup could not start. Please sign in again.'),
      });
  }

  private updateEnrollmentTime(): void {
    if (Date.now() >= this.enrollmentExpiresAt) {
      this.returnToCredentials('Authenticator setup expired. Sign in again to generate a new QR code.');
    }
  }

  confirmInitialMfa(code: string): void {
    if (this.mfaPreview) return;
    const token = this.initialMfaToken;
    const factor = this.enrollmentGuid;
    if (this.isSaving() || !token || !factor) return;
    if (Date.now() >= this.enrollmentExpiresAt) {
      this.updateEnrollmentTime();
      return;
    }

    this.errorMessage.set(null);
    this.isSaving.set(true);
    this.authenticationService.confirmInitialMfaEnrollment(token, factor, code)
      .pipe(takeUntil(this.enrollmentCancelled), takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: requiresLogin => {
          this.returnToCredentials(requiresLogin ? null : 'Please sign in again to continue.');
          this.initialMfaCompleted.set(requiresLogin);
        },
        error: () => {
          this.mfaForm.reset();
          this.errorMessage.set('That code could not be verified. Try a current code or sign in again if setup expired.');
        },
      });
  }

  private clearInitialMfa(): void {
    this.enrollmentCancelled.next();
    this.initialMfaToken = null;
    this.enrollmentGuid = null;
    this.enrollmentExpiresAt = 0;
    this.enrollmentUri.set(null);
    this.enrollmentAccount.set('');
    this.mfaForm.reset();
  }

  changePassword(): void {
    if (this.isSaving()) {
      return;
    }

    const challenge = this.passwordChangeToken;
    if (!challenge) {
      this.returnToCredentials('Please sign in again to change your password.');
      return;
    }

    const { newPassword, confirmPassword } = this.passwordChangeForm.getRawValue();
    if (this.passwordChangeForm.invalid || newPassword !== confirmPassword) {
      this.errorMessage.set('Enter matching passwords between 15 and 128 characters.');
      return;
    }

    this.errorMessage.set(null);
    this.isSaving.set(true);
    this.authenticationService.changeRequiredPassword(challenge, newPassword, confirmPassword)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: requiresLogin => {
          this.returnToCredentials(requiresLogin ? null : 'Please sign in again to continue.');
          this.passwordChanged.set(requiresLogin);
        },
        error: () => this.returnToCredentials(
          'Your password could not be changed. Sign in again to get a new challenge.',
        ),
      });
  }

  private clearPasswordChange(): void {
    this.passwordChangeToken = null;
    this.passwordChangeForm.reset();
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
    this.clearPasswordChange();
    this.clearInitialMfa();

    this.form.controls.password.reset();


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
