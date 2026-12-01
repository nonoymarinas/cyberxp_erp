// ========================================
// MFA Verification Request
// ========================================

export interface MfaVerificationRequest {

  // ======================================
  // Authentication Challenge
  // ======================================

  readonly challengeToken: string;


  // ======================================
  // Client Instance
  // ======================================

  readonly clientInstanceId: string;


  // ======================================
  // Authenticator Verification Code
  // ======================================

  readonly code: string;

}