// ========================================
// IAM Configuration Model
// ========================================

export interface IamConfig {

  // ========================================
  // API Configuration
  // ========================================

  readonly apiBaseUrl: string;

  // ========================================
  // Navigation Configuration
  // ========================================

  readonly loginUrl: string;

  readonly launchpadUrl: string;

  // ========================================
  // CSRF Configuration
  // ========================================

  readonly csrfHeaderName: string;

  readonly csrfHeaderValue: string;
}