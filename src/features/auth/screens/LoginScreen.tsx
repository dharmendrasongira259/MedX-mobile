import {
  ActivityIndicator,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CredentialsForm from '../components/CredentialsForm';
import MethodSelectionForm from '../components/MethodSelectionForm';
import VerificationForm from '../components/VerificationForm';
import useAuthFlow from '../hooks/useAuthFlow';
import BrandHeader from '../../../shared/components/common/BrandHeader';
import DashboardScreen from '../../dashboard/screens/DashboardScreen';

const LOGIN_BANNER = require('../../../assets/images/login-banner.jpg');

function LoginScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isTablet = Math.min(width, height) >= 600;
  const isTabletPortrait = isTablet && height >= width;
  const isTabletLandscape = isTablet && width > height;
  const isWideScreen = width >= 768 && width > height && !isTabletLandscape;
  const auth = useAuthFlow();

  if (auth.isRestoringSession) {
    return (
      <View
        accessibilityLabel="Restoring your MedX session"
        accessibilityRole="progressbar"
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <ActivityIndicator color="#073fd6" size="large" />
      </View>
    );
  }

  if (auth.mode === 'authenticated') {
    return <DashboardScreen />;
  }

  const form =
    auth.mode === 'credentials' ? (
      <CredentialsForm
        isLoading={auth.isLoading}
        notice={auth.notice}
        onForgotPassword={() => void auth.openForgotPassword()}
        onPasswordChange={auth.setPassword}
        onSubmit={() => void auth.submitCredentials()}
        onUsernameChange={auth.setUsername}
        onWebLogin={() => void auth.openWebLogin()}
        password={auth.password}
        requiresWebVerification={auth.requiresWebVerification}
        username={auth.username}
      />
    ) : auth.mode === 'method-selection' ? (
      <MethodSelectionForm
        challenge={auth.challenge}
        isLoading={auth.isLoading}
        notice={auth.notice}
        onBack={auth.backToCredentials}
        onSelectMethod={method => void auth.chooseAuthMethod(method)}
      />
    ) : (
      <VerificationForm
        code={auth.verificationCode}
        isLoading={auth.isLoading}
        mode={auth.mode}
        notice={auth.notice}
        onBack={auth.backToCredentials}
        onCodeChange={auth.setVerificationCode}
        onResend={() => void auth.resendEmailCode()}
        onVerify={() => void auth.verifyCode()}
        setup={auth.authenticatorSetup}
      />
    );

  if (isTabletLandscape) {
    return (
      <KeyboardAvoidingView
        className="relative flex-1 bg-white"
        behavior="height"
        enabled={Platform.OS === 'android'}
      >
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: insets.top,
            right: width * 0.47,
            bottom: 0,
            overflow: 'hidden',
          }}
        >
          <Image
            accessibilityLabel="MedX clinician consulting with a patient"
            resizeMode="cover"
            source={LOGIN_BANNER}
            style={{ width: '100%', height: '100%' }}
          />
        </View>

        <View
          style={{
            position: 'absolute',
            top: insets.top,
            right: 0,
            bottom: 0,
            width: width * 0.5,
            paddingHorizontal: 28,
            backgroundColor: '#f3f6fc',
            borderTopLeftRadius: 36,
            borderBottomLeftRadius: 36,
            overflow: 'hidden',
          }}
        >
          <ScrollView
            automaticallyAdjustKeyboardInsets
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              paddingVertical: 24,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View
              className="mx-auto w-full max-w-[505px] shadow-xl"
              style={{
                borderRadius: 28,
                backgroundColor: '#fff',
                padding: 28,
              }}
            >
              {form}
            </View>
          </ScrollView>
          <Text
            className="text-center text-[11px] text-slate-400"
            style={{ paddingBottom: insets.bottom + 12 }}
          >
            All Rights Reserved © {new Date().getFullYear()}
          </Text>
        </View>
      </KeyboardAvoidingView>
    );
  }

  if (isWideScreen) {
    return (
      <KeyboardAvoidingView
        className="flex-1 flex-row bg-[#073fd6]"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
        behavior="height"
        enabled={Platform.OS === 'android'}
      >
        <View className="relative flex-1 overflow-hidden px-8 py-7 lg:px-12">
          <BackdropShapes />
          <BrandHeader inverse />
          <ScrollView
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              paddingVertical: 32,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="mx-auto w-full max-w-[505px] rounded-[32px] bg-white p-8 shadow-2xl">
              {form}
            </View>
          </ScrollView>
          <Text className="text-xs text-blue-100">
            All Rights Reserved © {new Date().getFullYear()}
          </Text>
        </View>
        <View className="flex-1 overflow-hidden">
          <Image
            accessibilityLabel="MedX clinician consulting with a patient"
            className="h-full w-full"
            resizeMode="cover"
            source={LOGIN_BANNER}
          />
        </View>
      </KeyboardAvoidingView>
    );
  }

  if (isTabletPortrait) {
    const imageHeight = Math.min((width * 904) / 1200, height * 0.46);

    return (
      <KeyboardAvoidingView
        className="flex-1 bg-white"
        behavior="height"
        enabled={Platform.OS === 'android'}
      >
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: insets.top,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1">
            <ImageBackground
              className="w-full"
              imageStyle={{ resizeMode: 'cover' }}
              resizeMode="cover"
              source={LOGIN_BANNER}
              style={{ width, height: imageHeight }}
            ></ImageBackground>

            <View
              className="relative z-10 w-full flex-1 rounded-t-[36px] bg-white px-6 pt-8 shadow-2xl"
              style={{
                marginTop: -64,
                justifyContent: 'center',
                borderTopLeftRadius: 36,
                borderTopRightRadius: 36,
                paddingBottom: insets.bottom + 16,
              }}
            >
              <View className="mx-auto w-full max-w-[720px]">{form}</View>

              <Text className="pt-6 text-center text-[11px] text-slate-400">
                All Rights Reserved © {new Date().getFullYear()}
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#073fd6]"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
      behavior="height"
      enabled={Platform.OS === 'android'}
    >
      <ImageBackground
        className="h-[235px] overflow-hidden"
        imageStyle={{ opacity: 0.88 }}
        resizeMode="cover"
        source={LOGIN_BANNER}
      >
        <View className="absolute inset-0 bg-[#0037c5]/55" />
        <BackdropShapes />
        <View className="flex-1 justify-between px-6 pb-10 pt-5">
          <BrandHeader inverse />
          <View className="gap-1">
            <Text className="text-2xl font-bold text-white">
              Connected care,
            </Text>
            <Text className="text-2xl font-bold text-white">
              wherever you are.
            </Text>
          </View>
        </View>
      </ImageBackground>

      <View className="-mt-7 flex-1 rounded-t-[30px] bg-white px-6 pb-4 pt-7">
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingBottom: 8,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mx-auto w-full max-w-[505px]">{form}</View>
        </ScrollView>
        <Text className="pt-2 text-center text-[11px] text-slate-400">
          All Rights Reserved © {new Date().getFullYear()}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

function BackdropShapes() {
  return (
    <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
      <View className="absolute -left-20 -top-28 h-[360px] w-[150px] rotate-[40deg] bg-[#57beff]/30" />
      <View className="absolute -right-20 top-4 h-[400px] w-[150px] rotate-[40deg] bg-[#0024ae]/30" />
      <View className="absolute -bottom-48 left-1/3 h-[420px] w-[140px] rotate-[40deg] bg-[#75cfff]/20" />
    </View>
  );
}

export default LoginScreen;
