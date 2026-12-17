import { useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import CalendarDatePicker from '../../../shared/components/ui/CalendarDatePicker';

import type {
  ChiefComplaintCategory,
  ChiefComplaintDetailsDraft,
} from '../types/epcrTypes';

type ChiefComplaintDetailsFormProps = {
  draft: ChiefComplaintDetailsDraft;
  savedMessage: string | null;
  onChange: (draft: ChiefComplaintDetailsDraft) => void;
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
} as const;

const injuryTypes = [
  'Sprain / Strain',
  'Fracture',
  'Burn',
  'Cut / Laceration',
  'Assault',
  'Multi-Trauma',
  'Other',
];

const injuryCauses = [
  'Fall',
  'Lift / Push / Pull',
  'Motor Vehicle',
  'Other',
  'Puncture',
  'Deformity',
];

const illnessTypes = [
  'Respiratory',
  'Gastrointestinal',
  'Neurological',
  'Diabetic',
  'Syncope',
  'Hypertension',
  'Hypotension',
  'Seizure',
  'Other',
];

function FieldLabel({
  children,
  required = false,
}: {
  children: string;
  required?: boolean;
}) {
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
      {required ? <Text style={{ color: colors.blue }}> *</Text> : null}
    </Text>
  );
}

function ChoiceGroup({
  title,
  options,
  selected,
  onChange,
}: {
  title: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}) {
  function toggleOption(option: string) {
    onChange(
      selected.includes(option)
        ? selected.filter(value => value !== option)
        : [...selected, option],
    );
  }

  return (
    <View style={{ marginTop: 16 }}>
      <FieldLabel>{title}</FieldLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map(option => {
          const isSelected = selected.includes(option);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isSelected }}
              key={option}
              onPress={() => toggleOption(option)}
              style={{
                minHeight: 40,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 11,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: isSelected ? '#9bb5ff' : colors.line,
                backgroundColor: isSelected ? colors.paleBlue : '#ffffff',
              }}
            >
              <View
                style={{
                  width: 17,
                  height: 17,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 7,
                  borderRadius: 5,
                  borderWidth: 1.5,
                  borderColor: isSelected ? colors.blue : '#94a3b8',
                  backgroundColor: isSelected ? colors.blue : '#ffffff',
                }}
              >
                {isSelected ? (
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
                  color: isSelected ? colors.blue : colors.label,
                  fontSize: 12,
                  lineHeight: 16,
                  fontWeight: isSelected ? '600' : '500',
                }}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function DateField({
  label,
  value,
  isWide,
  onChange,
}: {
  label: string;
  value: string;
  isWide: boolean;
  onChange: (value: string) => void;
}) {
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);

  return (
    <View
      style={{
        flex: isWide ? 1 : undefined,
        width: isWide ? undefined : '100%',
        minWidth: 0,
      }}
    >
      <FieldLabel>{label}</FieldLabel>
      <Pressable
        accessibilityLabel={`${label}, ${value || 'choose date'}`}
        accessibilityRole="button"
        onPress={() => setIsCalendarVisible(true)}
        style={{
          minHeight: 48,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 13,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 12,
          backgroundColor: '#ffffff',
        }}
      >
        <Text
          style={{
            color: value ? colors.ink : '#94a3b8',
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {value || 'mm/dd/yyyy'}
        </Text>
        <View
          accessible={false}
          style={{
            width: 18,
            height: 18,
            overflow: 'hidden',
            borderWidth: 1.5,
            borderColor: colors.blue,
            borderRadius: 4,
            backgroundColor: '#ffffff',
          }}
        >
          <View
            style={{
              height: 5,
              backgroundColor: colors.blue,
            }}
          />
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'space-evenly',
              alignItems: 'center',
            }}
          >
            <View style={calendarDotStyle} />
            <View style={calendarDotStyle} />
            <View style={calendarDotStyle} />
          </View>
        </View>
      </Pressable>
      <CalendarDatePicker
        initialDate={value}
        onCancel={() => setIsCalendarVisible(false)}
        onSelect={date => {
          onChange(date);
          setIsCalendarVisible(false);
        }}
        visible={isCalendarVisible}
      />
    </View>
  );
}

function TimeField({
  label,
  value,
  isWide,
  onChange,
}: {
  label: string;
  value: string;
  isWide: boolean;
  onChange: (value: string) => void;
}) {
  function punchCurrentTime() {
    onChange(
      new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date()),
    );
  }

  return (
    <View
      style={{
        flex: isWide ? 1 : undefined,
        width: isWide ? undefined : '100%',
        minWidth: 0,
      }}
    >
      <FieldLabel>{label}</FieldLabel>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput
          accessibilityLabel={label}
          keyboardType="numbers-and-punctuation"
          onChangeText={onChange}
          placeholder="--:-- --"
          placeholderTextColor="#94a3b8"
          returnKeyType="done"
          value={value}
          style={[inputStyle, { flex: 1, minWidth: 0 }]}
        />
        <Pressable
          accessibilityLabel={`Punch ${label.toLowerCase()}`}
          accessibilityRole="button"
          onPress={punchCurrentTime}
          style={{
            minHeight: 48,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 11,
            borderRadius: 12,
            backgroundColor: colors.paleBlue,
          }}
        >
          <Text style={{ color: colors.blue, fontSize: 11, fontWeight: '700' }}>
            Punch Time
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function ChiefComplaintDetailsForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: ChiefComplaintDetailsFormProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const rowStyle = {
    flexDirection: isWide ? ('row' as const) : ('column' as const),
    gap: 12,
  };

  function updateField<K extends keyof ChiefComplaintDetailsDraft>(
    field: K,
    value: ChiefComplaintDetailsDraft[K],
  ) {
    onChange({ ...draft, [field]: value });
  }

  function selectCategory(category: ChiefComplaintCategory) {
    updateField('category', category);
  }

  return (
    <View style={{ width: '100%' }}>
      <View style={cardStyle}>
        <FieldLabel required>Chief Complaint</FieldLabel>
        <TextInput
          accessibilityLabel="Chief Complaint, required"
          autoCapitalize="sentences"
          onChangeText={value => updateField('chiefComplaint', value)}
          placeholder="Enter chief complaint"
          placeholderTextColor="#94a3b8"
          returnKeyType="next"
          value={draft.chiefComplaint}
          style={inputStyle}
        />

        <View
          accessibilityLabel="Complaint category"
          style={{
            flexDirection: 'row',
            alignSelf: 'flex-start',
            gap: 8,
            marginTop: 14,
            padding: 4,
            borderRadius: 14,
            backgroundColor: '#f1f5f9',
          }}
        >
          {(['Injury', 'Illness'] as const).map(category => {
            const isSelected = draft.category === category;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                key={category}
                onPress={() => selectCategory(category)}
                style={{
                  minWidth: 92,
                  minHeight: 38,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 14,
                  borderRadius: 11,
                  backgroundColor: isSelected ? '#ffffff' : 'transparent',
                  borderWidth: isSelected ? 1 : 0,
                  borderColor: isSelected ? '#cfe0ff' : 'transparent',
                }}
              >
                <Text
                  style={{
                    color: isSelected ? colors.blue : colors.muted,
                    fontSize: 13,
                    lineHeight: 18,
                    fontWeight: '700',
                  }}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={cardStyle}>
        <Text
          style={{
            color: colors.ink,
            fontSize: 15,
            lineHeight: 20,
            fontWeight: '700',
          }}
        >
          {draft.category === 'Injury' ? 'Injury details' : 'Illness details'}
        </Text>

        <View style={[rowStyle, { marginTop: 14 }]}>
          {draft.category === 'Injury' ? (
            <DateField
              isWide={isWide}
              label="Date of Injury"
              onChange={value => updateField('dateOfInjury', value)}
              value={draft.dateOfInjury}
            />
          ) : (
            <DateField
              isWide={isWide}
              label="Date of Onset"
              onChange={value => updateField('dateOfOnset', value)}
              value={draft.dateOfOnset}
            />
          )}
          {draft.category === 'Injury' ? (
            <TimeField
              isWide={isWide}
              label="Time of Injury"
              onChange={value => updateField('timeOfInjury', value)}
              value={draft.timeOfInjury}
            />
          ) : (
            <TimeField
              isWide={isWide}
              label="Time of Onset"
              onChange={value => updateField('timeOfOnset', value)}
              value={draft.timeOfOnset}
            />
          )}
        </View>

        {draft.category === 'Injury' ? (
          <>
            <View style={{ marginTop: 15 }}>
              <FieldLabel>Place of Injury</FieldLabel>
              <TextInput
                accessibilityLabel="Place of Injury"
                autoCapitalize="sentences"
                onChangeText={value => updateField('placeOfInjury', value)}
                placeholder="Enter place of injury"
                placeholderTextColor="#94a3b8"
                returnKeyType="next"
                value={draft.placeOfInjury}
                style={inputStyle}
              />
            </View>
            <ChoiceGroup
              onChange={value => updateField('injuryTypes', value)}
              options={injuryTypes}
              selected={draft.injuryTypes}
              title="Injury Type"
            />
            <ChoiceGroup
              onChange={value => updateField('injuryCauses', value)}
              options={injuryCauses}
              selected={draft.injuryCauses}
              title="Cause"
            />
            <NarrativeField
              label="Narrative"
              onChange={value => updateField('injuryNarrative', value)}
              placeholder="Document the injury details."
              value={draft.injuryNarrative}
            />
          </>
        ) : (
          <>
            <View style={{ marginTop: 15 }}>
              <FieldLabel>Primary Symptoms</FieldLabel>
              <TextInput
                accessibilityLabel="Primary Symptoms"
                autoCapitalize="sentences"
                onChangeText={value => updateField('primarySymptoms', value)}
                placeholder="Enter main symptoms"
                placeholderTextColor="#94a3b8"
                returnKeyType="next"
                value={draft.primarySymptoms}
                style={inputStyle}
              />
            </View>
            <ChoiceGroup
              onChange={value => updateField('illnessTypes', value)}
              options={illnessTypes}
              selected={draft.illnessTypes}
              title="Illness Type"
            />
            <NarrativeField
              label="Illness Narrative"
              onChange={value => updateField('illnessNarrative', value)}
              placeholder="Document the illness details."
              value={draft.illnessNarrative}
            />
          </>
        )}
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

function NarrativeField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={{ marginTop: 16 }}>
      <FieldLabel>{label}</FieldLabel>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="sentences"
        multiline
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        textAlignVertical="top"
        value={value}
        style={[inputStyle, { minHeight: 116, paddingVertical: 12 }]}
      />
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

const calendarDotStyle = {
  width: 3,
  height: 3,
  borderRadius: 2,
  backgroundColor: colors.blue,
} as const;

export default ChiefComplaintDetailsForm;
