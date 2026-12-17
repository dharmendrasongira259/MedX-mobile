import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type EPCRListPageProps = {
  title: string;
  subtitle: string;
  searchValue: string;
  searchPlaceholder: string;
  onSearchChange: (value: string) => void;
  onBack: () => void;
  onNewEPCR: () => void;
  onRefresh: () => void;
  headerContent?: ReactNode;
  children: ReactNode;
};

function EPCRListPage({
  title,
  subtitle,
  searchValue,
  searchPlaceholder,
  onSearchChange,
  onBack,
  onNewEPCR,
  onRefresh,
  headerContent,
  children,
}: EPCRListPageProps) {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
      <View
        className="flex-1 bg-slate-50"
        style={{ backgroundColor: '#f4f7fb' }}
      >
        <StatusBar barStyle="dark-content" />
        <View style={topBarStyle}>
          <View style={topBarInnerStyle}>
            <Pressable
              accessibilityLabel="Back to dashboard"
              accessibilityRole="button"
              onPress={onBack}
              style={backButtonStyle}
            >
              <Text style={backArrowStyle}>‹</Text>
              <Text style={backLabelStyle}>Dashboard</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onNewEPCR}
              style={newButtonStyle}
            >
              <Text style={newButtonTextStyle}>New ePCR</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={scrollContentStyle}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={contentStyle}>
            <View style={pageHeadingStyle}>
              <View style={{ flex: 1 }}>
                <Text style={eyebrowStyle}>Electronic Patient Care Report</Text>
                <Text style={titleStyle}>{title}</Text>
                <Text style={subtitleStyle}>{subtitle}</Text>
              </View>
              <Pressable
                accessibilityLabel={`Refresh ${title}`}
                accessibilityRole="button"
                onPress={onRefresh}
                style={refreshButtonStyle}
              >
                <Text style={refreshButtonTextStyle}>Refresh</Text>
              </Pressable>
            </View>

            {headerContent}

            <View style={searchBoxStyle}>
              <Text style={searchIconStyle}>⌕</Text>
              <TextInput
                accessibilityLabel={searchPlaceholder}
                autoCapitalize="none"
                onChangeText={onSearchChange}
                placeholder={searchPlaceholder}
                placeholderTextColor="#94a3b8"
                returnKeyType="search"
                value={searchValue}
                style={searchInputStyle}
              />
              {searchValue ? (
                <Pressable
                  accessibilityLabel="Clear search"
                  accessibilityRole="button"
                  onPress={() => onSearchChange('')}
                  style={clearSearchButtonStyle}
                >
                  <Text style={clearSearchTextStyle}>×</Text>
                </Pressable>
              ) : null}
            </View>

            {children}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const topBarStyle = {
  paddingHorizontal: 16,
  borderBottomWidth: 1,
  borderBottomColor: '#e2e8f0',
  backgroundColor: '#ffffff',
};

const topBarInnerStyle = {
  width: '100%' as const,
  maxWidth: 960,
  minHeight: 56,
  alignSelf: 'center' as const,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
};

const backButtonStyle = {
  minHeight: 42,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  paddingHorizontal: 6,
};

const backArrowStyle = {
  marginRight: 4,
  color: '#073fd6',
  fontSize: 24,
  lineHeight: 28,
};

const backLabelStyle = {
  color: '#073fd6',
  fontSize: 14,
  lineHeight: 18,
  fontWeight: '700' as const,
};

const newButtonStyle = {
  minHeight: 38,
  justifyContent: 'center' as const,
  paddingHorizontal: 14,
  borderRadius: 999,
  backgroundColor: '#eaf1ff',
};

const newButtonTextStyle = {
  color: '#073fd6',
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '700' as const,
};

const scrollContentStyle = {
  flexGrow: 1,
  alignItems: 'center' as const,
  paddingHorizontal: 16,
  paddingTop: 20,
  paddingBottom: 28,
};

const contentStyle = {
  width: '100%' as const,
  maxWidth: 960,
  alignSelf: 'center' as const,
};

const pageHeadingStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  marginBottom: 16,
  gap: 12,
};

const eyebrowStyle = {
  color: '#073fd6',
  fontSize: 10,
  lineHeight: 14,
  fontWeight: '800' as const,
  letterSpacing: 0.9,
  textTransform: 'uppercase' as const,
};

const titleStyle = {
  marginTop: 4,
  color: '#0f172a',
  fontSize: 25,
  lineHeight: 31,
  fontWeight: '800' as const,
};

const subtitleStyle = {
  marginTop: 4,
  color: '#64748b',
  fontSize: 13,
  lineHeight: 19,
};

const refreshButtonStyle = {
  minHeight: 36,
  justifyContent: 'center' as const,
  paddingHorizontal: 11,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  backgroundColor: '#ffffff',
};

const refreshButtonTextStyle = {
  color: '#475569',
  fontSize: 11,
  lineHeight: 15,
  fontWeight: '700' as const,
};

const searchBoxStyle = {
  minHeight: 48,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  marginBottom: 14,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  borderRadius: 13,
  backgroundColor: '#ffffff',
};

const searchIconStyle = {
  marginRight: 9,
  color: '#64748b',
  fontSize: 21,
  lineHeight: 24,
};

const searchInputStyle = {
  flex: 1,
  minHeight: 46,
  paddingVertical: 0,
  color: '#0f172a',
  fontSize: 13,
};

const clearSearchButtonStyle = {
  width: 30,
  height: 34,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

const clearSearchTextStyle = {
  color: '#64748b',
  fontSize: 22,
  lineHeight: 25,
};

export default EPCRListPage;
