import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import CalendarDatePicker from '../../../shared/components/ui/CalendarDatePicker';

import type {
  EpcrAgency,
  PatientInformationDraft,
  PatientInformationDraftField,
  PatientInformationSaveAction,
  PunchTimeMetadata,
} from '../types/epcrTypes';

type PatientInformationFormProps = {
  agency: EpcrAgency | null;
  isDraftCreated: boolean;
  patient: PatientInformationDraft;
  isSaving: boolean;
  savingAction: PatientInformationSaveAction | null;
  error: string | null;
  savedMessage: string | null;
  onChange: (field: PatientInformationDraftField, value: string) => void;
  onPunchTreatmentTime: (value: string, metadata: PunchTimeMetadata) => void;
  onSave: () => void;
  onSaveAndNext: () => void;
  onChooseAgency: () => void;
};

const colors = {
  blue: '#073fd6',
  ink: '#0f172a',
  muted: '#64748b',
  line: '#dbe3ee',
  paleBlue: '#eff6ff',
  green: '#0f766e',
  paleGreen: '#ecfdf8',
  red: '#b42318',
} as const;

const compactText = { maxFontSizeMultiplier: 1.15 } as const;

function CalendarIcon() {
  return (
    <View
      accessible={false}
      style={{
        width: 20,
        height: 20,
        overflow: 'hidden',
        borderWidth: 1.5,
        borderColor: colors.blue,
        borderRadius: 4,
        backgroundColor: '#ffffff',
      }}
    >
      <View
        style={{
          height: 6,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-evenly',
          backgroundColor: colors.blue,
        }}
      >
        <View
          style={{
            width: 2,
            height: 3,
            borderRadius: 1,
            backgroundColor: '#ffffff',
          }}
        />
        <View
          style={{
            width: 2,
            height: 3,
            borderRadius: 1,
            backgroundColor: '#ffffff',
          }}
        />
      </View>
      <View
        style={{
          flex: 1,
          justifyContent: 'space-between',
          paddingHorizontal: 2,
          paddingVertical: 2,
        }}
      >
        {[0, 1].map(row => (
          <View
            key={row}
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            {[0, 1, 2].map(day => (
              <View
                key={day}
                style={{
                  width: 3,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: row === 1 && day === 2 ? '#38bdf8' : colors.blue,
                }}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

type TextFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (value: string) => void;
  required?: boolean;
  keyboardType?:
    | 'default'
    | 'email-address'
    | 'phone-pad'
    | 'numbers-and-punctuation';
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words';
};

function TextField({
  label,
  value,
  placeholder,
  onChangeText,
  required,
  keyboardType = 'default',
  multiline = false,
  autoCapitalize = 'words',
}: TextFieldProps) {
  return (
    <View style={{ marginBottom: 15 }}>
      <Text
        {...compactText}
        style={{
          color: '#334155',
          fontSize: 13,
          lineHeight: 18,
          fontWeight: '600',
          marginBottom: 6,
        }}
      >
        {label}
        {required ? <Text style={{ color: colors.blue }}> *</Text> : null}
      </Text>
      <TextInput
        accessibilityLabel={`${label}${required ? ', required' : ''}`}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        maxFontSizeMultiplier={1.15}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        returnKeyType={multiline ? 'default' : 'next'}
        style={{
          minHeight: multiline ? 82 : 48,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 12,
          backgroundColor: '#ffffff',
          paddingHorizontal: 13,
          paddingVertical: multiline ? 11 : 0,
          color: colors.ink,
          fontSize: 14,
          lineHeight: 20,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
        value={value}
      />
    </View>
  );
}

type DateFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  required?: boolean;
  maxDate?: Date;
  onChangeText: (value: string) => void;
};

function DateField({
  label,
  value,
  placeholder,
  required,
  maxDate,
  onChangeText,
}: DateFieldProps) {
  const [calendarVisible, setCalendarVisible] = useState(false);

  return (
    <View style={{ marginBottom: 15 }}>
      <Text
        maxFontSizeMultiplier={1.15}
        style={{
          color: '#334155',
          fontSize: 13,
          lineHeight: 18,
          fontWeight: '600',
          marginBottom: 6,
        }}
      >
        {label}
        {required ? <Text style={{ color: colors.blue }}> *</Text> : null}
      </Text>
      <View
        style={{
          minHeight: 48,
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 12,
          backgroundColor: '#ffffff',
          paddingLeft: 12,
          paddingRight: 5,
        }}
      >
        <TextInput
          accessibilityLabel={`${label}${required ? ', required' : ''}`}
          keyboardType="numbers-and-punctuation"
          maxFontSizeMultiplier={1.15}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94a3b8"
          returnKeyType="next"
          style={{
            minHeight: 46,
            flex: 1,
            paddingVertical: 0,
            color: colors.ink,
            fontSize: 14,
          }}
          value={value}
        />
        <Pressable
          accessibilityLabel={`Open ${label.toLowerCase()} calendar`}
          accessibilityRole="button"
          onPress={() => setCalendarVisible(true)}
          style={{
            width: 38,
            height: 38,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 10,
            backgroundColor: colors.paleBlue,
          }}
        >
          <CalendarIcon />
        </Pressable>
      </View>
      <CalendarDatePicker
        initialDate={value}
        maxDate={maxDate}
        onCancel={() => setCalendarVisible(false)}
        onSelect={date => {
          onChangeText(date);
          setCalendarVisible(false);
        }}
        visible={calendarVisible}
      />
    </View>
  );
}

type ChoiceFieldProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

function ChoiceField({ label, value, options, onChange }: ChoiceFieldProps) {
  return (
    <View style={{ marginBottom: 15 }}>
      <Text
        {...compactText}
        style={{
          color: '#334155',
          fontSize: 13,
          lineHeight: 18,
          fontWeight: '600',
          marginBottom: 7,
        }}
      >
        {label}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
        {options.map(option => {
          const selected = value === option;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={option}
              onPress={() => onChange(selected ? '' : option)}
              style={{
                minHeight: 36,
                justifyContent: 'center',
                paddingHorizontal: 11,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: selected ? colors.blue : colors.line,
                backgroundColor: selected ? colors.paleBlue : '#ffffff',
              }}
            >
              <Text
                {...compactText}
                style={{
                  color: selected ? colors.blue : '#475569',
                  fontSize: 12,
                  lineHeight: 16,
                  fontWeight: selected ? '700' : '500',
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

function PatientInformationForm({
  agency,
  isDraftCreated,
  patient,
  isSaving,
  savingAction,
  error,
  savedMessage,
  onChange,
  onPunchTreatmentTime,
  onSave,
  onSaveAndNext,
  onChooseAgency,
}: PatientInformationFormProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 700;
  const [hasLogoLoadError, setHasLogoLoadError] = useState(false);
  const [punchError, setPunchError] = useState<string | null>(null);

  useEffect(() => {
    setHasLogoLoadError(false);
  }, [agency?.logoUri]);

  function punchCurrentTime() {
    const now = new Date();
    const timeZoneId = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timeZoneId) {
      setPunchError('Device time zone could not be determined.');
      return;
    }

    try {
      const timeParts = new Intl.DateTimeFormat('en-GB', {
        timeZone: timeZoneId,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(now);
      const displayParts = new Intl.DateTimeFormat('en-US', {
        timeZone: timeZoneId,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZoneName: 'short',
      }).formatToParts(now);
      const part = (parts: Intl.DateTimeFormatPart[], type: string) =>
        parts.find(item => item.type === type)?.value ?? '';
      const punchedTime = `${part(timeParts, 'hour')}:${part(
        timeParts,
        'minute',
      )}`;
      const abbreviation = part(displayParts, 'timeZoneName');
      const displayTime = `${part(displayParts, 'hour')}:${part(
        displayParts,
        'minute',
      )} ${part(displayParts, 'dayPeriod')}`;

      if (!punchedTime || punchedTime === ':' || !abbreviation) {
        setPunchError('The device time could not be formatted.');
        return;
      }

      onPunchTreatmentTime(punchedTime, {
        timeZoneId,
        abbreviation,
        displayTime,
        punchedTime,
        capturedAtUtc: now.toISOString(),
      });
      setPunchError(null);
    } catch {
      setPunchError('The device time zone could not be determined.');
    }
  }

  function fieldRow(children: ReactNode[]) {
    return (
      <View
        style={{
          flexDirection: isWide ? 'row' : 'column',
          gap: isWide ? 12 : 0,
        }}
      >
        {children.map((child, index) => (
          <View key={index} style={{ flex: isWide ? 1 : undefined }}>
            {child}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View
      style={{
        width: '100%',
        borderRadius: 22,
        borderWidth: 1,
        borderColor: colors.line,
        backgroundColor: '#ffffff',
        padding: isWide ? 22 : 16,
        shadowColor: '#172b4d',
        shadowOpacity: 0.04,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 1,
      }}
    >
      <View className="mb-4 flex-row items-start">
        <View
          className="mr-3 items-center justify-center rounded-2xl"
          style={{ width: 42, height: 42, backgroundColor: colors.paleBlue }}
        >
          <Text style={{ color: colors.blue, fontSize: 20, fontWeight: '700' }}>
            02
          </Text>
        </View>
        <View className="flex-1">
          <Text
            {...compactText}
            style={{
              color: colors.ink,
              fontSize: 18,
              lineHeight: 23,
              fontWeight: '700',
            }}
          >
            Patient Information
          </Text>
          <Text
            {...compactText}
            style={{
              color: colors.muted,
              fontSize: 12,
              lineHeight: 18,
              marginTop: 3,
            }}
          >
            Enter the patient and treatment details. Fields marked * are
            required to complete the report.
          </Text>
        </View>
      </View>

      {agency ? (
        <View
          className="mb-5 flex-row items-center rounded-2xl"
          style={{
            padding: 11,
            backgroundColor: '#f8fafc',
            borderWidth: 1,
            borderColor: '#edf1f6',
          }}
        >
          <View
            className="mr-3 items-center justify-center overflow-hidden rounded-xl"
            style={{
              width: 46,
              height: 46,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: '#ffffff',
            }}
          >
            {agency.logoUri && !hasLogoLoadError ? (
              <Image
                accessibilityLabel={`${agency.name} logo`}
                onError={() => setHasLogoLoadError(true)}
                resizeMode="contain"
                source={{ uri: agency.logoUri }}
                style={{ width: 40, height: 40 }}
              />
            ) : (
              <Text
                style={{ color: colors.blue, fontSize: 13, fontWeight: '700' }}
              >
                {agency.name.slice(0, 2).toUpperCase()}
              </Text>
            )}
          </View>
          <View className="flex-1">
            <Text
              {...compactText}
              style={{ color: colors.muted, fontSize: 11, lineHeight: 15 }}
            >
              Ambulance agency
            </Text>
            <Text
              {...compactText}
              numberOfLines={2}
              style={{
                color: colors.ink,
                fontSize: 13,
                lineHeight: 18,
                fontWeight: '700',
                marginTop: 2,
              }}
            >
              {agency.name}
            </Text>
          </View>
          <View
            className="ml-2 rounded-full"
            style={{
              paddingHorizontal: 9,
              paddingVertical: 5,
              backgroundColor: colors.paleGreen,
            }}
          >
            <Text
              style={{
                color: colors.green,
                fontSize: 10,
                lineHeight: 13,
                fontWeight: '700',
              }}
            >
              {isDraftCreated ? 'Draft' : 'New'}
            </Text>
          </View>
        </View>
      ) : (
        <View
          style={{
            marginBottom: 16,
            padding: 12,
            borderRadius: 12,
            backgroundColor: colors.paleBlue,
          }}
        >
          <Text
            {...compactText}
            style={{ color: '#334155', fontSize: 12, lineHeight: 18 }}
          >
            Select an ambulance agency in Agency Information before saving a
            draft.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onChooseAgency}
            style={{ alignSelf: 'flex-start', paddingTop: 8, paddingRight: 8 }}
          >
            <Text
              style={{
                color: colors.blue,
                fontSize: 12,
                lineHeight: 16,
                fontWeight: '700',
              }}
            >
              Choose agency
            </Text>
          </Pressable>
        </View>
      )}

      {fieldRow([
        <TextField
          key="firstName"
          label="First name"
          required
          value={patient.firstName}
          placeholder="Enter first name"
          onChangeText={value => onChange('firstName', value)}
        />,
        <TextField
          key="middleName"
          label="Middle name"
          value={patient.middleName}
          placeholder="Enter middle name"
          onChangeText={value => onChange('middleName', value)}
        />,
      ])}
      <TextField
        label="Last name"
        required
        value={patient.lastName}
        placeholder="Enter last name"
        onChangeText={value => onChange('lastName', value)}
      />
      {fieldRow([
        <DateField
          key="dateOfBirth"
          label="Date of birth"
          required
          value={patient.dateOfBirth}
          placeholder="MM/DD/YYYY"
          maxDate={new Date()}
          onChangeText={value => onChange('dateOfBirth', value)}
        />,
        <ChoiceField
          key="sex"
          label="Sex"
          value={patient.sex}
          options={['Male', 'Female', 'Other', 'Prefer not to answer']}
          onChange={value => onChange('sex', value)}
        />,
      ])}
      {fieldRow([
        <TextField
          key="primaryPhone"
          label="Primary phone"
          value={patient.primaryPhone}
          placeholder="Enter phone number"
          keyboardType="phone-pad"
          onChangeText={value => onChange('primaryPhone', value)}
        />,
        <TextField
          key="secondaryPhone"
          label="Secondary phone"
          value={patient.secondaryPhone}
          placeholder="Enter alternate number"
          keyboardType="phone-pad"
          onChangeText={value => onChange('secondaryPhone', value)}
        />,
      ])}
      <ChoiceField
        label="Language"
        value={patient.language}
        options={['English', 'Spanish', 'Other']}
        onChange={value => onChange('language', value)}
      />
      {fieldRow([
        <DateField
          key="treatmentDate"
          label="Date of treatment"
          required
          value={patient.treatmentDate}
          placeholder="MM/DD/YYYY"
          onChangeText={value => onChange('treatmentDate', value)}
        />,
        <View key="treatmentTime" style={{ marginBottom: 15 }}>
          <Text
            {...compactText}
            style={{
              color: '#334155',
              fontSize: 13,
              lineHeight: 18,
              fontWeight: '600',
              marginBottom: 6,
            }}
          >
            Time of treatment
          </Text>
          <View style={{ flexDirection: 'row', gap: 7 }}>
            <TextInput
              accessibilityLabel="Time of treatment"
              keyboardType="numbers-and-punctuation"
              maxFontSizeMultiplier={1.15}
              onChangeText={value => onChange('treatmentTime', value)}
              placeholder="HH:MM"
              placeholderTextColor="#94a3b8"
              style={{
                flex: 1,
                minHeight: 48,
                borderWidth: 1,
                borderColor: colors.line,
                borderRadius: 12,
                backgroundColor: '#ffffff',
                paddingHorizontal: 12,
                color: colors.ink,
                fontSize: 14,
              }}
              value={patient.treatmentTime}
            />
            <Pressable
              accessibilityRole="button"
              onPress={punchCurrentTime}
              style={{
                minHeight: 48,
                justifyContent: 'center',
                paddingHorizontal: 11,
                borderRadius: 12,
                backgroundColor: colors.paleBlue,
              }}
            >
              <Text
                style={{
                  color: colors.blue,
                  fontSize: 11,
                  lineHeight: 15,
                  fontWeight: '700',
                }}
              >
                Punch time
              </Text>
            </Pressable>
          </View>
          <Text
            {...compactText}
            style={{
              color: colors.muted,
              fontSize: 10,
              lineHeight: 14,
              marginTop: 4,
            }}
          >
            Enter local time in 24-hour format.
          </Text>
          {punchError ? (
            <Text
              style={{
                color: colors.red,
                fontSize: 11,
                lineHeight: 15,
                marginTop: 4,
              }}
            >
              {punchError}
            </Text>
          ) : null}
        </View>,
      ])}
      <TextField
        label="Address"
        value={patient.address}
        placeholder="Enter street address"
        multiline
        onChangeText={value => onChange('address', value)}
      />
      {fieldRow([
        <TextField
          key="city"
          label="City"
          value={patient.city}
          placeholder="Enter city"
          onChangeText={value => onChange('city', value)}
        />,
        <TextField
          key="state"
          label="State / Province / Region"
          value={patient.state}
          placeholder="Enter region"
          onChangeText={value => onChange('state', value)}
        />,
      ])}
      {fieldRow([
        <TextField
          key="country"
          label="Country"
          value={patient.country}
          placeholder="Enter country"
          onChangeText={value => onChange('country', value)}
        />,
        <TextField
          key="zipCode"
          label="ZIP / Postal code"
          value={patient.zipCode}
          placeholder="Enter postal code"
          autoCapitalize="none"
          onChangeText={value => onChange('zipCode', value)}
        />,
      ])}
      {fieldRow([
        <TextField
          key="emailAddress"
          label="Email address"
          value={patient.emailAddress}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          onChangeText={value => onChange('emailAddress', value)}
        />,
        <ChoiceField
          key="interpreterNeeded"
          label="Interpreter needed?"
          value={patient.interpreterNeeded}
          options={['Yes', 'No']}
          onChange={value => onChange('interpreterNeeded', value)}
        />,
      ])}

      {error ? (
        <View
          style={{
            marginTop: 2,
            marginBottom: 12,
            padding: 11,
            borderRadius: 12,
            backgroundColor: '#fef2f2',
          }}
        >
          <Text
            {...compactText}
            style={{ color: colors.red, fontSize: 12, lineHeight: 18 }}
          >
            {error}
          </Text>
        </View>
      ) : null}
      {savedMessage ? (
        <View
          style={{
            marginTop: 2,
            marginBottom: 12,
            padding: 11,
            borderRadius: 12,
            backgroundColor: colors.paleGreen,
          }}
        >
          <Text
            {...compactText}
            style={{
              color: colors.green,
              fontSize: 12,
              lineHeight: 18,
              fontWeight: '600',
            }}
          >
            {savedMessage}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 9, marginTop: 2 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSaving || !agency }}
          disabled={isSaving || !agency}
          onPress={onSave}
          style={{
            flex: 1,
            minHeight: 50,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            borderWidth: 1,
            borderColor: isSaving || !agency ? '#cbd5e1' : colors.blue,
            borderRadius: 14,
            backgroundColor: '#ffffff',
          }}
        >
          {savingAction === 'save' ? (
            <ActivityIndicator color={colors.blue} size="small" />
          ) : null}
          <Text
            {...compactText}
            style={{
              color: isSaving || !agency ? '#94a3b8' : colors.blue,
              fontSize: 14,
              lineHeight: 20,
              fontWeight: '700',
              marginLeft: savingAction === 'save' ? 8 : 0,
            }}
          >
            {savingAction === 'save' ? 'Saving…' : 'Save'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSaving || !agency }}
          disabled={isSaving || !agency}
          onPress={onSaveAndNext}
          style={{
            flex: 1.25,
            minHeight: 50,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            borderRadius: 14,
            backgroundColor: isSaving || !agency ? '#94a3b8' : colors.blue,
          }}
        >
          {savingAction === 'next' ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : null}
          <Text
            {...compactText}
            style={{
              color: '#ffffff',
              fontSize: 13,
              lineHeight: 18,
              fontWeight: '700',
              marginLeft: savingAction === 'next' ? 8 : 0,
            }}
          >
            {savingAction === 'next' ? 'Saving…' : 'Save & Next'}
          </Text>
        </Pressable>
      </View>
      <Text
        {...compactText}
        style={{
          color: colors.muted,
          fontSize: 11,
          lineHeight: 16,
          textAlign: 'center',
          marginTop: 8,
        }}
      >
        Save keeps you here. Save &amp; Next checks required fields before
        saving.
      </Text>
    </View>
  );
}

export default PatientInformationForm;
