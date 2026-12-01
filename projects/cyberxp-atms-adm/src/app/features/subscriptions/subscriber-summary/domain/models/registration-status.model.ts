// ========================================
// Registration Status
// ========================================

export type RegistrationStatus =
  | 'COMPLETED'
  | 'PENDING'
  | 'EXPIRED'
  | 'CANCELLED';

// ========================================
// Registration Filter
// ========================================

export type RegistrationFilter =
  | 'ALL'
  | RegistrationStatus;