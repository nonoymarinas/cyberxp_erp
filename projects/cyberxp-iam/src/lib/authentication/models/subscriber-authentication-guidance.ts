export interface SubscriberAuthenticationGuidance {
  mfaRequired: boolean;
  mfaEnrolled: boolean;
  nextAuthenticationAction: 'CREATE_PASSWORD' | 'SIGN_IN' | 'TWO_FACTOR_REQUIRED' | 'MFA_ENROLLMENT_REQUIRED';
}

export function describeSubscriberMfa(policy?: SubscriberAuthenticationGuidance | null) {
  if (policy?.nextAuthenticationAction === 'TWO_FACTOR_REQUIRED' && policy.mfaEnrolled) {
    return { title: 'Use your authenticator', text: 'When prompted during sign-in, enter the verification code from your authenticator app.' };
  }
  if (policy?.nextAuthenticationAction === 'MFA_ENROLLMENT_REQUIRED' && policy.mfaRequired && !policy.mfaEnrolled) {
    return { title: 'Protect your account (required)', text: 'For your account’s protection, you must set up two-factor authentication using an authenticator app on your mobile phone before accessing CyberXP.' };
  }
  if (policy?.mfaRequired === false && policy.mfaEnrolled === false) {
    return { title: 'Protect your account (optional)', text: 'You may enable two-factor authentication for additional account protection at any time through your account settings.' };
  }
  return { title: 'Protect your account', text: 'CyberXP will show you any additional security steps when you activate your account or sign in.' };
}
