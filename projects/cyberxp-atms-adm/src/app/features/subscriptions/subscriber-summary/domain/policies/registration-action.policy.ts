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

  const isPending = status === 'PENDING';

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
        !isPending ||
        !access.canEdit,
    },

    {
      action: 'CANCEL',
      label: 'Cancel Registration',
      disabled:
        !isPending ||
        !access.canCancel,
    },

  ];

}