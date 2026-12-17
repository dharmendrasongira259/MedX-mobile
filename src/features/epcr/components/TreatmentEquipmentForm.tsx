import { Pressable, Text, TextInput, View } from 'react-native';

import type { TreatmentEquipmentDraft } from '../types/epcrTypes';

type TreatmentEquipmentFormProps = {
  draft: TreatmentEquipmentDraft;
  savedMessage: string | null;
  onChange: (draft: TreatmentEquipmentDraft) => void;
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
  paleGreen: '#ecfdf8',
  green: '#0f766e',
} as const;

const treatments = ['Exam', 'Medication', 'Wound Care', 'Splint / Brace'];

const equipmentOptions = [
  'Oxygen',
  'Cardiac Monitor',
  '12 Lead EKG',
  'Bag Valve Mask',
  'IV Pumps',
  'IV Supplies / IV Access',
  'CPAP',
  'Other',
];

function CheckOption({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={{
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: selected ? '#9bb5ff' : colors.line,
        borderRadius: 12,
        backgroundColor: selected ? colors.paleBlue : '#ffffff',
      }}
    >
      <View
        style={{
          width: 18,
          height: 18,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 10,
          borderWidth: 1.5,
          borderColor: selected ? colors.blue : '#94a3b8',
          borderRadius: 5,
          backgroundColor: selected ? colors.blue : '#ffffff',
        }}
      >
        {selected ? (
          <Text
            style={{
              color: '#ffffff',
              fontSize: 11,
              lineHeight: 13,
              fontWeight: '700',
            }}
          >
            ✓
          </Text>
        ) : null}
      </View>
      <Text
        maxFontSizeMultiplier={1.1}
        style={{
          flex: 1,
          color: selected ? colors.blue : colors.label,
          fontSize: 13,
          lineHeight: 18,
          fontWeight: selected ? '600' : '500',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function TreatmentEquipmentForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: TreatmentEquipmentFormProps) {
  function toggleTreatment(treatment: string) {
    onChange({
      ...draft,
      treatments: draft.treatments.includes(treatment)
        ? draft.treatments.filter(item => item !== treatment)
        : [...draft.treatments, treatment],
    });
  }

  function toggleEquipment(equipment: string) {
    onChange({
      ...draft,
      equipment: draft.equipment.includes(equipment)
        ? draft.equipment.filter(item => item !== equipment)
        : [...draft.equipment, equipment],
    });
  }

  return (
    <View style={{ width: '100%' }}>
      <View style={cardStyle}>
        <Text style={sectionHeadingStyle}>Treatment Provided</Text>
        <View style={optionListStyle}>
          {treatments.map(treatment => (
            <CheckOption
              key={treatment}
              label={treatment}
              onPress={() => toggleTreatment(treatment)}
              selected={draft.treatments.includes(treatment)}
            />
          ))}
        </View>
      </View>

      <View style={cardStyle}>
        <Text style={sectionHeadingStyle}>Equipment Used</Text>
        <View style={optionListStyle}>
          {equipmentOptions.map(equipment => (
            <CheckOption
              key={equipment}
              label={equipment}
              onPress={() => toggleEquipment(equipment)}
              selected={draft.equipment.includes(equipment)}
            />
          ))}
        </View>
        {draft.equipment.includes('Other') ? (
          <View style={{ marginTop: 13 }}>
            <Text style={fieldLabelStyle}>Specify other equipment</Text>
            <TextInput
              accessibilityLabel="Specify other equipment"
              autoCapitalize="sentences"
              onChangeText={value =>
                onChange({ ...draft, otherEquipment: value })
              }
              placeholder="Enter equipment"
              placeholderTextColor="#94a3b8"
              value={draft.otherEquipment}
              style={inputStyle}
            />
          </View>
        ) : null}
      </View>

      {savedMessage ? (
        <View accessibilityRole="alert" style={savedNoticeStyle}>
          <Text style={{ color: colors.green, fontSize: 12, lineHeight: 17 }}>
            {savedMessage}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
        <ActionButton label="Back" onPress={onBack} variant="secondary" />
        <ActionButton label="Save" onPress={onSave} variant="secondary" />
        <ActionButton label="Save & Next ›" onPress={onSaveAndNext} />
      </View>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 48,
        flex: primary ? 1.4 : 0.8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
        borderWidth: primary ? 0 : 1,
        borderColor: primary ? colors.blue : '#cbd5e1',
        borderRadius: 13,
        backgroundColor: primary ? colors.blue : '#ffffff',
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          color: primary ? '#ffffff' : colors.label,
          fontSize: 12,
          lineHeight: 16,
          fontWeight: '700',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const cardStyle = {
  marginBottom: 12,
  padding: 16,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 20,
  backgroundColor: '#ffffff',
} as const;

const sectionHeadingStyle = {
  color: colors.ink,
  fontSize: 15,
  lineHeight: 20,
  fontWeight: '700' as const,
};

const optionListStyle = {
  gap: 9,
  marginTop: 13,
};

const fieldLabelStyle = {
  marginBottom: 6,
  color: colors.label,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '600' as const,
};

const inputStyle = {
  minHeight: 48,
  paddingHorizontal: 13,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
  color: colors.ink,
  fontSize: 14,
  lineHeight: 20,
} as const;

const savedNoticeStyle = {
  marginBottom: 12,
  paddingHorizontal: 13,
  paddingVertical: 10,
  borderRadius: 12,
  backgroundColor: colors.paleGreen,
};

export default TreatmentEquipmentForm;
