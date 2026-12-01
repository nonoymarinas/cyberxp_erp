import {
  CanDeactivateFn,
} from '@angular/router';


// ========================================
// Domain Models
// ========================================

import {
  CreateUserStatus,
} from '../domain/models/create-user-status.model';


// ========================================
// Deactivation Contract
// ========================================

export interface CreateUserDeactivationContract {

  getCreationStatus(): CreateUserStatus;

}


// ========================================
// Create User Deactivation Guard
// ========================================

export const createUserDeactivationGuard:
  CanDeactivateFn<CreateUserDeactivationContract> =

  (component) => {

    // ====================================
    // Retrieve Current Creation Status
    // ====================================

    const status =
      component.getCreationStatus();


    // ====================================
    // Evaluate Navigation
    // ====================================

    switch (status) {

      // ==================================
      // Active Submission
      // ==================================

      case 'SUBMITTING':

        return false;


      // ==================================
      // Uncertain Creation Outcome
      // ==================================

      case 'UNCERTAIN':

        return window.confirm(

          'The user creation outcome has not ' +

          'been confirmed.\n\n' +

          'The account may already exist. ' +

          'Verify the account status before ' +

          'attempting another creation.\n\n' +

          'Are you sure you want to leave this page?',

        );


      // ==================================
      // Safe Navigation
      // ==================================

      case 'IDLE':

      case 'SUCCESS':

      case 'FAILED':

        return true;


      // ==================================
      // Fail Closed
      // ==================================

      default:

        return false;

    }

  };