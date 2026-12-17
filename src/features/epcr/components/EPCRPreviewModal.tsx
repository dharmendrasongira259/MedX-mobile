import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export type EPCRPreviewRow = {
  label: string;
  value: string;
};

type EPCRPreviewModalProps = {
  visible: boolean;
  rows: EPCRPreviewRow[];
  onClose: () => void;
};

const cyan = '#36b4d5';
const ink = '#465c68';
const border = '#d5e0e5';

function EPCRPreviewModal({ visible, rows, onClose }: EPCRPreviewModalProps) {
  const { width, height } = useWindowDimensions();
  const wide = width >= 700;

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={backdropStyle}>
        <SafeAreaView style={safeAreaStyle}>
          <View
            style={[
              modalCardStyle,
              {
                width: wide ? Math.min(width - 64, 850) : width - 24,
                maxHeight: Math.min(height - 32, 520),
              },
            ]}
          >
            <View style={headerStyle}>
              <Text style={titleStyle}>ePCR Final Preview</Text>
            </View>

            <ScrollView
              contentContainerStyle={tableContentStyle}
              showsVerticalScrollIndicator={false}
              style={bodyStyle}
            >
              <View style={tableStyle}>
                {rows.map((row, index) => (
                  <View
                    key={row.label}
                    style={[
                      rowStyle,
                      index === rows.length - 1 ? lastRowStyle : undefined,
                    ]}
                  >
                    <View
                      style={[
                        labelCellStyle,
                        wide ? wideLabelCellStyle : compactLabelCellStyle,
                      ]}
                    >
                      <Text style={cellTextStyle}>{row.label}</Text>
                    </View>
                    <View
                      style={[
                        valueCellStyle,
                        wide ? wideValueCellStyle : compactValueCellStyle,
                      ]}
                    >
                      <Text selectable style={cellTextStyle}>
                        {row.value.trim() || '-'}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View style={footerStyle}>
              <Pressable
                accessibilityLabel="Close ePCR final preview"
                accessibilityRole="button"
                onPress={onClose}
                style={closeButtonStyle}
              >
                <Text style={closeButtonTextStyle}>Close</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const backdropStyle = {
  flex: 1,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  padding: 12,
  backgroundColor: 'rgba(0, 0, 0, 0.36)',
};

const safeAreaStyle = {
  flex: 1,
  width: '100%' as const,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

const modalCardStyle = {
  overflow: 'hidden' as const,
  borderRadius: 8,
  backgroundColor: '#ffffff',
  shadowColor: '#0f172a',
  shadowOpacity: 0.22,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 7 },
  elevation: 10,
};

const headerStyle = {
  minHeight: 54,
  justifyContent: 'center' as const,
  paddingHorizontal: 18,
  paddingVertical: 12,
  backgroundColor: cyan,
};

const titleStyle = {
  color: '#ffffff',
  fontSize: 15,
  lineHeight: 20,
  fontWeight: '700' as const,
};

const bodyStyle = {
  flexShrink: 1,
  backgroundColor: '#ffffff',
};

const tableContentStyle = {
  paddingHorizontal: 14,
  paddingVertical: 14,
};

const tableStyle = {
  overflow: 'hidden' as const,
  borderWidth: 1,
  borderColor: border,
  borderRadius: 2,
};

const rowStyle = {
  minHeight: 39,
  flexDirection: 'row' as const,
  borderBottomWidth: 1,
  borderBottomColor: border,
};

const lastRowStyle = {
  borderBottomWidth: 0,
};

const labelCellStyle = {
  justifyContent: 'center' as const,
  paddingHorizontal: 10,
  paddingVertical: 9,
  backgroundColor: '#f2f6f8',
};

const wideLabelCellStyle = { flex: 0.82 };
const compactLabelCellStyle = { flex: 0.66 };

const valueCellStyle = {
  justifyContent: 'center' as const,
  paddingHorizontal: 10,
  paddingVertical: 9,
  borderLeftWidth: 1,
  borderLeftColor: border,
  backgroundColor: '#ffffff',
};

const wideValueCellStyle = { flex: 0.18 };
const compactValueCellStyle = { flex: 0.34 };

const cellTextStyle = {
  color: ink,
  fontSize: 11,
  lineHeight: 16,
};

const footerStyle = {
  minHeight: 62,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'flex-end' as const,
  paddingHorizontal: 18,
  paddingVertical: 10,
  borderTopWidth: 1,
  borderTopColor: '#e2e8eb',
  backgroundColor: '#ffffff',
};

const closeButtonStyle = {
  minWidth: 105,
  minHeight: 38,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 16,
  borderRadius: 5,
  backgroundColor: '#e8eef1',
};

const closeButtonTextStyle = {
  color: '#536773',
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '600' as const,
};

export default EPCRPreviewModal;
