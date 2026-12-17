import {
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import type {
  TransportDetailsDraft,
  TransportTimeKey,
} from '../types/epcrTypes';

type TransportDetailsFormProps = {
  draft: TransportDetailsDraft;
  savedMessage: string | null;
  onChange: (draft: TransportDetailsDraft) => void;
  onBack: () => void;
  onSave: () => void;
  onSaveAndNext: () => void;
};

const colors = {
  blue: '#073fd6',
  paleBlue: '#eff6ff',
  ink: '#0f172a',
  label: '#334155',
  muted: '#64748b',
  line: '#dbe3ee',
};

const timeFields: { key: TransportTimeKey; label: string }[] = [
  { key: 'dispatch', label: 'Dispatch' },
  { key: 'onScene', label: 'On Scene' },
  { key: 'leavingScene', label: 'Leaving Scene' },
  { key: 'arrivedAtHospital', label: 'Arrived at Hospital' },
  { key: 'available', label: 'Available' },
];

function FieldLabel({ children }: { children: string }) {
  return (
    <Text
      maxFontSizeMultiplier={1.1}
      style={{
        marginBottom: 6,
        color: colors.label,
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '600',
      }}
    >
      {children}
    </Text>
  );
}

function TransportDetailsForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: TransportDetailsFormProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const fieldWidth = isWide ? '48.5%' : '100%';

  function updateField(
    field: keyof Omit<TransportDetailsDraft, 'mileageUnit' | 'times'>,
    value: string,
  ) {
    onChange({ ...draft, [field]: value });
  }

  function punchCurrentTime(key: TransportTimeKey) {
    const now = new Date();
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timeZone) {
      Alert.alert(
        'Time unavailable',
        'Check the device time zone and try again.',
      );
      return;
    }

    const value = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(now);

    onChange({ ...draft, times: { ...draft.times, [key]: value } });
  }

  function chooseMileageUnit() {
    Alert.alert('Mileage unit', 'Choose the unit for the transport mileage.', [
      {
        text: 'Miles (mi)',
        onPress: () => onChange({ ...draft, mileageUnit: 'mi' }),
      },
      {
        text: 'Kilometers (km)',
        onPress: () => onChange({ ...draft, mileageUnit: 'km' }),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  return (
    <View style={{ width: '100%' }}>
      <View
        style={{
          marginBottom: 14,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 20,
          backgroundColor: '#ffffff',
        }}
      >
        <Text
          style={{
            color: colors.ink,
            fontSize: 15,
            lineHeight: 20,
            fontWeight: '700',
          }}
        >
          Transport locations
        </Text>
        <View style={{ marginTop: 14 }}>
          <FieldLabel>Pick Up Address</FieldLabel>
          <TextInput
            accessibilityLabel="Pick Up Address"
            onChangeText={value => updateField('pickUpAddress', value)}
            placeholder="Enter pick up address"
            placeholderTextColor="#94a3b8"
            value={draft.pickUpAddress}
            style={inputStyle}
          />
        </View>
        <View style={{ marginTop: 14 }}>
          <FieldLabel>Hospital Destination</FieldLabel>
          <TextInput
            accessibilityLabel="Hospital Destination"
            onChangeText={value => updateField('hospitalDestination', value)}
            placeholder="Enter hospital destination"
            placeholderTextColor="#94a3b8"
            value={draft.hospitalDestination}
            style={inputStyle}
          />
        </View>
      </View>

      <View
        style={{
          marginBottom: 14,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 20,
          backgroundColor: '#ffffff',
        }}
      >
        <Text
          style={{
            color: colors.ink,
            fontSize: 15,
            lineHeight: 20,
            fontWeight: '700',
          }}
        >
          Mileage
        </Text>
        <View className="mt-3 flex-row" style={{ gap: 10 }}>
          <View className="flex-1">
            <FieldLabel>Starting Mileage</FieldLabel>
            <View style={mileageInputContainerStyle}>
              <TextInput
                accessibilityLabel="Starting Mileage"
                keyboardType="decimal-pad"
                onChangeText={value => updateField('startingMileage', value)}
                placeholder="0"
                placeholderTextColor="#94a3b8"
                value={draft.startingMileage}
                style={mileageTextInputStyle}
              />
              <Pressable
                accessibilityLabel={`Mileage unit, ${draft.mileageUnit}`}
                accessibilityRole="button"
                onPress={chooseMileageUnit}
                style={unitButtonStyle}
              >
                <Text
                  style={{
                    color: colors.label,
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {draft.mileageUnit}⌄
                </Text>
              </Pressable>
            </View>
          </View>
          <View className="flex-1">
            <FieldLabel>Ending Mileage</FieldLabel>
            <View style={mileageInputContainerStyle}>
              <TextInput
                accessibilityLabel="Ending Mileage"
                keyboardType="decimal-pad"
                onChangeText={value => updateField('endingMileage', value)}
                placeholder="0"
                placeholderTextColor="#94a3b8"
                value={draft.endingMileage}
                style={mileageTextInputStyle}
              />
              <View style={[unitButtonStyle, { backgroundColor: '#f1f5f9' }]}>
                <Text
                  style={{
                    color: colors.muted,
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {draft.mileageUnit}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View
        style={{
          marginBottom: 14,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 20,
          backgroundColor: '#ffffff',
        }}
      >
        <Text
          style={{
            color: colors.ink,
            fontSize: 15,
            lineHeight: 20,
            fontWeight: '700',
          }}
        >
          Transport timeline
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: 12,
            lineHeight: 17,
            marginTop: 3,
            marginBottom: 12,
          }}
        >
          Enter each time or tap Punch Time to use the current time.
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {timeFields.map(field => (
            <View
              key={field.key}
              style={{
                width: fieldWidth,
                padding: 12,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 14,
                backgroundColor: '#fbfdff',
              }}
            >
              <FieldLabel>{field.label}</FieldLabel>
              <View className="flex-row items-center" style={{ gap: 8 }}>
                <TextInput
                  accessibilityLabel={`${field.label} time`}
                  keyboardType="numbers-and-punctuation"
                  onChangeText={value =>
                    onChange({
                      ...draft,
                      times: { ...draft.times, [field.key]: value },
                    })
                  }
                  placeholder="--:-- --"
                  placeholderTextColor="#94a3b8"
                  value={draft.times[field.key]}
                  style={[inputStyle, { flex: 1, minWidth: 0 }]}
                />
                <Pressable
                  accessibilityLabel={`Punch ${field.label} time`}
                  accessibilityRole="button"
                  onPress={() => punchCurrentTime(field.key)}
                  style={{
                    minHeight: 44,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 10,
                    borderRadius: 10,
                    backgroundColor: colors.paleBlue,
                  }}
                >
                  <Text
                    style={{
                      color: colors.blue,
                      fontSize: 11,
                      fontWeight: '700',
                    }}
                  >
                    Punch Time
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>

      {savedMessage ? (
        <View
          style={{
            marginBottom: 12,
            paddingHorizontal: 13,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: '#eaf8f3',
          }}
        >
          <Text style={{ color: '#0f766e', fontSize: 12, lineHeight: 17 }}>
            {savedMessage}
          </Text>
        </View>
      ) : null}

      <View className="mb-2 flex-row" style={{ gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={secondaryActionStyle}
        >
          <Text
            style={{ color: colors.label, fontSize: 12, fontWeight: '700' }}
          >
            Back
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onSave}
          style={[secondaryActionStyle, { borderColor: colors.blue }]}
        >
          <Text style={{ color: colors.blue, fontSize: 12, fontWeight: '700' }}>
            Save
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onSaveAndNext}
          style={[primaryActionStyle, { flex: 1.45 }]}
        >
          <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>
            Save & Next ›
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const inputStyle = {
  minHeight: 48,
  paddingHorizontal: 13,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
  color: colors.ink,
  fontSize: 14,
} as const;

const mileageInputContainerStyle = {
  minHeight: 48,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  overflow: 'hidden' as const,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
};

const mileageTextInputStyle = {
  minHeight: 46,
  flex: 1,
  minWidth: 0,
  paddingHorizontal: 12,
  color: colors.ink,
  fontSize: 14,
};

const unitButtonStyle = {
  minWidth: 55,
  minHeight: 46,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderLeftWidth: 1,
  borderLeftColor: colors.line,
  backgroundColor: colors.paleBlue,
};

const secondaryActionStyle = {
  minHeight: 48,
  flex: 0.85,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderWidth: 1,
  borderColor: '#cbd5e1',
  borderRadius: 13,
  backgroundColor: '#ffffff',
};

const primaryActionStyle = {
  minHeight: 48,
  flex: 0.9,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderRadius: 13,
  backgroundColor: colors.blue,
};

export default TransportDetailsForm;
