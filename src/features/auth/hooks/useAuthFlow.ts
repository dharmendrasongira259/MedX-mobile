import { useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { ApiError } from '../../../shared/api/apiClient';
import { API_CONFIG } from '../../../shared/config/apiConfig';
import {
  getAuthenticatorSetup,
  login,
  restoreAuthenticatedSession,
  sendEmailCode,
  verifyAuthenticatorCode,
  verifyEmailCode,
} from '../api/authApi';
import type {
  AuthChallenge,
  AuthMethod,
  AuthMode,
  AuthenticatorSetup,
} from '../types/authTypes';

type Notice = { message: string; tone: 'error' | 'success' | 'info' };

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

function useAuthFlow() {
  const [mode, setMode] = useState<AuthMode>('credentials');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [requiresWebVerification, setRequiresWebVerification] = useState(false);
  const [challenge, setChallenge] = useState<AuthChallenge | null>(null);
  const [authenticatorSetup, setAuthenticatorSetup] =
    useState<AuthenticatorSetup | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  useEffect(() => {
    let isMounted = true;

    restoreAuthenticatedSession()
      .then(isAuthenticated => {
        if (isMounted && isAuthenticated) {
          setMode('authenticated');
        }
      })
      .catch(() => {
        // If the session cannot be checked, keep the login form available.
      })
      .finally(() => {
        if (isMounted) {
          setIsRestoringSession(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const submitCredentials = async () => {
    if (isLoading) {
      return;
    }

    if (!username.trim()) {
      setNotice({ message: 'Enter your username to continue.', tone: 'error' });
      return;
    }
    if (!password.trim()) {
      setNotice({ message: 'Enter your password to continue.', tone: 'error' });
      return;
    }

    setIsLoading(true);
    setNotice(null);
    setRequiresWebVerification(false);
    try {
      const result = await login({ username: username.trim(), password });

      if (result.kind === 'rejected') {
        setNotice({ message: result.message, tone: 'error' });
        setRequiresWebVerification(result.requiresWebVerification);
        return;
      }

      if (result.kind === 'authenticated') {
        setPassword('');
        setMode('authenticated');
        return;
      }

      setPassword('');
      setChallenge(result.challenge);
      setVerificationCode('');
      if (result.challenge.showMethodSelection) {
        setMode('method-selection');
        setNotice({
          message: 'Choose how you want to complete two-step verification.',
          tone: 'info',
        });
      } else if (result.challenge.emailCodeRequired) {
        await beginEmailVerification();
      } else if (result.challenge.authenticatorSetupRequired) {
        await beginAuthenticatorSetup();
      } else if (result.challenge.authenticatorCodeRequired) {
        setMode('authenticator-code');
        setNotice({
          message: 'Enter the current code from your authenticator app.',
          tone: 'info',
        });
      } else {
        setMode('method-selection');
        setNotice({
          message: 'Choose an available verification method to continue.',
          tone: 'info',
        });
      }
    } catch (error) {
      setNotice({ message: getErrorMessage(error), tone: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const beginEmailVerification = async () => {
    try {
      const message = await sendEmailCode();
      setMode('email-code');
      setNotice({ message, tone: 'success' });
      setVerificationCode('');
    } catch (error) {
      setMode('method-selection');
      setNotice({ message: getErrorMessage(error), tone: 'error' });
      throw error;
    }
  };

  const beginAuthenticatorSetup = async () => {
    try {
      const setup = await getAuthenticatorSetup();
      setAuthenticatorSetup(setup);
      setMode('authenticator-setup');
      setNotice({
        message: 'Scan this code with your authenticator app.',
        tone: 'info',
      });
      setVerificationCode('');
    } catch (error) {
      setMode('method-selection');
      setNotice({ message: getErrorMessage(error), tone: 'error' });
      throw error;
    }
  };

  const chooseAuthMethod = async (method: AuthMethod) => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setNotice(null);
    try {
      if (method === 'email') {
        await beginEmailVerification();
      } else if (challenge?.authenticatorConfigured) {
        setMode('authenticator-code');
        setVerificationCode('');
        setNotice({
          message: 'Enter the current code from your authenticator app.',
          tone: 'info',
        });
      } else {
        await beginAuthenticatorSetup();
      }
    } catch {
      // The verification helper already sets a user-facing notice.
    } finally {
      setIsLoading(false);
    }
  };

  const verifyCode = async () => {
    if (isLoading) {
      return;
    }

    const normalizedCode = verificationCode.trim();
    if (!/^\d{6}$/.test(normalizedCode)) {
      setNotice({
        message: 'Enter the 6-digit verification code.',
        tone: 'error',
      });
      return;
    }

    setIsLoading(true);
    setNotice(null);
    try {
      const result =
        mode === 'email-code'
          ? await verifyEmailCode(normalizedCode)
          : await verifyAuthenticatorCode(normalizedCode);

      if (!result.isValid) {
        setNotice({
          message:
            result.message || 'That verification code is not valid. Try again.',
          tone: 'error',
        });
        return;
      }

      setMode('authenticated');
      setNotice(null);
    } catch (error) {
      setNotice({ message: getErrorMessage(error), tone: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const resendEmailCode = async () => {
    if (isLoading) {
      return;
    }
    setIsLoading(true);
    setNotice(null);
    try {
      const message = await sendEmailCode();
      setNotice({ message, tone: 'success' });
    } catch (error) {
      setNotice({ message: getErrorMessage(error), tone: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const openForgotPassword = async () => {
    try {
      await Linking.openURL(API_CONFIG.forgotPasswordUrl);
    } catch {
      setNotice({
        message: 'Could not open password recovery. Please try again later.',
        tone: 'error',
      });
    }
  };

  const openWebLogin = async () => {
    try {
      await Linking.openURL(API_CONFIG.loginPageUrl);
    } catch {
      setNotice({
        message: 'Could not open the MedX web login. Please try again.',
        tone: 'error',
      });
    }
  };

  const backToCredentials = () => {
    setMode('credentials');
    setPassword('');
    setVerificationCode('');
    setAuthenticatorSetup(null);
    setChallenge(null);
    setNotice(null);
  };

  return {
    mode,
    isRestoringSession,
    username,
    setUsername,
    password,
    setPassword,
    verificationCode,
    setVerificationCode,
    isLoading,
    notice,
    requiresWebVerification,
    challenge,
    authenticatorSetup,
    submitCredentials,
    chooseAuthMethod,
    verifyCode,
    resendEmailCode,
    openForgotPassword,
    openWebLogin,
    backToCredentials,
  };
}

export default useAuthFlow;
