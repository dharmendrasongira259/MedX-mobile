import { Pressable, Text, TextInput, View } from 'react-native';

import type { MedicationsHistoryDraft } from '../types/epcrTypes';

type MedicationsHistoryFormProps = {
  draft: MedicationsHistoryDraft;
  savedMessage: string | null;
  onChange: (draft: MedicationsHistoryDraft) => void;
  onBack: () => void;
  onSave: () => void;
  onSaveAndNext: () => void;
};

const fields: {
  key: keyof MedicationsHistoryDraft;
  label: string;
  placeholder: string;
}[] = [
  {
    key: 'medications',
    label: 'Medications',
    placeholder: 'Enter current medications',
  },
  {
    key: 'allergies',
    label: 'Allergies',
    placeholder: 'Enter known allergies',
  },
  {
    key: 'medicalHistory',
    label: 'Medical History',
    placeholder: 'Enter relevant medical history',
  },
];

function MedicationsHistoryForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: MedicationsHistoryFormProps) {
  return (
    <View style={{ width: '100%' }}>
      <View
        style={{
          marginBottom: 12,
          padding: 16,
          borderWidth: 1,
          borderColor: '#dbe3ee',
          borderRadius: 20,
          backgroundColor: '#ffffff',
        }}
      >
        {fields.map((field, index) => (
          <View key={field.key} style={{ marginTop: index === 0 ? 0 : 18 }}>
            <Text
              maxFontSizeMultiplier={1.1}
              style={{
                marginBottom: 7,
                color: '#334155',
                fontSize: 13,
                lineHeight: 18,
                fontWeight: '600',
              }}
            >
              {field.label}
            </Text>
            <TextInput
              accessibilityLabel={field.label}
              autoCapitalize="sentences"
              multiline
              onChangeText={value =>
                onChange({ ...draft, [field.key]: value })
              }
              placeholder={field.placeholder}
              placeholderTextColor="#94a3b8"
              returnKeyType="default"
              textAlignVertical="top"
              value={draft[field.key]}
              style={{
                minHeight: 112,
                paddingHorizontal: 13,
                paddingVertical: 12,
                borderWidth: 1,
                borderColor: '#dbe3ee',
                borderRadius: 13,
                backgroundColor: '#ffffff',
                color: '#0f172a',
                fontSize: 14,
                lineHeight: 20,
              }}
            />
          </View>
        ))}
      </View>

      {savedMessage ? (
        <View
          accessibilityRole="alert"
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
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 48,
        flex: isPrimary ? 1.4 : 0.8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
        borderWidth: isPrimary ? 0 : 1,
        borderColor: isPrimary ? '#073fd6' : '#cbd5e1',
        borderRadius: 13,
        backgroundColor: isPrimary ? '#073fd6' : '#ffffff',
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          color: isPrimary ? '#ffffff' : '#334155',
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

export default MedicationsHistoryForm;
