import {
  RegistrationStatus,
} from '../models/registration-status.model';

import {
  RegistrationActionItem,
} from '../models/registration-action.model';

// ========================================
// Registration Action Access
// ========================================

export interface RegistrationActionAccess {

  readonly canRead: boolean;

  readonly canEdit: boolean;

  readonly canCancel: boolean;

}

// ========================================
// Registration Action Policy
// ========================================

export function getRegistrationActions(
  status: RegistrationStatus,
  access: RegistrationActionAccess,
): readonly RegistrationActionItem[] {

  const isOpen = status === 'PENDING' || status === 'COMPLIED';

  return [

    {
      action: 'VIEW',
      label: 'View Registration',
      disabled: !access.canRead,
    },

    {
      action: 'EDIT',
      label: 'Edit Registration',
      disabled:
        !isOpen ||
        !access.canEdit,
    },

    { action: 'REVIEW_VERIFICATION', label: 'Review Verification', disabled: !access.canRead },
    { action: 'RESEND_VERIFICATION', label: 'Resend Verification', disabled: true },
    { action: 'APPROVE', label: 'Approve Registration', disabled: true },

    {
      action: 'CANCEL',
      label: 'Cancel Registration',
      disabled:
        !isOpen ||
        !access.canCancel,
    },

    { action: 'VIEW_HISTORY', label: 'View History', disabled: !access.canRead },

  ];

}
