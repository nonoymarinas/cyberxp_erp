// ========================================
// Registration Status
// ========================================

export type RegistrationStatus =
  | 'PENDING'
  | 'COMPLIED'
  | 'APPROVED'
  | 'EXPIRED'
  | 'CANCELLED';

// ========================================
// Registration Filter
// ========================================

export type RegistrationFilter =
  | 'ALL'
  | RegistrationStatus;
