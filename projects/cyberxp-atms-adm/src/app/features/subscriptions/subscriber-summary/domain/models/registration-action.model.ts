// ========================================
// Registration Action
// ========================================

export type RegistrationAction =
  | 'VIEW'
  | 'EDIT'
  | 'REVIEW_VERIFICATION'
  | 'RESEND_VERIFICATION'
  | 'APPROVE'
  | 'VIEW_HISTORY'
  | 'CANCEL';

// ========================================
// Registration Action Item
// ========================================

export interface RegistrationActionItem {

  readonly action: RegistrationAction;

  readonly label: string;

  readonly disabled: boolean;

}
