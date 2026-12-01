// ========================================
// Registration Action
// ========================================

export type RegistrationAction =
  | 'VIEW'
  | 'EDIT'
  | 'CANCEL';

// ========================================
// Registration Action Item
// ========================================

export interface RegistrationActionItem {

  readonly action: RegistrationAction;

  readonly label: string;

  readonly disabled: boolean;

}