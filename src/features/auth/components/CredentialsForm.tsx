import { Text, View } from 'react-native';

import InlineNotice from '../../../shared/components/ui/InlineNotice';
import PrimaryButton from '../../../shared/components/ui/PrimaryButton';
import TextField from '../../../shared/components/ui/TextField';
import TextLink from '../../../shared/components/ui/TextLink';

type CredentialsFormProps = {
  username: string;
  password: string;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
  onForgotPassword: () => void;
  onWebLogin: () => void;
  isLoading: boolean;
  requiresWebVerification: boolean;
  notice: { message: string; tone: 'error' | 'success' | 'info' } | null;
};

function CredentialsForm({
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  onForgotPassword,
  onWebLogin,
  isLoading,
  requiresWebVerification,
  notice,
}: CredentialsFormProps) {
  return (
    <View className="gap-5">
      <View className="mb-1 items-center gap-2">
        <Text className="text-3xl font-bold text-slate-950">Login</Text>
        <Text className="text-center text-sm leading-5 text-slate-500">
          Sign in to your MedX Global account
        </Text>
      </View>

      {notice ? (
        <InlineNotice message={notice.message} tone={notice.tone} />
      ) : null}

      <TextField
        autoCapitalize="none"
        icon="user"
        label="Username"
        onChangeText={onUsernameChange}
        placeholder="Enter your username"
        returnKeyType="next"
        textContentType="username"
        value={username}
      />

      <TextField
        autoCapitalize="none"
        icon="lock"
        label="Password"
        onChangeText={onPasswordChange}
        onSubmitEditing={() => void onSubmit()}
        placeholder="Enter your password"
        returnKeyType="go"
        secureTextEntry
        textContentType="password"
        value={password}
      />

      <PrimaryButton label="Log in" loading={isLoading} onPress={onSubmit} />

      <TextLink
        disabled={isLoading}
        label="Forgot password?"
        onPress={onForgotPassword}
      />
      {requiresWebVerification ? (
        <TextLink
          disabled={isLoading}
          label="Complete verification on the web login"
          onPress={onWebLogin}
        />
      ) : null}
    </View>
  );
}

export default CredentialsForm;
