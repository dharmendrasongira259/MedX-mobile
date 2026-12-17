import {
  ApiError,
  hasAuthenticatedSession,
  initializeSession,
  postForm,
  requestHandlerUrl,
} from '../../../shared/api/apiClient';
import { API_CONFIG } from '../../../shared/config/apiConfig';
import { sha256Hex } from '../../../shared/lib/hash';
import type {
  AuthChallenge,
  AuthenticatorSetup,
  LoginResult,
  VerificationResult,
} from '../types/authTypes';

type Credentials = { username: string; password: string };

export async function restoreAuthenticatedSession() {
  return hasAuthenticatedSession();
}

function readString(record: Record<string, unknown>, key: string) {
  const value = record[key];
  return value === null || value === undefined ? '' : String(value);
}

function isEnabled(value: unknown) {
  return String(value ?? '').trim() === '1';
}

function firstRecord(records: Record<string, unknown>[]) {
  if (!records[0]) {
    throw new ApiError(
      'MedX Global returned an empty response. Please try again.',
    );
  }
  return records[0];
}

function serverMessage(record: Record<string, unknown>, fallback: string) {
  return (
    readString(record, 'Error') || readString(record, 'message') || fallback
  );
}

export async function login(credentials: Credentials): Promise<LoginResult> {
  await initializeSession();

  const records = await postForm(API_CONFIG.loginUrl, {
    UserName: credentials.username,
    Password: sha256Hex(credentials.password),
    p_ipaddress: '',
    p_url: API_CONFIG.loginPageUrl,
    p_colorthemCode: 'white',
  });
  const record = firstRecord(records);

  if (isEnabled(record.isauthemailsend)) {
    const authenticatorConfigured = isEnabled(record.isGoogleAuthSetUp);
    const challenge: AuthChallenge = {
      showMethodSelection: isEnabled(record.showUserPrefrenceScreen),
      emailCodeRequired: isEnabled(record.showUserEmailAuthScreen),
      authenticatorSetupRequired:
        isEnabled(record.showGAuthSetUpScreen) && !authenticatorConfigured,
      authenticatorCodeRequired:
        isEnabled(record.showGAuthSetUpScreen) && authenticatorConfigured,
      authenticatorConfigured,
    };

    return { kind: 'verification-required', challenge };
  }

  if (readString(record, 'result').toLowerCase().trim() === 'success') {
    return { kind: 'authenticated' };
  }

  return {
    kind: 'rejected',
    message: serverMessage(
      record,
      'We could not sign you in. Check your details and try again.',
    ),
    requiresWebVerification:
      (Number(readString(record, 'p_userattempt')) >= 1 &&
        Number(readString(record, 'p_userattempt')) <= 2) ||
      (Number(readString(record, 'p_IPAttempt')) >= 1 &&
        Number(readString(record, 'p_IPAttempt')) <= 4),
  };
}

export async function sendEmailCode() {
  const records = await postForm(requestHandlerUrl('resendauthcode'), {});
  const record = firstRecord(records);
  const result = readString(record, 'p_result');

  if (result === '1') {
    return serverMessage(
      record,
      'A verification code was sent to your registered email.',
    );
  }

  throw new ApiError(
    readString(record, 'p_error') ||
      'We could not send a verification code. Please try again.',
  );
}

export async function verifyEmailCode(
  code: string,
): Promise<VerificationResult> {
  const records = await postForm(requestHandlerUrl('checkauthcode'), {
    authcode: code,
  });
  const record = firstRecord(records);
  const result = readString(record, 'result');

  if (result === '1') {
    return { isValid: true };
  }

  return {
    isValid: false,
    message: serverMessage(
      record,
      'That verification code is not valid. Try again.',
    ),
  };
}

export async function getAuthenticatorSetup(): Promise<AuthenticatorSetup> {
  const records = await postForm(requestHandlerUrl('getgooglesetupcode'), {
    authenticationTitle: 'Med-XLogin',
  });
  const first = firstRecord(records);
  const second = records[1] ?? {};
  const rawQrImageUrl = readString(first, 'QRImageURL');
  const manualKey = readString(second, 'menualEnterKey');

  if (!rawQrImageUrl) {
    throw new ApiError(
      readString(first, 'p_error') ||
        'Authenticator setup is unavailable right now.',
    );
  }

  const qrImageUrl = resolveQrImageUrl(rawQrImageUrl);

  return { qrImageUrl, manualKey };
}

export async function verifyAuthenticatorCode(
  code: string,
): Promise<VerificationResult> {
  const records = await postForm(requestHandlerUrl('verifygoogleauthcode'), {
    pin: code,
  });
  const record = firstRecord(records);
  const result = readString(record, 'validateResult').toLowerCase();

  if (result === 'true') {
    return { isValid: true };
  }

  return {
    isValid: false,
    message:
      readString(record, 'p_error') ||
      'That authenticator code is not valid. Try again.',
  };
}

function resolveQrImageUrl(value: string) {
  if (/^(https?:|data:)/i.test(value)) {
    return value;
  }
  if (value.startsWith('//')) {
    return `https:${value}`;
  }
  if (value.startsWith('/')) {
    return `${API_CONFIG.siteOrigin}${value}`;
  }
  return `${API_CONFIG.origin}/${value.replace(/^\.\//, '')}`;
}
