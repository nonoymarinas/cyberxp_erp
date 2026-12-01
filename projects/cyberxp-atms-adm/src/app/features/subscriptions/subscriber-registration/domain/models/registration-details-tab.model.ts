// ========================================
// Registration Details Tab
// ========================================

export type RegistrationDetailsTab =
  | 'OVERVIEW'
  | 'VERIFICATION'
  | 'HISTORY';

// ========================================
// Registration Details Tab Item
// ========================================

export interface RegistrationDetailsTabItem {

  readonly code: RegistrationDetailsTab;

  readonly label: string;

  readonly disabled: boolean;

}