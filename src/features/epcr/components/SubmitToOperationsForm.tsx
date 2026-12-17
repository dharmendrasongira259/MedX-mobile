import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import type { EPCRPatientMatch } from '../api/epcrApi';

export type EPCRLinkedCall = {
  callId: number;
  patientId: number;
  callNumber: string;
};

type SubmitToOperationsFormProps = {
  isPreparing: boolean;
  isSubmitting: boolean;
  error: string | null;
  status: 'idle' | 'prepared' | 'submitted';
  matches: EPCRPatientMatch[];
  pageStartRecord: number;
  hasMore: boolean;
  selectedPatientId: number | null;
  linkedCall: EPCRLinkedCall | null;
  outcomeUnknown: boolean;
  onPrepare: () => void;
  onLoadPage: (pageStartRecord: number) => void;
  onSelectPatient: (patientId: number | null) => void;
  onSubmit: () => void;
};

const blue = '#073fd6';
const ink = '#0f172a';
const muted = '#64748b';
const line = '#dbe3ee';

function SubmitToOperationsForm({
  isPreparing,
  isSubmitting,
  error,
  status,
  matches,
  pageStartRecord,
  hasMore,
  selectedPatientId,
  linkedCall,
  outcomeUnknown,
  onPrepare,
  onLoadPage,
  onSelectPatient,
  onSubmit,
}: SubmitToOperationsFormProps) {
  const canSubmit =
    status === 'prepared' && !isPreparing && !isSubmitting && !outcomeUnknown;

  return (
    <View style={{ width: '100%' }}>
      <View style={cardStyle}>
        <View style={headerStyle}>
          <View style={iconStyle}>
            <Text style={{ color: blue, fontSize: 20, fontWeight: '700' }}>
              ✓
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={headingStyle}>Final submission</Text>
            <Text style={subheadingStyle}>
              Save the report sections and run the server validation before
              linking the patient and submitting this ePCR to Operations.
            </Text>
          </View>
        </View>

        {status === 'idle' ? (
          <View style={bodyStyle}>
            <View style={infoStyle}>
              <Text style={infoTitleStyle}>Final review</Text>
              <Text style={bodyTextStyle}>
                The latest values from each section are saved, required fields
                are checked, and possible patient matches are shown before a
                Call is created and the ePCR is submitted to Operations.
              </Text>
            </View>
            <ActionButton
              disabled={isPreparing || outcomeUnknown}
              label="Save & validate all sections"
              loading={isPreparing}
              onPress={onPrepare}
            />
          </View>
        ) : null}

        {status === 'prepared' && !linkedCall ? (
          <View style={bodyStyle}>
            <Text style={sectionTitleStyle}>Select the patient record</Text>
            <Text style={bodyTextStyle}>
              Review possible matches. Choose an existing patient or create a
              new patient record for this report before submitting it to
              Operations.
            </Text>

            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: selectedPatientId === null }}
              onPress={() => onSelectPatient(null)}
              style={choiceStyle(selectedPatientId === null)}
            >
              <View style={radioStyle(selectedPatientId === null)}>
                {selectedPatientId === null ? (
                  <View style={radioDotStyle} />
                ) : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={choiceTitleStyle}>Create new patient</Text>
                <Text style={helperStyle}>
                  Create a patient record from the information in this ePCR.
                </Text>
              </View>
            </Pressable>

            {matches.length ? (
              <View style={{ marginTop: 15 }}>
                <Text style={sectionTitleStyle}>Possible matches</Text>
                {matches.map(patient => {
                  const selected = selectedPatientId === patient.patientId;
                  const fullName = [
                    patient.firstName,
                    patient.middleName,
                    patient.lastName,
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <Pressable
                      accessibilityLabel={`Select existing patient ${
                        fullName || patient.patientId
                      }`}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      key={patient.patientId}
                      onPress={() => onSelectPatient(patient.patientId)}
                      style={choiceStyle(selected)}
                    >
                      <View style={radioStyle(selected)}>
                        {selected ? <View style={radioDotStyle} /> : null}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={choiceTitleStyle}>
                          {fullName || `Patient ${patient.patientId}`}
                        </Text>
                        <Text style={helperStyle}>
                          ID {patient.patientId}
                          {patient.dateOfBirth
                            ? ` · DOB ${patient.dateOfBirth}`
                            : ''}
                          {patient.maskedPhone
                            ? ` · ${patient.maskedPhone}`
                            : ''}
                          {patient.zipCode ? ` · ZIP ${patient.zipCode}` : ''}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={[infoStyle, { marginTop: 15 }]}>
                <Text style={bodyTextStyle}>
                  No possible patient matches were returned. Creating a new
                  patient is selected.
                </Text>
              </View>
            )}

            <View style={paginationStyle}>
              {pageStartRecord > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onLoadPage(Math.max(0, pageStartRecord - 25))}
                  style={pageButtonStyle}
                >
                  <Text style={pageButtonTextStyle}>Previous</Text>
                </Pressable>
              ) : (
                <View />
              )}
              {hasMore ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onLoadPage(pageStartRecord + 25)}
                  style={pageButtonStyle}
                >
                  <Text style={pageButtonTextStyle}>Next</Text>
                </Pressable>
              ) : null}
            </View>

            <ActionButton
              disabled={!canSubmit}
              label="Create Call & Final Submit to Operations"
              loading={isSubmitting}
              onPress={onSubmit}
            />
          </View>
        ) : null}

        {status === 'prepared' && linkedCall ? (
          <View style={bodyStyle}>
            <View style={infoStyle}>
              <Text style={infoTitleStyle}>Call linked</Text>
              <Text style={bodyTextStyle}>
                Patient ID {linkedCall.patientId} · Call ID {linkedCall.callId}{' '}
                · Call No. {linkedCall.callNumber}
              </Text>
            </View>
            <ActionButton
              disabled={!canSubmit}
              label="Final Submit to Operations"
              loading={isSubmitting}
              onPress={onSubmit}
            />
          </View>
        ) : null}

        {status === 'submitted' ? (
          <View style={bodyStyle}>
            <View style={successStyle}>
              <Text style={successTitleStyle}>Submitted to Operations</Text>
              <Text style={bodyTextStyle}>
                Status: SubmittedToOperations. This ePCR is now in the
                Operations for review.
              </Text>
              {linkedCall ? (
                <Text style={bodyTextStyle}>
                  Patient ID {linkedCall.patientId} · Call ID{' '}
                  {linkedCall.callId} · Call No. {linkedCall.callNumber}
                </Text>
              ) : null}
              <Text style={bodyTextStyle}>
                HQ submission is available after an authorized Operations user
                unlocks this ePCR.
              </Text>
            </View>
          </View>
        ) : null}

        {error ? (
          <View accessibilityRole="alert" style={errorStyle}>
            <Text style={{ color: '#991b1b', fontSize: 13, lineHeight: 19 }}>
              {error}
            </Text>
          </View>
        ) : null}

        {outcomeUnknown ? (
          <View accessibilityRole="alert" style={warningStyle}>
            <Text style={{ color: '#854d0e', fontSize: 12, lineHeight: 18 }}>
              The server did not confirm the outcome. Reopen or reload this ePCR
              to check its status before trying again.
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function ActionButton({
  label,
  disabled,
  loading,
  onPress,
}: {
  label: string;
  disabled: boolean;
  loading: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
      style={buttonStyle(!disabled)}
    >
      {loading ? (
        <ActivityIndicator color="#ffffff" />
      ) : (
        <Text style={buttonTextStyle}>{label}</Text>
      )}
    </Pressable>
  );
}

const cardStyle = {
  marginBottom: 14,
  overflow: 'hidden' as const,
  borderWidth: 1,
  borderColor: line,
  borderRadius: 18,
  backgroundColor: '#ffffff',
};
const headerStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 12,
  padding: 16,
  borderBottomWidth: 1,
  borderBottomColor: '#e5eaf1',
};
const iconStyle = {
  width: 42,
  height: 42,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderRadius: 12,
  backgroundColor: '#eff6ff',
};
const headingStyle = {
  color: ink,
  fontSize: 16,
  lineHeight: 21,
  fontWeight: '700' as const,
};
const subheadingStyle = {
  marginTop: 3,
  color: muted,
  fontSize: 12,
  lineHeight: 17,
};
const bodyStyle = { padding: 16 };
const infoStyle = { padding: 13, borderRadius: 13, backgroundColor: '#eff6ff' };
const infoTitleStyle = {
  marginBottom: 4,
  color: ink,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '700' as const,
};
const bodyTextStyle = { color: '#475569', fontSize: 12, lineHeight: 18 };
const sectionTitleStyle = {
  marginBottom: 7,
  color: ink,
  fontSize: 14,
  lineHeight: 19,
  fontWeight: '700' as const,
};
const choiceStyle = (selected: boolean) => ({
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 10,
  marginTop: 8,
  padding: 12,
  borderWidth: 1,
  borderColor: selected ? '#4c78f5' : line,
  borderRadius: 13,
  backgroundColor: selected ? '#f3f7ff' : '#ffffff',
});
const radioStyle = (selected: boolean) => ({
  width: 19,
  height: 19,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderWidth: 1.5,
  borderColor: selected ? blue : '#94a3b8',
  borderRadius: 10,
});
const radioDotStyle = {
  width: 9,
  height: 9,
  borderRadius: 5,
  backgroundColor: blue,
};
const choiceTitleStyle = {
  color: ink,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '700' as const,
};
const helperStyle = {
  marginTop: 2,
  color: muted,
  fontSize: 11,
  lineHeight: 16,
};
const paginationStyle = {
  flexDirection: 'row' as const,
  justifyContent: 'space-between' as const,
  marginTop: 8,
  marginBottom: 12,
};
const pageButtonStyle = {
  minHeight: 36,
  justifyContent: 'center' as const,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: line,
  borderRadius: 9,
};
const pageButtonTextStyle = {
  color: blue,
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '600' as const,
};
const buttonStyle = (enabled: boolean) => ({
  minHeight: 48,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  marginTop: 14,
  paddingHorizontal: 14,
  borderRadius: 12,
  backgroundColor: enabled ? blue : '#94a3b8',
});
const buttonTextStyle = {
  color: '#ffffff',
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '700' as const,
};
const errorStyle = {
  marginHorizontal: 16,
  marginBottom: 14,
  padding: 12,
  borderRadius: 11,
  backgroundColor: '#fff1f0',
};
const warningStyle = {
  marginHorizontal: 16,
  marginBottom: 14,
  padding: 12,
  borderRadius: 11,
  backgroundColor: '#fff7ed',
};
const successStyle = {
  padding: 13,
  borderRadius: 13,
  borderWidth: 1,
  borderColor: '#a7f3d0',
  backgroundColor: '#ecfdf5',
};
const successTitleStyle = {
  marginBottom: 4,
  color: '#047857',
  fontSize: 14,
  lineHeight: 19,
  fontWeight: '700' as const,
};

export default SubmitToOperationsForm;
