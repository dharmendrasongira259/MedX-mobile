import { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import DashboardModuleCard from '../components/DashboardModuleCard';
import EpcrScreen from '../../epcr/screens/EpcrScreen';
import PatientDraftsScreen from '../../epcr/screens/PatientDraftsScreen';
import BrandHeader from '../../../shared/components/common/BrandHeader';

type DashboardRoute = 'home' | 'epcr' | 'drafts';

function DashboardScreen() {
  const [route, setRoute] = useState<DashboardRoute>('home');
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalPadding = width >= 768 ? 32 : 20;
  const isTablet = width >= 768;
  const contentMaxWidth = isTablet ? 1180 : 640;

  if (route === 'epcr') {
    return <EpcrScreen onBack={() => setRoute('home')} />;
  }
  if (route === 'drafts') {
    return (
      <PatientDraftsScreen
        onBack={() => setRoute('home')}
        onNewEPCR={() => setRoute('epcr')}
      />
    );
  }
  return (
    <View
      className="flex-1 bg-[#f4f7fb]"
      style={{
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        backgroundColor: '#f4f7fb',
      }}
    >
      <StatusBar barStyle="dark-content" />
      <View
        style={{
          paddingHorizontal: horizontalPadding,
          paddingTop: 22,
          paddingBottom: 8,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: contentMaxWidth,
            alignSelf: isTablet ? 'flex-start' : 'center',
          }}
        >
          <BrandHeader />
          <View style={{ marginTop: 22 }}>
            <Text
              maxFontSizeMultiplier={1.1}
              style={{
                color: '#073fd6',
                fontSize: 11,
                lineHeight: 15,
                fontWeight: '700',
                letterSpacing: 1.2,
                textTransform: 'uppercase',
              }}
            >
              Care team workspace
            </Text>
            <Text
              maxFontSizeMultiplier={1.1}
              style={{
                color: '#0f172a',
                fontSize: 28,
                lineHeight: 34,
                fontWeight: '700',
                marginTop: 5,
                textAlign: 'left',
              }}
            >
              Choose a workflow
            </Text>
            <Text
              maxFontSizeMultiplier={1.15}
              style={{
                color: '#64748b',
                fontSize: 14,
                lineHeight: 20,
                marginTop: 5,
                textAlign: 'left',
              }}
            >
              Select an option to continue.
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          alignItems: isTablet ? 'stretch' : 'center',
          flexGrow: 1,
          paddingHorizontal: horizontalPadding,
          paddingTop: 22,
          paddingBottom: 28,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            width: '100%',
            maxWidth: contentMaxWidth,
            alignSelf: isTablet ? 'flex-start' : 'center',
          }}
        >
          <View className="mb-4 flex-row items-center justify-between">
            <Text
              maxFontSizeMultiplier={1.15}
              style={{
                color: '#0f172a',
                fontSize: 16,
                lineHeight: 21,
                fontWeight: '700',
                textAlign: 'left',
              }}
            >
              Workflows
            </Text>
            <Text
              maxFontSizeMultiplier={1.15}
              style={{
                color: '#64748b',
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.6,
                textTransform: 'uppercase',
                textAlign: 'right',
              }}
            >
              3 options
            </Text>
          </View>

          <View
            className="w-full items-center rounded-[28px]"
            style={{
              padding: 14,
              borderRadius: 28,
              backgroundColor: '#e8effb',
            }}
          >
            <View className="w-full gap-4">
              <DashboardModuleCard
                category="Patient care"
                description="Review agency information and continue your patient care report."
                icon="report"
                onPress={() => setRoute('epcr')}
                title="ePCR"
                tone="blue"
              />
              <DashboardModuleCard
                category="Saved reports"
                description="Find saved reports and manage active or archived patient drafts."
                icon="drafts"
                onPress={() => setRoute('drafts')}
                openLabel="Open drafts"
                title="Patient Draft"
                tone="amber"
              />
              <DashboardModuleCard
                category="Staff arrival"
                description="Record your arrival and complete the check-in process."
                icon="check"
                title="Check In"
                tone="teal"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export default DashboardScreen;
