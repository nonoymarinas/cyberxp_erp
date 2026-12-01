import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';

import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
} from '@angular/router';

import {
  takeUntilDestroyed,
} from '@angular/core/rxjs-interop';


// ========================================
// CyberXP UI Components
// ========================================

import {
  CxpInputText,
  CxpInputSelect,
} from 'cyberxp-ui';


// ========================================
// CyberXP IAM
// ========================================

import {
  AuthenticationState,
  AdministrativeAccessState,
  IAM_ADMIN_PERMISSIONS,
} from 'cyberxp-iam';


// ========================================
// Domain Constants
// ========================================

import {
  CREATE_USER_VALIDATION,
} from '../../../domain/constants/create-user-validation';


// ========================================
// Domain Models
// ========================================

import {
  CreateUserRequest,
} from '../../../domain/models/create-user-request.model';

import {
  CreateUserStatus,
} from '../../../domain/models/create-user-status.model';


// ========================================
// Application State
// ========================================

import {
  CreateUserState,
} from '../../../application/state/create-user.state';


// ========================================
// Deactivation Contract
// ========================================

import type {
  CreateUserDeactivationContract,
} from '../../../guards/create-user-deactivation.guard';


// ========================================
// Create User Page
// ========================================

@Component({

  selector: 'app-create-user',

  standalone: true,

  imports: [

    ReactiveFormsModule,

    CxpInputText,

    CxpInputSelect,

  ],

  providers: [

    CreateUserState,

  ],

  templateUrl: './create-user.html',

  styleUrl: './create-user.css',

  changeDetection:
    ChangeDetectionStrategy.OnPush,

})
export class CreateUser
  implements CreateUserDeactivationContract {

  // ======================================
  // Dependencies
  // ======================================

  private readonly router =
    inject(Router);

  private readonly route =
    inject(ActivatedRoute);

  private readonly destroyRef =
    inject(DestroyRef);

  private readonly authenticationState =
    inject(AuthenticationState);

  private readonly administrativeAccessState =
    inject(AdministrativeAccessState);

  readonly state =
    inject(CreateUserState);


  // ======================================
  // Validation Configuration
  // ======================================

  readonly validation =
    CREATE_USER_VALIDATION;


  // ======================================
  // Local Page State
  // ======================================

  private currentSessionGuid:
    string | null = null;

  private initialTenantSelectionCompleted =
    false;

  private requestedTenantId:
    number | null = null;

  readonly submitted =
    signal(false);

  readonly tenantSelectionError =
    signal<string | null>(null);

  readonly outcomeVerified =
    signal(false);

  private readonly formRevision =
    signal(0);


  // ======================================
  // Reactive Form
  // ======================================

  readonly form = new FormGroup({

    username: new FormControl('', {

      nonNullable: true,

      validators: [

        control =>
          this.validateUsername(control),

      ],

    }),

    displayName: new FormControl('', {

      nonNullable: true,

      validators: [

        control =>
          this.validateDisplayName(control),

      ],

    }),

    email: new FormControl('', {

      nonNullable: true,

      validators: [

        control =>
          this.validateEmail(control),

      ],

    }),

  });


  // ======================================
  // Tenant Options
  // ======================================

  readonly tenantOptions = computed(() =>

    this.state.authorizedTenants().map(

      tenant => ({

        value: tenant.tenantId,

        label: tenant.tenantName,

        disabled: false,

      }),

    ),

  );


  // ======================================
  // Form Availability
  // ======================================

  readonly canEditForm = computed(() =>

    this.state.hasAuthorizedTenant() &&

    !this.state.isTenantsLoading() &&

    (

      this.state.isIdle() ||

      this.state.isFailed()

    ),

  );


  // ======================================
  // Form Validity
  // ======================================

  readonly isFormValid = computed(() => {

    this.formRevision();

    return this.form.valid;

  });


  // ======================================
  // Submit Availability
  // ======================================

  readonly canSubmit = computed(() =>

    this.state.canSubmit() &&

    this.canEditForm() &&

    this.isFormValid(),

  );


  // ======================================
  // User Accounts Access
  // ======================================

  readonly canViewUserAccounts =
    computed(() => {

      return (

        this.authenticationState.isAuthenticated() &&

        this.authenticationState.hasValidSession() &&

        this.administrativeAccessState.isLoaded() &&

        this.administrativeAccessState
          .hasAnyTenantPermission(

            IAM_ADMIN_PERMISSIONS
              .tenant.users.read,

          )

      );

    });


  // ======================================
  // Constructor
  // ======================================

  constructor() {

    // ====================================
    // Initialize Application State
    // ====================================

    this.state.initialize();


    // ====================================
    // Track Form Changes
    // ====================================

    this.form.events.pipe(

      takeUntilDestroyed(
        this.destroyRef,
      ),

    ).subscribe(() => {

      this.formRevision.update(
        revision => revision + 1,
      );

    });


    // ====================================
    // Read Tenant Navigation Hint
    // ====================================

    this.route.queryParamMap.pipe(

      takeUntilDestroyed(
        this.destroyRef,
      ),

    ).subscribe(params => {

      const rawTenantId =
        params.get('tenantId');

      this.requestedTenantId =
        this.parseTenantId(rawTenantId);

      if (

        rawTenantId !== null &&

        this.requestedTenantId === null

      ) {

        this.tenantSelectionError.set(

          'The requested tenant is invalid. ' +

          'Select an authorized tenant.',

        );

      }

      if (

        this.state.isIdle() ||

        this.state.isFailed()

      ) {

        this.initialTenantSelectionCompleted =
          false;

        this.initializeTenantSelection();

      }

    });


    // ====================================
    // Synchronize Tenant Selection
    // ====================================

    effect(() => {

      const sessionGuid =
        this.authenticationState.sessionGuid();

      const isAuthenticated =
        this.authenticationState.isAuthenticated();

      const hasValidSession =
        this.authenticationState.hasValidSession();

      this.state.isTenantsLoaded();

      this.state.authorizedTenants();

      this.state.canSelectTenant();

      untracked(() => {

        if (

          !sessionGuid ||

          !isAuthenticated ||

          !hasValidSession

        ) {

          if (this.currentSessionGuid !== null) {

            this.currentSessionGuid = null;

            this.requestedTenantId = null;

            this.initialTenantSelectionCompleted =
              false;

            this.resetForm();

          }

          return;

        }

        if (

          this.currentSessionGuid !==
            sessionGuid

        ) {

          if (this.currentSessionGuid !== null) {

            this.requestedTenantId = null;

            this.resetForm();

          }

          this.currentSessionGuid =
            sessionGuid;

          this.initialTenantSelectionCompleted =
            false;

        }

        this.initializeTenantSelection();

      });

    });


    // ====================================
    // Synchronize Form Availability
    // ====================================

    effect(() => {

      const canEdit =
        this.canEditForm();

      untracked(() => {

        if (canEdit) {

          if (this.form.disabled) {

            this.form.enable();

          }

        } else {

          if (this.form.enabled) {

            this.form.disable();

          }

        }

      });

    });

  }


  // ======================================
  // Initialize Tenant Selection
  // ======================================

  private initializeTenantSelection(): void {

    if (

      this.initialTenantSelectionCompleted ||

      !this.state.isTenantsLoaded() ||

      !this.state.canSelectTenant()

    ) {

      return;

    }

    const tenants =
      this.state.authorizedTenants();

    this.initialTenantSelectionCompleted =
      true;


    // ====================================
    // Requested Tenant
    // ====================================

    if (this.requestedTenantId !== null) {

      const requestedTenantId =
        this.requestedTenantId;

      const isAuthorized =
        tenants.some(

          tenant =>
            tenant.tenantId ===
              requestedTenantId,

        );

      if (isAuthorized) {

        this.state.selectTenant(
          requestedTenantId,
        );

        this.tenantSelectionError.set(null);

      } else {

        this.state.selectTenant(null);

        this.tenantSelectionError.set(

          'You cannot create users for the ' +

          'requested tenant. Select an ' +

          'authorized tenant.',

        );

      }

      return;

    }


    // ====================================
    // Automatically Select Single Tenant
    // ====================================

    if (

      tenants.length === 1 &&

      this.state.tenantId() === null &&

      this.tenantSelectionError() === null

    ) {

      this.state.selectTenant(
        tenants[0].tenantId,
      );

    }

  }


  // ======================================
  // Parse Tenant Identifier
  // ======================================

  private parseTenantId(
    value: string | null,
  ): number | null {

    if (

      value === null ||

      !/^[1-9][0-9]*$/.test(value)

    ) {

      return null;

    }

    const tenantId =
      Number(value);

    return Number.isSafeInteger(tenantId)

      ? tenantId

      : null;

  }


  // ======================================
  // Tenant Selection Changed
  // ======================================

  onTenantChange(
    value: string | number | null,
  ): void {

    if (!this.state.canSelectTenant()) {

      return;

    }

    this.initialTenantSelectionCompleted =
      true;

    this.requestedTenantId = null;

    this.tenantSelectionError.set(null);

    if (value === null) {

      this.state.selectTenant(null);

      return;

    }

    if (

      typeof value !== 'number' ||

      !Number.isSafeInteger(value) ||

      value <= 0

    ) {

      this.state.selectTenant(null);

      this.tenantSelectionError.set(
        'Select a valid tenant.',
      );

      return;

    }

    const isAuthorized =
      this.state.authorizedTenants().some(

        tenant =>
          tenant.tenantId === value,

      );

    if (!isAuthorized) {

      this.state.selectTenant(null);

      this.tenantSelectionError.set(
        'The selected tenant is not authorized.',
      );

      return;

    }

    this.state.selectTenant(value);

  }


  // ======================================
  // Validate Username
  // ======================================

  private validateUsername(
    control: AbstractControl,
  ): ValidationErrors | null {

    const value =
      String(control.value ?? '').trim();

    const validation =
      CREATE_USER_VALIDATION.username;

    if (!value) {

      return {
        required: true,
      };

    }

    if (

      value.length <
        validation.minLength

    ) {

      return {
        minlength: true,
      };

    }

    if (

      value.length >
        validation.maxLength

    ) {

      return {
        maxlength: true,
      };

    }

    if (!validation.pattern.test(value)) {

      return {
        pattern: true,
      };

    }

    return null;

  }


  // ======================================
  // Validate Display Name
  // ======================================

  private validateDisplayName(
    control: AbstractControl,
  ): ValidationErrors | null {

    const value =
      String(control.value ?? '').trim();

    if (!value) {

      return {
        required: true,
      };

    }

    if (

      value.length >
        CREATE_USER_VALIDATION
          .displayName.maxLength

    ) {

      return {
        maxlength: true,
      };

    }

    return null;

  }


  // ======================================
  // Validate Email
  // ======================================

  private validateEmail(
    control: AbstractControl,
  ): ValidationErrors | null {

    const value =
      String(control.value ?? '').trim();

    if (!value) {

      return null;

    }

    if (

      value.length >
        CREATE_USER_VALIDATION.email.maxLength

    ) {

      return {
        maxlength: true,
      };

    }

    return Validators.email(

      new FormControl(value, {

        nonNullable: true,

      }),

    );

  }


  // ======================================
  // Field Validation Visibility
  // ======================================

  isFieldInvalid(
    field: 'username' | 'displayName' | 'email',
  ): boolean {

    this.formRevision();

    const control =
      this.form.controls[field];

    return (

      control.invalid &&

      (

        control.touched ||

        this.submitted()

      )

    );

  }


  // ======================================
  // Username Error
  // ======================================

  getUsernameError(): string {

    const control =
      this.form.controls.username;

    if (control.hasError('required')) {

      return 'Username is required.';

    }

    if (control.hasError('minlength')) {

      return 'Username must contain at least 4 characters.';

    }

    if (control.hasError('maxlength')) {

      return 'Username must not exceed 100 characters.';

    }

    if (control.hasError('pattern')) {

      return 'Enter a valid username.';

    }

    return '';

  }


  // ======================================
  // Display Name Error
  // ======================================

  getDisplayNameError(): string {

    const control =
      this.form.controls.displayName;

    if (control.hasError('required')) {

      return 'Display name is required.';

    }

    if (control.hasError('maxlength')) {

      return 'Display name must not exceed 200 characters.';

    }

    return '';

  }


  // ======================================
  // Email Error
  // ======================================

  getEmailError(): string {

    const control =
      this.form.controls.email;

    if (control.hasError('maxlength')) {

      return 'Email address must not exceed 255 characters.';

    }

    if (control.hasError('email')) {

      return 'Enter a valid email address.';

    }

    return '';

  }


  // ======================================
  // Submit Create User
  // ======================================

  onSubmit(): void {

    if (!this.state.canSubmit()) {

      return;

    }

    this.submitted.set(true);

    this.form.markAllAsTouched();

    if (

      !this.canEditForm() ||

      !this.form.valid

    ) {

      return;

    }

    const tenantId =
      this.state.tenantId();

    if (tenantId === null) {

      return;

    }

    const values =
      this.form.getRawValue();

    const request: CreateUserRequest = {

      tenantId,

      username:
        values.username.trim(),

      displayName:
        values.displayName.trim(),

      email:
        values.email.trim() || null,

    };

    this.outcomeVerified.set(false);

    this.state.submit(request);

  }


  // ======================================
  // Retry Administrative Access
  // ======================================

  onRetryTenants(): void {

    this.initialTenantSelectionCompleted =
      false;

    this.state.retryAdministrativeAccess();

  }


  // ======================================
  // Create Another User
  // ======================================

  onCreateAnother(): void {

    if (!this.state.isSuccess()) {

      return;

    }

    this.state.createAnother();

    if (this.state.isIdle()) {

      this.resetForm();

    }

  }


  // ======================================
  // Uncertain Outcome Acknowledgment
  // ======================================

  onOutcomeVerifiedChange(
    event: Event,
  ): void {

    const input =
      event.target as HTMLInputElement;

    this.outcomeVerified.set(
      input.checked,
    );

  }


  // ======================================
  // Continue After Verification
  // ======================================

  onAcknowledgeOutcome(): void {

    if (

      !this.state.isUncertain() ||

      !this.outcomeVerified()

    ) {

      return;

    }

    this.state.acknowledgeUncertainOutcome(
      true,
    );

    if (this.state.isIdle()) {

      this.resetForm();

    }

  }


  // ======================================
  // Reset Form
  // ======================================

  private resetForm(): void {

    this.form.reset({

      username: '',

      displayName: '',

      email: '',

    });

    this.submitted.set(false);

    this.outcomeVerified.set(false);

    this.tenantSelectionError.set(null);

  }


  // ======================================
  // Return to User Accounts or Home
  // ======================================

  onCancel(): void {

    if (this.state.isSubmitting()) {

      return;

    }

    const destination =
      this.canViewUserAccounts()

        ? '/app/user-accounts'

        : '/app/home';

    void this.router.navigate([
      destination,
    ]);

  }


  // ======================================
  // Deactivation Contract
  // ======================================

  getCreationStatus(): CreateUserStatus {

    return this.state.status();

  }

}