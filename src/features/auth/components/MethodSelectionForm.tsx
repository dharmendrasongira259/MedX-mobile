import { Text, View } from 'react-native';

import InlineNotice from '../../../shared/components/ui/InlineNotice';
import PrimaryButton from '../../../shared/components/ui/PrimaryButton';
import TextLink from '../../../shared/components/ui/TextLink';
import type { AuthChallenge, AuthMethod } from '../types/authTypes';

type MethodSelectionFormProps = {
  challenge: AuthChallenge | null;
  notice: { message: string; tone: 'error' | 'success' | 'info' } | null;
  isLoading: boolean;
  onSelectMethod: (method: AuthMethod) => void;
  onBack: () => void;
};

function MethodSelectionForm({
  challenge,
  notice,
  isLoading,
  onSelectMethod,
  onBack,
}: MethodSelectionFormProps) {
  return (
    <View className="gap-5">
      <View className="mb-1 items-center gap-2">
        <Text className="text-2xl font-bold text-slate-950">
          Verify your account
        </Text>
        <Text className="text-center text-sm leading-5 text-slate-500">
          Add one more step to keep your account secure.
        </Text>
      </View>

      {notice ? (
        <InlineNotice message={notice.message} tone={notice.tone} />
      ) : null}

      <PrimaryButton
        label="Send a code by email"
        loading={isLoading}
        onPress={() => onSelectMethod('email')}
      />
      <PrimaryButton
        label={
          challenge?.authenticatorConfigured
            ? 'Use authenticator app'
            : 'Set up authenticator app'
        }
        loading={isLoading}
        onPress={() => onSelectMethod('authenticator')}
        variant="secondary"
      />
      <TextLink disabled={isLoading} label="Back to login" onPress={onBack} />
    </View>
  );
}

export default MethodSelectionForm;
