import { useRef } from 'react';
import {
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import SignatureDateField from './SignatureDateField';
import SignatureDrawingPad, {
  type SignatureDrawingPadHandle,
} from './SignatureDrawingPad';
import type { PatientSignaturesDraft } from '../types/epcrTypes';

type PatientSignaturesFormProps = {
  draft: PatientSignaturesDraft;
  savedMessage: string | null;
  onChange: (draft: PatientSignaturesDraft) => void;
  onBack: () => void;
  onSave: (physicalSignature: string) => void;
  onSaveAndNext: (physicalSignature: string) => void;
};

const blue = '#19b9ee';
const ink = '#26343d';
const line = '#d9e4e9';

function PatientSignaturesForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: PatientSignaturesFormProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 640;
  const pointCount = draft.physicalSignature.reduce(
    (total, stroke) => total + stroke.length,
    0,
  );
  const signaturePadRef = useRef<SignatureDrawingPadHandle>(null);

  async function saveWithSignature(save: (data: string) => void) {
    try {
      save((await signaturePadRef.current?.capturePng()) ?? '');
    } catch {
      Alert.alert(
        'Signature unavailable',
        'The signature image could not be prepared. Please try again.',
      );
    }
  }

  return (
    <View style={{ width: '100%' }}>
      <View style={cardStyle}>
        <View style={formBodyStyle}>
          <View
            style={[
              fieldsRowStyle,
              isWide ? undefined : { flexDirection: 'column' },
            ]}
          >
            <View style={{ flex: 1 }}>
              <FieldLabel>Patient / Guardian Typed Signature</FieldLabel>
              <TextInput
                accessibilityLabel="Patient or guardian typed signature"
                autoCapitalize="words"
                onChangeText={typedSignature =>
                  onChange({ ...draft, typedSignature })
                }
                placeholder="Type full legal name"
                placeholderTextColor="#9aa5ad"
                value={draft.typedSignature}
                style={textInputStyle}
              />
            </View>

            <View style={{ flex: 1 }}>
              <SignatureDateField
                onChange={signatureDate =>
                  onChange({ ...draft, signatureDate })
                }
                value={draft.signatureDate}
              />
            </View>
          </View>

          <View style={physicalSignatureCardStyle}>
            <FieldLabel>Patient / Guardian Physical Signature</FieldLabel>
            <SignatureDrawingPad
              accessibilityLabel="Patient or guardian physical signature area"
              drawing={draft.physicalSignature}
              height={160}
              onChange={physicalSignature =>
                onChange({ ...draft, physicalSignature })
              }
              ref={signaturePadRef}
            />
            <View style={signaturePadFooterStyle}>
              {pointCount ? (
                <Text style={signatureCapturedTextStyle}>
                  Signature captured
                </Text>
              ) : (
                <View />
              )}
              <Pressable
                accessibilityRole="button"
                onPress={() => onChange({ ...draft, physicalSignature: [] })}
                style={clearButtonStyle}
              >
                <Text style={clearButtonTextStyle}>Clear Signature</Text>
              </Pressable>
            </View>
          </View>

          <View style={disclaimerStyle}>
            <Text style={disclaimerTextStyle}>
              Disclaimer text pending. Replace this placeholder with the
              approved statement before production use.
            </Text>
          </View>
        </View>

        {savedMessage ? (
          <View accessibilityRole="alert" style={savedNoticeStyle}>
            <Text style={{ color: '#0f766e', fontSize: 12, lineHeight: 17 }}>
              {savedMessage}
            </Text>
          </View>
        ) : null}

        <View style={footerStyle}>
          <ActionButton label="‹ Back" onPress={onBack} variant="back" />
          <View style={{ flex: 1 }} />
          <ActionButton
            label="Save"
            onPress={() => void saveWithSignature(onSave)}
            variant="save"
          />
          <ActionButton
            label="Save & Next"
            onPress={() => void saveWithSignature(onSaveAndNext)}
            variant="next"
          />
        </View>
      </View>
    </View>
  );
}

function FieldLabel({ children }: { children: string }) {
  return <Text style={fieldLabelStyle}>{children}</Text>;
}

function ActionButton({
  label,
  onPress,
  variant,
}: {
  label: string;
  onPress: () => void;
  variant: 'back' | 'save' | 'next';
}) {
  const back = variant === 'back';
  const save = variant === 'save';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        actionButtonStyle,
        back ? backButtonStyle : undefined,
        save ? saveButtonStyle : undefined,
        variant === 'next' ? nextButtonStyle : undefined,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          actionButtonTextStyle,
          back ? backButtonTextStyle : undefined,
          save ? saveButtonTextStyle : undefined,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const cardStyle = {
  overflow: 'hidden' as const,
  marginBottom: 12,
  borderWidth: 1,
  borderColor: line,
  borderRadius: 16,
  backgroundColor: '#ffffff',
  shadowColor: '#1e293b',
  shadowOpacity: 0.04,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 1,
};

const formBodyStyle = {
  paddingHorizontal: 16,
  paddingTop: 17,
  paddingBottom: 14,
};

const fieldsRowStyle = {
  flexDirection: 'row' as const,
  gap: 14,
  marginBottom: 15,
};

const fieldLabelStyle = {
  marginBottom: 7,
  color: '#3d5968',
  fontSize: 11,
  lineHeight: 16,
  fontWeight: '700' as const,
};

const textInputStyle = {
  minHeight: 42,
  paddingHorizontal: 11,
  borderWidth: 1,
  borderColor: '#c8d6dc',
  borderRadius: 7,
  backgroundColor: '#ffffff',
  color: ink,
  fontSize: 13,
  lineHeight: 18,
};

const physicalSignatureCardStyle = {
  padding: 12,
  borderWidth: 1,
  borderColor: '#d6e1e6',
  borderRadius: 9,
  backgroundColor: '#fbfdfe',
};

const signaturePadFooterStyle = {
  minHeight: 28,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingTop: 4,
};

const signatureCapturedTextStyle = {
  color: '#0f766e',
  fontSize: 10,
  lineHeight: 14,
  fontWeight: '600' as const,
};

const clearButtonStyle = {
  minHeight: 30,
  justifyContent: 'center' as const,
  paddingHorizontal: 5,
};

const clearButtonTextStyle = {
  color: '#dc4b4b',
  fontSize: 10,
  lineHeight: 14,
  fontWeight: '500' as const,
};

const disclaimerStyle = {
  marginTop: 15,
  paddingHorizontal: 12,
  paddingVertical: 11,
  borderWidth: 1,
  borderColor: '#f1dcaa',
  borderRadius: 7,
  backgroundColor: '#fff9e9',
};

const disclaimerTextStyle = {
  color: '#967125',
  fontSize: 10,
  lineHeight: 15,
};

const footerStyle = {
  minHeight: 58,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 8,
  paddingHorizontal: 16,
  paddingVertical: 9,
  borderTopWidth: 1,
  borderTopColor: '#e3eaee',
  backgroundColor: '#fbfdfe',
};

const actionButtonStyle = {
  minWidth: 84,
  minHeight: 40,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 12,
  borderRadius: 6,
  backgroundColor: blue,
};

const backButtonStyle = {
  alignSelf: 'flex-start' as const,
  backgroundColor: '#e8eef1',
};

const saveButtonStyle = {
  backgroundColor: '#36b584',
};

const nextButtonStyle = {
  minWidth: 96,
};

const actionButtonTextStyle = {
  color: '#ffffff',
  fontSize: 11,
  lineHeight: 15,
  fontWeight: '700' as const,
};

const backButtonTextStyle = {
  color: '#536773',
};

const saveButtonTextStyle = {
  color: '#ffffff',
};

const savedNoticeStyle = {
  marginHorizontal: 16,
  marginBottom: 10,
  paddingHorizontal: 13,
  paddingVertical: 10,
  borderRadius: 12,
  backgroundColor: '#ecfdf8',
};

export default PatientSignaturesForm;
