import './global.css';

import { StatusBar, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppContent from './src/app/AppContent';

function App() {
  const { height, width } = useWindowDimensions();
  const isTablet = Math.min(width, height) >= 600;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isTablet ? 'dark-content' : 'light-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

export default App;
