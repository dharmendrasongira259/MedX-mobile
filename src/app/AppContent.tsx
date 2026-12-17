import { useCallback, useState } from 'react';

import LoginScreen from '../features/auth/screens/LoginScreen';
import SplashScreen from './SplashScreen';

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const finishSplash = useCallback(() => setShowSplash(false), []);

  return showSplash ? (
    <SplashScreen onFinish={finishSplash} />
  ) : (
    <LoginScreen />
  );
}

export default AppContent;
