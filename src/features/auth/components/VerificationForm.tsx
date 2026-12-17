import { Image, Text, View } from 'react-native';

import InlineNotice from '../../../shared/components/ui/InlineNotice';
import PrimaryButton from '../../../shared/components/ui/PrimaryButton';
import TextField from '../../../shared/components/ui/TextField';
import TextLink from '../../../shared/components/ui/TextLink';
import type { AuthMode, AuthenticatorSetup } from '../types/authTypes';

type VerificationFormProps = {
  mode: Extract<
    AuthMode,
    'email-code' | 'authenticator-code' | 'authenticator-setup'
  >;
  setup: AuthenticatorSetup | null;
  code: string;
  onCodeChange: (value: string) => void;
  onVerify: () => void;
  onResend: () => void;
  onBack: () => void;
  isLoading: boolean;
  notice: { message: string; tone: 'error' | 'success' | 'info' } | null;
};

const TITLES: Record<VerificationFormProps['mode'], string> = {
  'email-code': 'Check your email',
  'authenticator-code': 'Authenticator code',
  'authenticator-setup': 'Set up authenticator',
};

function VerificationForm({
  mode,
  setup,
  code,
  onCodeChange,
  onVerify,
  onResend,
  onBack,
  isLoading,
  notice,
}: VerificationFormProps) {
  const isEmail = mode === 'email-code';
  const isSetup = mode === 'authenticator-setup';
  const subtitle = isEmail
    ? 'Enter the 6-digit code sent to your registered email address.'
    : isSetup
    ? 'Scan the QR code in your authenticator app, then enter the code it provides.'
    : 'Enter the current 6-digit code from your authenticator app.';

  return (
    <View className="gap-5">
      <View className="mb-1 items-center gap-2">
        <Text className="text-2xl font-bold text-slate-950">
          {TITLES[mode]}
        </Text>
        <Text className="text-center text-sm leading-5 text-slate-500">
          {subtitle}
        </Text>
      </View>

      {notice ? (
        <InlineNotice message={notice.message} tone={notice.tone} />
      ) : null}

      {isSetup && setup?.qrImageUrl ? (
        <View className="items-center gap-3 rounded-2xl bg-slate-50 p-4">
          <Image
            accessibilityLabel="Authenticator setup QR code"
            className="h-40 w-40"
            resizeMode="contain"
            source={{ uri: setup.qrImageUrl }}
          />
          {setup.manualKey ? (
            <View className="items-center gap-1">
              <Text className="text-xs text-slate-500">
                Or enter this setup key manually
              </Text>
              <Text
                selectable
                className="text-center text-sm font-semibold text-slate-800"
              >
                {setup.manualKey}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <TextField
        autoCapitalize="none"
        keyboardType="number-pad"
        label="6-digit code"
        maxLength={6}
        onChangeText={value =>
          onCodeChange(value.replace(/\D/g, '').slice(0, 6))
        }
        onSubmitEditing={() => void onVerify()}
        placeholder="000000"
        returnKeyType="go"
        textContentType="oneTimeCode"
        value={code}
      />

      <PrimaryButton
        label="Verify code"
        loading={isLoading}
        onPress={onVerify}
      />

      {isEmail ? (
        <TextLink disabled={isLoading} label="Resend code" onPress={onResend} />
      ) : null}
      <TextLink disabled={isLoading} label="Back to login" onPress={onBack} />
    </View>
  );
}

export default VerificationForm;
