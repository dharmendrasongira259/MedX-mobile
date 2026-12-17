import { useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import type {
  VitalsExaminationDraft,
  VitalsExaminationEntry,
  VitalsSystemAssessment,
  VitalsSystemKey,
} from '../types/epcrTypes';

type VitalsExaminationFormProps = {
  draft: VitalsExaminationDraft;
  savedMessage: string | null;
  onChange: (draft: VitalsExaminationDraft) => void;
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
  green: '#0f766e',
  paleGreen: '#ecfdf8',
} as const;

const systems: {
  key: VitalsSystemKey;
  label: string;
  findings: string[];
}[] = [
  {
    key: 'headNeck',
    label: 'Head / Neck',
    findings: ['Pain', 'Stiffness', 'Swelling', 'Other'],
  },
  {
    key: 'eyesPupils',
    label: 'Eyes / Pupils',
    findings: ['PERRLA', 'Unequal', 'Blurred', 'Other'],
  },
  {
    key: 'chestLungs',
    label: 'Chest / Lungs',
    findings: ['Clear', 'Cough', 'Shortness of breath', 'Other'],
  },
  {
    key: 'extremities',
    label: 'Extremities',
    findings: ['Weakness', 'Numbness', 'Tingling', 'Swelling', 'Other'],
  },
  {
    key: 'neurological',
    label: 'Neurological',
    findings: ['Normal', 'Decreased sensation', 'Reduced reflexes', 'Other'],
  },
];

const appearanceOptions = [
  'Normal',
  'Mild distress',
  'Moderate distress',
  'Severe distress',
];

const vitalFields: {
  key: Exclude<
    keyof VitalsExaminationEntry,
    'time' | 'systems' | 'additionalFindings' | 'generalAppearance'
  >;
  label: string;
  placeholder: string;
  keyboardType: 'default' | 'decimal-pad';
}[] = [
  {
    key: 'bloodPressure',
    label: 'Blood Pressure (mmHg)',
    placeholder: 'e.g. 120/80',
    keyboardType: 'default',
  },
  {
    key: 'pulse',
    label: 'Pulse (bpm)',
    placeholder: 'Beats per minute',
    keyboardType: 'decimal-pad',
  },
  {
    key: 'temperature',
    label: 'Temperature (°F)',
    placeholder: 'Enter temperature in Fahrenheit',
    keyboardType: 'decimal-pad',
  },
  {
    key: 'respiration',
    label: 'Respiration (breaths/min)',
    placeholder: 'Breaths per minute',
    keyboardType: 'decimal-pad',
  },
  {
    key: 'height',
    label: 'Height',
    placeholder: 'Enter height',
    keyboardType: 'default',
  },
  {
    key: 'weight',
    label: 'Weight',
    placeholder: 'Enter weight',
    keyboardType: 'decimal-pad',
  },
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

function FindingSelect({
  expanded,
  label,
  options,
  value,
  onToggle,
  onChange,
}: {
  expanded: boolean;
  label: string;
  options: string[];
  value: string;
  onToggle: () => void;
  onChange: (value: string) => void;
}) {
  return (
    <View>
      <FieldLabel>{label}</FieldLabel>
      <Pressable
        accessibilityLabel={`${label}, ${value || 'Select'}`}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={selectStyle}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            color: value ? colors.ink : '#94a3b8',
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {value || 'Select'}
        </Text>
        <Text style={{ color: colors.blue, fontSize: 16, lineHeight: 20 }}>
          {expanded ? '⌃' : '⌄'}
        </Text>
      </Pressable>

      {expanded ? (
        <View style={dropdownMenuStyle}>
          {options.map(option => {
            const isSelected = option === value;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                key={option}
                onPress={() => {
                  onChange(option);
                  onToggle();
                }}
                style={[
                  dropdownOptionStyle,
                  isSelected ? selectedDropdownOptionStyle : undefined,
                ]}
              >
                <Text
                  style={{
                    flex: 1,
                    color: isSelected ? colors.blue : colors.label,
                    fontSize: 13,
                    lineHeight: 18,
                    fontWeight: isSelected ? '600' : '500',
                  }}
                >
                  {option}
                </Text>
                {isSelected ? (
                  <Text style={{ color: colors.blue, fontWeight: '700' }}>
                    ✓
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

function StatusChoice({
  value,
  onChange,
}: {
  value: VitalsSystemAssessment['status'];
  onChange: (value: VitalsSystemAssessment['status']) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 7 }}>
      {(['normal', 'abnormal'] as const).map(status => {
        const isSelected = value === status;
        const label = status === 'normal' ? 'Normal' : 'Abnormal';
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            key={status}
            onPress={() => onChange(status)}
            style={{
              minHeight: 36,
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 8,
              borderWidth: 1,
              borderColor: isSelected ? '#b6caff' : colors.line,
              borderRadius: 10,
              backgroundColor: isSelected ? colors.paleBlue : '#ffffff',
            }}
          >
            <Text
              style={{
                color: isSelected ? colors.blue : colors.label,
                fontSize: 12,
                lineHeight: 16,
                fontWeight: isSelected ? '700' : '500',
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SystemAssessmentCard({
  findingSelectId,
  expandedSelect,
  onToggleSelect,
  label,
  options,
  value,
  onChange,
}: {
  findingSelectId: string;
  expandedSelect: string | null;
  onToggleSelect: (selectId: string) => void;
  label: string;
  options: string[];
  value: VitalsSystemAssessment;
  onChange: (value: VitalsSystemAssessment) => void;
}) {
  return (
    <View style={systemCardStyle}>
      <Text
        maxFontSizeMultiplier={1.1}
        style={{
          marginBottom: 10,
          color: colors.ink,
          fontSize: 14,
          lineHeight: 19,
          fontWeight: '700',
        }}
      >
        {label}
      </Text>
      <StatusChoice
        onChange={status => onChange({ ...value, status })}
        value={value.status}
      />
      <View style={{ marginTop: 11 }}>
        <FindingSelect
          expanded={expandedSelect === findingSelectId}
          label="Finding"
          onChange={finding => onChange({ ...value, finding })}
          onToggle={() => onToggleSelect(findingSelectId)}
          options={options}
          value={value.finding}
        />
      </View>
    </View>
  );
}

function VitalsExaminationForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: VitalsExaminationFormProps) {
  const [activeObservation, setActiveObservation] = useState<0 | 1>(0);
  const [expandedSelect, setExpandedSelect] = useState<string | null>(null);
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const currentObservation = draft.observations[activeObservation];

  function updateObservation<K extends keyof VitalsExaminationEntry>(
    field: K,
    value: VitalsExaminationEntry[K],
  ) {
    const observations = [
      ...draft.observations,
    ] as VitalsExaminationDraft['observations'];
    observations[activeObservation] = {
      ...observations[activeObservation],
      [field]: value,
    };
    onChange({ observations });
  }

  function updateSystem(
    system: VitalsSystemKey,
    value: VitalsSystemAssessment,
  ) {
    updateObservation('systems', {
      ...currentObservation.systems,
      [system]: value,
    });
  }

  function toggleSelect(selectId: string) {
    setExpandedSelect(current => (current === selectId ? null : selectId));
  }

  function punchTime() {
    const time = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    updateObservation('time', time);
  }

  return (
    <View style={{ width: '100%' }}>
      <View style={observationTabsStyle}>
        {([0, 1] as const).map(index => {
          const isSelected = activeObservation === index;
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              key={index}
              onPress={() => {
                setActiveObservation(index);
                setExpandedSelect(null);
              }}
              style={{
                minHeight: 44,
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 8,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: isSelected ? colors.blue : 'transparent',
                backgroundColor: isSelected ? '#ffffff' : 'transparent',
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: isSelected ? colors.blue : colors.muted,
                  fontSize: 12,
                  lineHeight: 16,
                  fontWeight: '700',
                }}
              >
                Vitals / Examination {index + 1}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={cardStyle}>
        <Text style={cardHeadingStyle}>Observation time</Text>
        <View style={{ marginTop: 13 }}>
          <FieldLabel>Time</FieldLabel>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <TextInput
              accessibilityLabel={`Vitals / Examination ${
                activeObservation + 1
              } time`}
              keyboardType="numbers-and-punctuation"
              onChangeText={value => updateObservation('time', value)}
              placeholder="--:-- --"
              placeholderTextColor="#94a3b8"
              value={currentObservation.time}
              style={[inputStyle, { flex: 1 }]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Stamp current time"
              onPress={punchTime}
              style={stampButtonStyle}
            >
              <Text
                style={{ color: colors.blue, fontSize: 12, fontWeight: '700' }}
              >
                Stamp
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={cardStyle}>
        <Text style={cardHeadingStyle}>System examination</Text>
        <Text
          style={{
            marginTop: 3,
            marginBottom: 13,
            color: colors.muted,
            fontSize: 12,
            lineHeight: 17,
          }}
        >
          Mark each system normal or abnormal and record a finding.
        </Text>
        <View style={{ gap: 10 }}>
          {systems.map(system => (
            <SystemAssessmentCard
              expandedSelect={expandedSelect}
              findingSelectId={`${activeObservation}-${system.key}`}
              key={system.key}
              label={system.label}
              onChange={value => updateSystem(system.key, value)}
              onToggleSelect={toggleSelect}
              options={system.findings}
              value={currentObservation.systems[system.key]}
            />
          ))}
        </View>
      </View>

      <View style={cardStyle}>
        <Text style={cardHeadingStyle}>Vital signs</Text>
        <View style={{ gap: 13, marginTop: 13 }}>
          {Array.from(
            { length: Math.ceil(vitalFields.length / 2) },
            (_, row) => {
              const rowFields = vitalFields.slice(row * 2, row * 2 + 2);
              return (
                <View
                  key={row}
                  style={{
                    flexDirection: 'row',
                    gap: 10,
                    flexWrap: isWide ? 'nowrap' : 'wrap',
                  }}
                >
                  {rowFields.map(field => (
                    <View key={field.key} style={{ flex: 1, minWidth: 0 }}>
                      <FieldLabel>{field.label}</FieldLabel>
                      <TextInput
                        accessibilityLabel={field.label}
                        keyboardType={field.keyboardType}
                        onChangeText={value =>
                          updateObservation(field.key, value)
                        }
                        placeholder={field.placeholder}
                        placeholderTextColor="#94a3b8"
                        value={currentObservation[field.key]}
                        style={inputStyle}
                      />
                    </View>
                  ))}
                </View>
              );
            },
          )}
        </View>
      </View>

      <View style={cardStyle}>
        <Text style={cardHeadingStyle}>Examination notes</Text>
        <View style={{ marginTop: 13 }}>
          <FindingSelect
            expanded={expandedSelect === `${activeObservation}-appearance`}
            label="General Appearance"
            onChange={value => updateObservation('generalAppearance', value)}
            onToggle={() => toggleSelect(`${activeObservation}-appearance`)}
            options={appearanceOptions}
            value={currentObservation.generalAppearance}
          />
        </View>
        <View style={{ marginTop: 15 }}>
          <FieldLabel>Additional Examination Findings</FieldLabel>
          <TextInput
            accessibilityLabel="Additional Examination Findings"
            autoCapitalize="sentences"
            multiline
            onChangeText={value =>
              updateObservation('additionalFindings', value)
            }
            placeholder="Enter additional examination findings"
            placeholderTextColor="#94a3b8"
            textAlignVertical="top"
            value={currentObservation.additionalFindings}
            style={[inputStyle, { minHeight: 108, paddingVertical: 12 }]}
          />
        </View>
      </View>

      {savedMessage ? (
        <View
          accessibilityRole="alert"
          style={{
            marginBottom: 12,
            paddingHorizontal: 13,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: colors.paleGreen,
          }}
        >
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
        borderColor: isPrimary ? colors.blue : '#cbd5e1',
        borderRadius: 13,
        backgroundColor: isPrimary ? colors.blue : '#ffffff',
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          color: isPrimary ? '#ffffff' : colors.label,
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

const systemCardStyle = {
  padding: 13,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 15,
  backgroundColor: '#fbfdff',
} as const;

const observationTabsStyle = {
  flexDirection: 'row' as const,
  gap: 4,
  marginBottom: 12,
  padding: 4,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 16,
  backgroundColor: '#f1f5f9',
};

const cardHeadingStyle = {
  color: colors.ink,
  fontSize: 15,
  lineHeight: 20,
  fontWeight: '700' as const,
};

const inputStyle = {
  minHeight: 48,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
  color: colors.ink,
  fontSize: 13,
  lineHeight: 18,
} as const;

const selectStyle = {
  minHeight: 46,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
};

const dropdownMenuStyle = {
  overflow: 'hidden' as const,
  marginTop: 5,
  padding: 4,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
  shadowColor: '#0f172a',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};

const dropdownOptionStyle = {
  minHeight: 40,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingHorizontal: 10,
  borderRadius: 8,
};

const selectedDropdownOptionStyle = {
  backgroundColor: colors.paleBlue,
};

const stampButtonStyle = {
  minHeight: 48,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 15,
  borderRadius: 12,
  backgroundColor: colors.paleBlue,
};

export default VitalsExaminationForm;
