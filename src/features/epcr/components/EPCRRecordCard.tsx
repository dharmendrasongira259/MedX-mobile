import { Pressable, Text, View } from 'react-native';

export type EPCRRecordAction = {
  label: string;
  onPress: () => void;
  tone?: 'blue' | 'muted' | 'amber';
  disabled?: boolean;
};

type EPCRRecordCardProps = {
  number: string;
  patientName: string;
  status: string;
  metadata: Array<{ label: string; value: string }>;
  actions?: EPCRRecordAction[];
};

function getStatusTone(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes('review saved') || normalized === 'complete') {
    return { color: '#0f766e', background: '#ecfdf8' };
  }
  if (normalized.includes('pending')) {
    return { color: '#9a6700', background: '#fff8e8' };
  }
  if (normalized.includes('submitted')) {
    return { color: '#073fd6', background: '#eff6ff' };
  }
  return { color: '#475569', background: '#f1f5f9' };
}

function EPCRRecordCard({
  number,
  patientName,
  status,
  metadata,
  actions = [],
}: EPCRRecordCardProps) {
  const statusTone = getStatusTone(status);

  return (
    <View style={cardStyle}>
      <View style={cardTopStyle}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={numberStyle}>{number}</Text>
          <Text numberOfLines={2} style={patientNameStyle}>
            {patientName}
          </Text>
        </View>
        <View
          style={[statusBadgeStyle, { backgroundColor: statusTone.background }]}
        >
          <Text style={[statusTextStyle, { color: statusTone.color }]}>
            {status}
          </Text>
        </View>
      </View>

      <View style={metadataGridStyle}>
        {metadata.map(item => (
          <View key={item.label} style={metadataItemStyle}>
            <Text style={metadataLabelStyle}>{item.label}</Text>
            <Text numberOfLines={2} style={metadataValueStyle}>
              {item.value || '—'}
            </Text>
          </View>
        ))}
      </View>

      {actions.length ? (
        <View style={actionsStyle}>
          {actions.map(action => {
            const tone = action.tone ?? 'blue';
            const buttonTone =
              tone === 'amber'
                ? { background: '#fff8e8', border: '#f3d08c', text: '#9a6700' }
                : tone === 'muted'
                ? { background: '#f8fafc', border: '#dbe3ee', text: '#475569' }
                : { background: '#eff6ff', border: '#dbe7ff', text: '#073fd6' };
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: Boolean(action.disabled) }}
                disabled={action.disabled}
                key={action.label}
                onPress={action.onPress}
                style={[
                  actionButtonStyle,
                  {
                    backgroundColor: buttonTone.background,
                    borderColor: buttonTone.border,
                    opacity: action.disabled ? 0.55 : 1,
                  },
                ]}
              >
                <Text
                  style={[actionButtonTextStyle, { color: buttonTone.text }]}
                >
                  {action.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const cardStyle = {
  marginBottom: 12,
  padding: 15,
  borderWidth: 1,
  borderColor: '#dbe3ee',
  borderRadius: 16,
  backgroundColor: '#ffffff',
  shadowColor: '#172b4d',
  shadowOpacity: 0.04,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 1,
};

const cardTopStyle = {
  flexDirection: 'row' as const,
  alignItems: 'flex-start' as const,
  justifyContent: 'space-between' as const,
};

const numberStyle = {
  color: '#073fd6',
  fontSize: 11,
  lineHeight: 15,
  fontWeight: '800' as const,
  letterSpacing: 0.4,
};

const patientNameStyle = {
  marginTop: 4,
  color: '#0f172a',
  fontSize: 16,
  lineHeight: 21,
  fontWeight: '700' as const,
};

const statusBadgeStyle = {
  maxWidth: 126,
  minHeight: 26,
  justifyContent: 'center' as const,
  paddingHorizontal: 9,
  borderRadius: 999,
};

const statusTextStyle = {
  fontSize: 9,
  lineHeight: 12,
  fontWeight: '800' as const,
  textAlign: 'center' as const,
};

const metadataGridStyle = {
  flexDirection: 'row' as const,
  flexWrap: 'wrap' as const,
  marginTop: 12,
  paddingTop: 11,
  borderTopWidth: 1,
  borderTopColor: '#edf1f6',
};

const metadataItemStyle = {
  width: '50%' as const,
  minHeight: 44,
  paddingRight: 8,
  paddingBottom: 8,
};

const metadataLabelStyle = {
  color: '#64748b',
  fontSize: 9,
  lineHeight: 13,
  fontWeight: '700' as const,
  textTransform: 'uppercase' as const,
  letterSpacing: 0.35,
};

const metadataValueStyle = {
  marginTop: 2,
  color: '#334155',
  fontSize: 11,
  lineHeight: 15,
  fontWeight: '600' as const,
};

const actionsStyle = {
  flexDirection: 'row' as const,
  flexWrap: 'wrap' as const,
  gap: 8,
  marginTop: 3,
  paddingTop: 10,
  borderTopWidth: 1,
  borderTopColor: '#edf1f6',
};

const actionButtonStyle = {
  minHeight: 38,
  minWidth: 92,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderRadius: 10,
};

const actionButtonTextStyle = {
  fontSize: 11,
  lineHeight: 15,
  fontWeight: '700' as const,
};

export default EPCRRecordCard;
