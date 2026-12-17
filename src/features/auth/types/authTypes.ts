export type AuthMode =
  | 'credentials'
  | 'method-selection'
  | 'email-code'
  | 'authenticator-code'
  | 'authenticator-setup'
  | 'authenticated';

export type AuthMethod = 'email' | 'authenticator';

export type AuthChallenge = {
  showMethodSelection: boolean;
  emailCodeRequired: boolean;
  authenticatorCodeRequired: boolean;
  authenticatorSetupRequired: boolean;
  authenticatorConfigured: boolean;
};

export type LoginResult =
  | { kind: 'authenticated' }
  | { kind: 'verification-required'; challenge: AuthChallenge }
  | { kind: 'rejected'; message: string; requiresWebVerification: boolean };

export type VerificationResult = {
  isValid: boolean;
  message?: string;
};

export type AuthenticatorSetup = {
  qrImageUrl: string;
  manualKey: string;
};
