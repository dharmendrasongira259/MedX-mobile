import { useRef, type RefObject } from 'react';
import {
  Alert,
  ActivityIndicator,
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
import type {
  ProviderSignaturePartyDraft,
  ProviderSignaturesDraft,
} from '../types/epcrTypes';

type ProviderSignaturesFormProps = {
  draft: ProviderSignaturesDraft;
  savedMessage: string | null;
  onChange: (draft: ProviderSignaturesDraft) => void;
  onBack: () => void;
  onSave: (providerSignature: string, driverSignature: string) => void;
  onPreview: (providerSignature: string, driverSignature: string) => void;
  onFinalSubmit: (providerSignature: string, driverSignature: string) => void;
  isFinalizing: boolean;
};

type SignaturePartyBlockProps = {
  title: string;
  nameLabel: string;
  signatureLabel: string;
  party: ProviderSignaturePartyDraft;
  signaturePadRef: RefObject<SignatureDrawingPadHandle | null>;
  isWide: boolean;
  onChange: (party: ProviderSignaturePartyDraft) => void;
};

const blue = '#19b9ee';
const ink = '#26343d';
const line = '#d9e4e9';

function ProviderSignaturesForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onPreview,
  onFinalSubmit,
  isFinalizing,
}: ProviderSignaturesFormProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 640;
  const providerSignaturePadRef = useRef<SignatureDrawingPadHandle>(null);
  const driverSignaturePadRef = useRef<SignatureDrawingPadHandle>(null);

  async function saveWithSignatures(
    save: (providerSignature: string, driverSignature: string) => void,
  ) {
    try {
      const [providerSignature, driverSignature] = await Promise.all([
        providerSignaturePadRef.current?.capturePng() ?? Promise.resolve(''),
        driverSignaturePadRef.current?.capturePng() ?? Promise.resolve(''),
      ]);
      save(providerSignature, driverSignature);
    } catch {
      Alert.alert(
        'Signature unavailable',
        'The signature images could not be prepared. Please try again.',
      );
    }
  }

  return (
    <View style={{ width: '100%' }}>
      <View style={formCardStyle}>
        <View style={formBodyStyle}>
          <SignaturePartyBlock
            isWide={isWide}
            nameLabel="Treating Provider Name *"
            onChange={treatingProvider =>
              onChange({ ...draft, treatingProvider })
            }
            party={draft.treatingProvider}
            signaturePadRef={providerSignaturePadRef}
            signatureLabel="Provider Physical Signature *"
            title="Treating Provider"
          />

          <SignaturePartyBlock
            isWide={isWide}
            nameLabel="Driver's Name *"
            onChange={driver => onChange({ ...draft, driver })}
            party={draft.driver}
            signaturePadRef={driverSignaturePadRef}
            signatureLabel="Driver Physical Signature *"
            title="Driver"
          />
        </View>

        {savedMessage ? (
          <View accessibilityRole="alert" style={savedNoticeStyle}>
            <Text style={{ color: '#0f766e', fontSize: 12, lineHeight: 17 }}>
              {savedMessage}
            </Text>
          </View>
        ) : null}

        <View style={[footerStyle, !isWide ? compactFooterStyle : undefined]}>
          <ActionButton
            compact={!isWide}
            disabled={isFinalizing}
            label="‹ Back"
            onPress={onBack}
            variant="back"
          />
          <ActionButton
            compact={!isWide}
            disabled={isFinalizing}
            label="Save"
            onPress={() => void saveWithSignatures(onSave)}
            variant="save"
          />
          <ActionButton
            compact={!isWide}
            disabled={isFinalizing}
            label="Preview Final"
            onPress={() => void saveWithSignatures(onPreview)}
            variant="preview"
          />
          <ActionButton
            compact={!isWide}
            disabled={isFinalizing}
            label="Final Submit to Operations"
            loading={isFinalizing}
            onPress={() => void saveWithSignatures(onFinalSubmit)}
            variant="final"
          />
        </View>
      </View>
    </View>
  );
}

function SignaturePartyBlock({
  title,
  nameLabel,
  signatureLabel,
  party,
  signaturePadRef,
  isWide,
  onChange,
}: SignaturePartyBlockProps) {
  return (
    <View style={partyCardStyle}>
      <Text style={partyHeadingStyle}>{title}</Text>

      <View
        style={[
          fieldRowStyle,
          isWide ? undefined : { flexDirection: 'column' },
        ]}
      >
        <View style={{ flex: 1.6 }}>
          <FieldLabel>{nameLabel}</FieldLabel>
          <TextInput
            accessibilityLabel={nameLabel}
            autoCapitalize="words"
            onChangeText={name => onChange({ ...party, name })}
            placeholder="Type full legal name"
            placeholderTextColor="#9aa5ad"
            value={party.name}
            style={inputStyle}
          />
        </View>

        <View style={{ flex: 1 }}>
          <SignatureDateField
            onChange={date => onChange({ ...party, date })}
            value={party.date}
          />
        </View>
      </View>

      <View style={{ marginTop: 13 }}>
        <FieldLabel>License Number</FieldLabel>
        <TextInput
          accessibilityLabel={`${title} License Number`}
          autoCapitalize="characters"
          onChangeText={licenseNumber => onChange({ ...party, licenseNumber })}
          placeholder="Enter license number"
          placeholderTextColor="#9aa5ad"
          value={party.licenseNumber}
          style={inputStyle}
        />
      </View>

      <View style={signatureCardStyle}>
        <FieldLabel>{signatureLabel}</FieldLabel>
        <SignatureDrawingPad
          accessibilityLabel={`${title} physical signature canvas`}
          drawing={party.signature}
          height={150}
          onChange={signature => onChange({ ...party, signature })}
          ref={signaturePadRef}
        />
        <View style={signaturePadFooterStyle}>
          <View />
          <Pressable
            accessibilityLabel={`Clear ${title} physical signature`}
            accessibilityRole="button"
            onPress={() => onChange({ ...party, signature: [] })}
            style={clearButtonStyle}
          >
            <Text style={clearButtonTextStyle}>Clear Signature</Text>
          </Pressable>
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
  compact,
  disabled,
  loading,
  onPress,
  variant,
}: {
  label: string;
  compact: boolean;
  disabled: boolean;
  loading?: boolean;
  onPress: () => void;
  variant: 'back' | 'save' | 'preview' | 'final';
}) {
  const back = variant === 'back';
  const save = variant === 'save';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
      style={[
        actionButtonStyle,
        compact ? compactButtonStyle : undefined,
        back ? backButtonStyle : undefined,
        save ? saveButtonStyle : undefined,
        variant === 'preview' ? previewButtonStyle : undefined,
        variant === 'final' ? finalButtonStyle : undefined,
        disabled ? disabledButtonStyle : undefined,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#ffffff" size="small" />
      ) : (
        <Text
          numberOfLines={compact && variant === 'final' ? 2 : 1}
          style={[
            actionButtonTextStyle,
            back ? backButtonTextStyle : undefined,
            compact && variant === 'final' ? compactFinalTextStyle : undefined,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const formCardStyle = {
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
  paddingTop: 16,
  paddingBottom: 14,
};

const partyCardStyle = {
  marginBottom: 13,
  padding: 13,
  borderWidth: 1,
  borderColor: '#d6e1e6',
  borderRadius: 10,
  backgroundColor: '#fbfdfe',
};

const partyHeadingStyle = {
  marginBottom: 13,
  color: ink,
  fontSize: 14,
  lineHeight: 19,
  fontWeight: '700' as const,
};

const fieldRowStyle = {
  flexDirection: 'row' as const,
  gap: 13,
};

const fieldLabelStyle = {
  marginBottom: 7,
  color: '#3d5968',
  fontSize: 11,
  lineHeight: 16,
  fontWeight: '700' as const,
};

const inputStyle = {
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

const signatureCardStyle = {
  marginTop: 15,
  padding: 11,
  borderWidth: 1,
  borderColor: '#d6e1e6',
  borderRadius: 9,
  backgroundColor: '#ffffff',
};

const signaturePadFooterStyle = {
  minHeight: 28,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingTop: 4,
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

const footerStyle = {
  minHeight: 58,
  flexDirection: 'row' as const,
  flexWrap: 'wrap' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  gap: 8,
  paddingHorizontal: 16,
  paddingVertical: 9,
  borderTopWidth: 1,
  borderTopColor: '#e3eaee',
  backgroundColor: '#fbfdfe',
};

const compactFooterStyle = {
  justifyContent: 'space-between' as const,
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

const compactButtonStyle = {
  flexBasis: '47%' as const,
  flexGrow: 1,
};

const backButtonStyle = {
  alignSelf: 'flex-start' as const,
  backgroundColor: '#e8eef1',
};

const saveButtonStyle = {
  backgroundColor: '#36b584',
};

const previewButtonStyle = {
  backgroundColor: blue,
};

const finalButtonStyle = {
  minWidth: 150,
  backgroundColor: blue,
};

const compactFinalTextStyle = {
  fontSize: 10,
  lineHeight: 13,
};

const disabledButtonStyle = {
  opacity: 0.6,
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

const savedNoticeStyle = {
  marginHorizontal: 16,
  marginBottom: 10,
  paddingHorizontal: 13,
  paddingVertical: 10,
  borderRadius: 12,
  backgroundColor: '#ecfdf8',
};

export default ProviderSignaturesForm;
