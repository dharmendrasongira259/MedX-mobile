import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

import CalendarDatePicker from '../../../shared/components/ui/CalendarDatePicker';
import SignatureCaptureModal from './SignatureCaptureModal';
import type {
  HqPartialPaymentDraft,
  HqPaymentEntry,
  HqPaymentSignature,
} from '../types/epcrTypes';
import { createEPCRPaymentDraftId } from '../types/epcrTypes';

type HqPartialPaymentFormProps = {
  draft: HqPartialPaymentDraft;
  savedDraft: HqPartialPaymentDraft | null;
  savedMessage: string | null;
  onChange: (draft: HqPartialPaymentDraft) => void;
  onBack: () => void;
  onSave: () => void;
  onSaveAndNext: () => void;
  onSendSummaryEmail: (email: string) => Promise<string>;
};

type SignatureKind = 'patientSignature' | 'providerSignature';

type SignatureTarget = {
  paymentId: string;
  kind: SignatureKind;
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
  red: '#b42318',
} as const;

const billingInstructions =
  'The ambulance/EMS service would like to inform you that its medical claims management company, MEDX Global, will submit your claim to the appropriate insurance payor within a few weeks of your treatment. Please note that any partial payments made at the time of service do not constitute full payment of the claim. However, if your claim is paid in full by your insurance company, a total reimbursement of this partial payment will be made directly to you. Be aware that any co-insurance and/or deductible amounts you may have as part of your health benefit plan must be met prior to any insurance reimbursement. Your insurance is expected to pay the claim promptly after submission. Upon payment, you should receive an explanation of benefits (EOB) from your insurance company stating how much the insurance company paid and whether you have any out-of-pocket responsibility.';

const insuranceResponsibility =
  'Fulfilling this responsibility may require you to consistently contact your insurance company for updates and feedback. Although we will do our best to assist you in submitting the claim promptly, you are ultimately responsible for paying the bill for medical services provided to you as well as any co-insurance and/or deductibles you may have.';

const patientCopyNote =
  'Note: In order to avoid processing delays, do not attempt to submit this document for reimbursement BEFORE the ambulance/EMS claim has been processed in its entirety by the insurance company, as you may become liable for payment of services if the insurance partially pays and/or denies the claim in error.';

function createEmptyPayment(id: string): HqPaymentEntry {
  return {
    id,
    paymentDate: '',
    amount: '',
    patientSignature: [],
    patientSignatureImageData: '',
    patientSignatureName: '',
    patientSignatureAcknowledged: false,
    providerSignature: [],
    providerSignatureImageData: '',
    providerSignatureName: '',
    providerSignatureAcknowledged: false,
    creditCardInPatientName: '',
    paymentTakenOn: '',
    paymentDocument: null,
  };
}

function formatCurrency(value: string | number) {
  const amount =
    typeof value === 'number'
      ? value
      : Number.parseFloat(value.replace(/[^0-9.-]/g, '')) || 0;
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function calculateTotal(payments: HqPaymentEntry[]) {
  return payments.reduce((sum, payment) => {
    const amount = Number.parseFloat(payment.amount.replace(/[^0-9.-]/g, ''));
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);
}

function countSignaturePoints(strokes: HqPaymentSignature) {
  return strokes.reduce((count, stroke) => count + stroke.length, 0);
}

function FieldLabel({
  children,
  required = false,
}: {
  children: string;
  required?: boolean;
}) {
  return (
    <Text style={fieldLabelStyle}>
      {children}
      {required ? <Text style={{ color: colors.red }}> *</Text> : null}
    </Text>
  );
}

function PaymentDateField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <View>
      <FieldLabel required>Payment Date</FieldLabel>
      <Pressable
        accessibilityLabel={`Payment Date, ${value || 'choose date'}`}
        accessibilityRole="button"
        onPress={() => setVisible(true)}
        style={dateButtonStyle}
      >
        <Text
          style={{
            flex: 1,
            color: value ? colors.ink : '#94a3b8',
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {value || 'mm/dd/yyyy'}
        </Text>
        <View accessible={false} style={calendarIconStyle}>
          <View style={{ height: 5, backgroundColor: colors.blue }} />
          <View style={calendarDotsStyle}>
            <View style={calendarDotStyle} />
            <View style={calendarDotStyle} />
            <View style={calendarDotStyle} />
          </View>
        </View>
      </Pressable>
      <CalendarDatePicker
        initialDate={value}
        onCancel={() => setVisible(false)}
        onSelect={date => {
          onChange(date);
          setVisible(false);
        }}
        visible={visible}
      />
    </View>
  );
}

function PaymentRadioGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={{ marginTop: 15 }}>
      <FieldLabel>{label}</FieldLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map(option => {
          const selected = value === option;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              key={option}
              onPress={() => onChange(option)}
              style={[
                radioOptionStyle,
                selected ? selectedRadioOptionStyle : undefined,
              ]}
            >
              <View
                style={[
                  radioCircleStyle,
                  selected ? selectedRadioCircleStyle : undefined,
                ]}
              >
                {selected ? <View style={radioDotStyle} /> : null}
              </View>
              <Text
                style={{
                  color: selected ? colors.blue : colors.label,
                  fontSize: 13,
                  lineHeight: 18,
                  fontWeight: selected ? '600' : '500',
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

function SignatureField({
  label,
  signed,
  onPress,
}: {
  label: 'Patient' | 'Provider';
  signed: boolean;
  onPress: () => void;
}) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <FieldLabel required>{`${label} Signature`}</FieldLabel>
      <Pressable
        accessibilityLabel={`${
          signed ? 'Edit' : 'Capture'
        } ${label.toLowerCase()} signature`}
        accessibilityRole="button"
        onPress={onPress}
        style={signatureButtonStyle}
      >
        <Text
          style={{
            color: signed ? colors.green : colors.blue,
            fontSize: 12,
            lineHeight: 16,
            fontWeight: '700',
          }}
        >
          {signed ? 'Signed · Edit' : 'Click to sign'}
        </Text>
      </Pressable>
    </View>
  );
}

function HqPartialPaymentForm({
  draft,
  savedDraft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
  onSendSummaryEmail,
}: HqPartialPaymentFormProps) {
  const [signatureTarget, setSignatureTarget] =
    useState<SignatureTarget | null>(null);
  const [activePicker, setActivePicker] = useState<string | null>(null);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [emailMessage, setEmailMessage] = useState<string | null>(null);
  const [emailSending, setEmailSending] = useState(false);

  function updatePayment(id: string, changes: Partial<HqPaymentEntry>) {
    onChange({
      ...draft,
      payments: draft.payments.map(payment =>
        payment.id === id ? { ...payment, ...changes } : payment,
      ),
    });
  }

  function getPayment(id: string) {
    return draft.payments.find(payment => payment.id === id);
  }

  function addPayment() {
    onChange({
      ...draft,
      payments: [
        ...draft.payments,
        createEmptyPayment(createEPCRPaymentDraftId()),
      ],
    });
  }

  function removePayment(id: string) {
    onChange({
      ...draft,
      payments: draft.payments.filter(payment => payment.id !== id),
    });
  }

  async function pickPaymentDocument(
    paymentId: string,
    source: 'camera' | 'library',
  ) {
    setDocumentError(null);
    setActivePicker(paymentId);
    try {
      const options = {
        mediaType: 'photo' as const,
        maxWidth: 2000,
        maxHeight: 2000,
        quality: 0.9 as const,
        selectionLimit: 1,
        presentationStyle: 'pageSheet' as const,
      };
      const result =
        source === 'camera'
          ? await launchCamera(options)
          : await launchImageLibrary(options);
      if (result.didCancel) return;
      if (result.errorCode) {
        setDocumentError(
          result.errorMessage || 'The payment document could not be opened.',
        );
        return;
      }
      const asset = result.assets?.[0];
      if (!asset?.uri) {
        setDocumentError('No image was selected. Please try again.');
        return;
      }
      updatePayment(paymentId, {
        paymentDocument: {
          uri: asset.uri,
          fileName:
            asset.fileName ||
            `payment-document.${asset.type === 'image/png' ? 'png' : 'jpg'}`,
          mimeType: asset.type || 'image/jpeg',
          fileSize: asset.fileSize,
        },
      });
    } catch {
      setDocumentError(
        'The photo picker could not be opened. Please try again.',
      );
    } finally {
      setActivePicker(null);
    }
  }

  function promptPaymentDocument(paymentId: string) {
    Alert.alert('Payment document', 'Take a new photo or choose an image.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Photo Library',
        onPress: () => void pickPaymentDocument(paymentId, 'library'),
      },
      {
        text: 'Take Photo',
        onPress: () => void pickPaymentDocument(paymentId, 'camera'),
      },
    ]);
  }

  function saveSignature(result: {
    drawing: HqPaymentSignature;
    imageData: string;
    signatureName: string;
    acknowledged: boolean;
  }) {
    if (!signatureTarget) return;
    if (signatureTarget.kind === 'patientSignature') {
      updatePayment(signatureTarget.paymentId, {
        patientSignature: result.drawing,
        patientSignatureImageData: result.imageData,
        patientSignatureName: result.signatureName,
        patientSignatureAcknowledged: result.acknowledged,
      });
    } else {
      updatePayment(signatureTarget.paymentId, {
        providerSignature: result.drawing,
        providerSignatureImageData: result.imageData,
        providerSignatureName: result.signatureName,
        providerSignatureAcknowledged: result.acknowledged,
      });
    }
    setSignatureTarget(null);
  }

  function paymentSummary(source: HqPartialPaymentDraft) {
    const lines = source.payments.map((payment, index) => {
      return [
        `Payment ${String(index + 1).padStart(2, '0')}`,
        `Payment Date: ${payment.paymentDate || 'Not entered'}`,
        `Partial Payment Towards Invoice: $${formatCurrency(
          payment.amount,
        )} USD`,
        `Is the credit card in the patient's name?: ${
          payment.creditCardInPatientName || 'Not selected'
        }`,
        `Payment Taken On: ${payment.paymentTakenOn || 'Not selected'}`,
        `Patient Signature: ${
          countSignaturePoints(payment.patientSignature) > 2
            ? 'Captured'
            : 'Not captured'
        }`,
        `Provider Signature: ${
          countSignaturePoints(payment.providerSignature) > 2
            ? 'Captured'
            : 'Not captured'
        }`,
        `Payment document: ${payment.paymentDocument?.fileName || 'None'}`,
      ].join('\n');
    });
    return [
      'HQ Partial Payment Details',
      '',
      ...lines,
      `Total paid towards invoice: $${formatCurrency(
        calculateTotal(source.payments),
      )} USD`,
      '',
      'THIS AMOUNT DOES NOT CONSTITUTE FULL PAYMENT OF THE CLAIM',
    ].join('\n');
  }

  async function printPaymentDetails() {
    try {
      await Share.share({
        title: 'HQ Partial Payment Details',
        message: paymentSummary(draft),
      });
    } catch {
      Alert.alert('Print', 'Could not open the device print or share options.');
    }
  }

  async function sendPaymentDetails() {
    const email = draft.emailAddress.trim();
    if (!email) {
      setEmailMessage('Enter an email address to continue.');
      return;
    }
    if (!savedDraft) {
      setEmailMessage('Save payment details before emailing them.');
      return;
    }
    setEmailSending(true);
    try {
      const message = await onSendSummaryEmail(email);
      setEmailMessage(message);
    } catch (error) {
      setEmailMessage(
        error instanceof Error
          ? error.message
          : 'The email result could not be confirmed. Check the ePCR before retrying.',
      );
    } finally {
      setEmailSending(false);
    }
  }

  const totalPaid = calculateTotal(draft.payments);

  const activePayment = signatureTarget
    ? getPayment(signatureTarget.paymentId)
    : undefined;
  const activeSignature =
    activePayment && signatureTarget ? activePayment[signatureTarget.kind] : [];

  return (
    <View style={{ width: '100%' }}>
      <View style={cardStyle}>
        <Text style={serviceHeaderStyle}>AMBULANCE / EMS SERVICE</Text>
        <Text style={documentTitleStyle}>
          BILLING INSTRUCTIONS AND ACKNOWLEDGEMENT OF PARTIAL PAYMENT
        </Text>
        <Text style={[bodyTextStyle, { marginTop: 13 }]}>
          {billingInstructions}
        </Text>
        <Text style={[bodyTextStyle, { marginTop: 13, fontWeight: '700' }]}>
          You are responsible for ensuring that your insurance company responds
          in a timely manner.
        </Text>
        <Text style={[bodyTextStyle, { marginTop: 5 }]}>
          {insuranceResponsibility}
        </Text>
      </View>

      <View style={paymentActionsStyle}>
        <Pressable
          accessibilityHint="Adds another payment record"
          accessibilityRole="button"
          onPress={addPayment}
          style={primaryButtonStyle(true)}
        >
          <Text style={primaryButtonTextStyle}>＋ Add Payment</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => void printPaymentDetails()}
          style={secondaryButtonStyle}
        >
          <Text style={secondaryButtonTextStyle}>Print</Text>
        </Pressable>
      </View>

      {draft.payments.map((payment, index) => (
        <View key={payment.id} style={paymentCardStyle}>
          <View style={paymentHeaderStyle}>
            <Text style={sectionHeadingStyle}>
              Payment {String(index + 1).padStart(2, '0')}
            </Text>
            <Pressable
              accessibilityLabel={`Remove payment ${index + 1}`}
              accessibilityRole="button"
              hitSlop={7}
              onPress={() => removePayment(payment.id)}
              style={removePaymentButtonStyle}
            >
              <Text
                style={{ color: colors.red, fontSize: 12, fontWeight: '600' }}
              >
                Remove payment
              </Text>
            </Pressable>
          </View>

          <View style={{ marginTop: 14 }}>
            <PaymentDateField
              onChange={value =>
                updatePayment(payment.id, { paymentDate: value })
              }
              value={payment.paymentDate}
            />
          </View>

          <View style={{ marginTop: 14 }}>
            <FieldLabel required>Partial Payment Towards Invoice</FieldLabel>
            <View style={amountInputContainerStyle}>
              <Text style={currencySymbolStyle}>$</Text>
              <TextInput
                accessibilityLabel="Partial Payment Towards Invoice"
                keyboardType="decimal-pad"
                onChangeText={value =>
                  updatePayment(payment.id, { amount: value })
                }
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
                returnKeyType="done"
                value={payment.amount}
                style={amountInputStyle}
              />
              <Text style={currencyCodeStyle}>USD</Text>
            </View>
          </View>

          <View style={signatureRowStyle}>
            <SignatureField
              label="Patient"
              onPress={() =>
                setSignatureTarget({
                  paymentId: payment.id,
                  kind: 'patientSignature',
                })
              }
              signed={countSignaturePoints(payment.patientSignature) > 2}
            />
            <SignatureField
              label="Provider"
              onPress={() =>
                setSignatureTarget({
                  paymentId: payment.id,
                  kind: 'providerSignature',
                })
              }
              signed={countSignaturePoints(payment.providerSignature) > 2}
            />
          </View>

          <PaymentRadioGroup
            label="Is the credit card in the patient's name?"
            onChange={value =>
              updatePayment(payment.id, {
                creditCardInPatientName: value as 'Yes' | 'No',
              })
            }
            options={['Yes', 'No']}
            value={payment.creditCardInPatientName}
          />

          <PaymentRadioGroup
            label="Payment Taken On"
            onChange={value =>
              updatePayment(payment.id, {
                paymentTakenOn: value as 'Provider Portal' | 'HQ Portal',
              })
            }
            options={['Provider Portal', 'HQ Portal']}
            value={payment.paymentTakenOn}
          />

          <View style={{ marginTop: 15 }}>
            <FieldLabel>Payment document</FieldLabel>
            <View style={documentRowStyle}>
              {payment.paymentDocument ? (
                <Image
                  accessibilityLabel="Payment document preview"
                  resizeMode="cover"
                  source={{ uri: payment.paymentDocument.uri }}
                  style={documentPreviewStyle}
                />
              ) : (
                <View style={documentPlaceholderStyle}>
                  <Text
                    style={{
                      color: colors.blue,
                      fontSize: 12,
                      fontWeight: '700',
                    }}
                  >
                    DOC
                  </Text>
                </View>
              )}
              <View style={{ flex: 1, minWidth: 0, marginLeft: 11 }}>
                <Text numberOfLines={2} style={helperTextStyle}>
                  {payment.paymentDocument?.fileName ??
                    'Add a photo or image of the payment document.'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={activePicker === payment.id}
                  onPress={() => promptPaymentDocument(payment.id)}
                  style={uploadButtonStyle}
                >
                  {activePicker === payment.id ? (
                    <ActivityIndicator size="small" color={colors.blue} />
                  ) : (
                    <Text style={secondaryButtonTextStyle}>
                      {payment.paymentDocument ? 'Replace' : 'Upload'}
                    </Text>
                  )}
                </Pressable>
              </View>
              {payment.paymentDocument ? (
                <Pressable
                  accessibilityLabel="Remove payment document"
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() =>
                    updatePayment(payment.id, { paymentDocument: null })
                  }
                  style={removeDocumentButtonStyle}
                >
                  <Text style={{ color: colors.muted, fontSize: 18 }}>×</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      ))}

      {documentError ? (
        <Text accessibilityRole="alert" style={errorTextStyle}>
          {documentError}
        </Text>
      ) : null}

      <View style={totalCardStyle}>
        <Text style={sectionHeadingStyle}>Total Paid Towards Invoice</Text>
        <View style={amountInputContainerStyle}>
          <Text style={currencySymbolStyle}>$</Text>
          <TextInput
            accessibilityLabel="Total paid towards invoice"
            editable={false}
            value={formatCurrency(totalPaid)}
            style={[amountInputStyle, { color: colors.label }]}
          />
          <Text style={currencyCodeStyle}>USD</Text>
        </View>
      </View>

      <View style={warningCardStyle}>
        <Text style={warningHeadingStyle}>
          THIS AMOUNT DOES NOT CONSTITUTE FULL PAYMENT OF THE CLAIM
        </Text>
        <Text style={bodyTextStyle}>
          It is the ambulance/EMS service's intention to make its best efforts
          to collect from your insurance carrier, and it works diligently with
          Med-x Global to ensure that you receive the maximum allowable health
          benefits, as described in your policy.
        </Text>
      </View>

      <View style={contactCardStyle}>
        <Text style={contactHeadingStyle}>
          FOR BILLING INQUIRIES PLEASE CONTACT
        </Text>
        <Text style={contactBodyStyle}>MED-X GLOBAL</Text>
        <Text style={contactBodyStyle}>P.O. BOX 220</Text>
        <Text style={contactBodyStyle}>MORGANVILLE NJ 07751</Text>
        <Text style={contactBodyStyle}>PHONE: 732-640-2227</Text>
      </View>

      <View style={patientCopyCardStyle}>
        <Text style={sectionHeadingStyle}>PATIENT COPY</Text>
        <Text style={[bodyTextStyle, { marginTop: 7 }]}>{patientCopyNote}</Text>
      </View>

      <View style={infoCardStyle}>
        <Text style={helperTextStyle}>
          Uploaded payment documents are saved with their payment row and can be
          attached when you email HQ Payment Details.
        </Text>
      </View>

      <View style={cardStyle}>
        <Text style={sectionHeadingStyle}>
          Email HQ Payment Details to Patient
        </Text>
        <Text style={[helperTextStyle, { marginTop: 5 }]}>
          Only the last saved payment details will be emailed. Unsaved changes
          will not be included.
        </Text>
        <View style={{ marginTop: 13 }}>
          <FieldLabel>Email Address</FieldLabel>
          <TextInput
            accessibilityLabel="Email Address"
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={value => {
              onChange({ ...draft, emailAddress: value });
              setEmailMessage(null);
            }}
            placeholder="patient@example.com"
            placeholderTextColor="#94a3b8"
            value={draft.emailAddress}
            style={inputStyle}
          />
        </View>
        {emailMessage ? (
          <Text accessibilityRole="alert" style={emailMessageStyle}>
            {emailMessage}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: emailSending }}
          disabled={emailSending}
          onPress={() => void sendPaymentDetails()}
          style={[primaryButtonStyle(!emailSending), { marginTop: 12 }]}
        >
          {emailSending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={primaryButtonTextStyle}>Send</Text>
          )}
        </Pressable>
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

      <SignatureCaptureModal
        initialAcknowledged={
          signatureTarget?.kind === 'patientSignature'
            ? activePayment?.patientSignatureAcknowledged ?? false
            : activePayment?.providerSignatureAcknowledged ?? false
        }
        initialDrawing={activeSignature ?? []}
        initialSignatureName={
          signatureTarget?.kind === 'patientSignature'
            ? activePayment?.patientSignatureName ?? ''
            : activePayment?.providerSignatureName ?? ''
        }
        key={
          signatureTarget
            ? `${signatureTarget.paymentId}-${signatureTarget.kind}`
            : 'no-signature'
        }
        onCancel={() => setSignatureTarget(null)}
        onSave={saveSignature}
        title={
          signatureTarget?.kind === 'patientSignature'
            ? 'Patient Signature'
            : 'Provider Signature'
        }
        visible={Boolean(signatureTarget)}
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
  borderRadius: 18,
  backgroundColor: '#ffffff',
} as const;

const serviceHeaderStyle = {
  color: colors.blue,
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '800' as const,
  letterSpacing: 0.8,
  textAlign: 'center' as const,
};

const documentTitleStyle = {
  marginTop: 8,
  color: colors.ink,
  fontSize: 14,
  lineHeight: 19,
  fontWeight: '800' as const,
  textAlign: 'center' as const,
};

const bodyTextStyle = {
  color: colors.label,
  fontSize: 12,
  lineHeight: 18,
} as const;

const helperTextStyle = {
  color: colors.muted,
  fontSize: 11,
  lineHeight: 16,
} as const;

const sectionHeadingStyle = {
  color: colors.ink,
  fontSize: 15,
  lineHeight: 20,
  fontWeight: '700' as const,
};

const fieldLabelStyle = {
  marginBottom: 6,
  color: colors.label,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '600' as const,
};

const paymentActionsStyle = {
  flexDirection: 'row' as const,
  gap: 9,
  marginBottom: 12,
};

const primaryButtonStyle = (enabled: boolean) => ({
  minHeight: 44,
  flex: 1,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 12,
  borderRadius: 12,
  backgroundColor: enabled ? colors.blue : '#94a3b8',
});

const primaryButtonTextStyle = {
  color: '#ffffff',
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '700' as const,
};

const secondaryButtonStyle = {
  minHeight: 44,
  minWidth: 92,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 14,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
};

const secondaryButtonTextStyle = {
  color: colors.blue,
  fontSize: 12,
  lineHeight: 16,
  fontWeight: '700' as const,
};

const paymentCardStyle = {
  marginBottom: 12,
  padding: 15,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 17,
  backgroundColor: '#ffffff',
};

const paymentHeaderStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
};

const removePaymentButtonStyle = {
  minHeight: 32,
  justifyContent: 'center' as const,
  paddingHorizontal: 6,
};

const dateButtonStyle = {
  minHeight: 48,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-between' as const,
  paddingHorizontal: 13,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
};

const calendarIconStyle = {
  width: 18,
  height: 18,
  overflow: 'hidden' as const,
  borderWidth: 1.5,
  borderColor: colors.blue,
  borderRadius: 4,
  backgroundColor: '#ffffff',
};

const calendarDotsStyle = {
  flex: 1,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  justifyContent: 'space-evenly' as const,
};

const calendarDotStyle = {
  width: 2,
  height: 2,
  borderRadius: 1,
  backgroundColor: colors.blue,
};

const amountInputContainerStyle = {
  minHeight: 48,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  paddingLeft: 13,
  paddingRight: 10,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#ffffff',
};

const currencySymbolStyle = {
  color: colors.muted,
  fontSize: 14,
  lineHeight: 20,
  marginRight: 6,
};

const amountInputStyle = {
  flex: 1,
  minWidth: 0,
  minHeight: 46,
  paddingVertical: 8,
  color: colors.ink,
  fontSize: 14,
  lineHeight: 20,
};

const currencyCodeStyle = {
  marginLeft: 8,
  color: colors.muted,
  fontSize: 11,
  lineHeight: 16,
  fontWeight: '600' as const,
};

const signatureRowStyle = {
  flexDirection: 'row' as const,
  gap: 10,
  marginTop: 15,
};

const signatureButtonStyle = {
  minHeight: 45,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  paddingHorizontal: 7,
  borderWidth: 1,
  borderColor: '#c8d8ff',
  borderRadius: 11,
  backgroundColor: colors.paleBlue,
};

const radioOptionStyle = {
  minHeight: 42,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  paddingHorizontal: 11,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 11,
  backgroundColor: '#ffffff',
};

const selectedRadioOptionStyle = {
  borderColor: '#9bb5ff',
  backgroundColor: colors.paleBlue,
};

const radioCircleStyle = {
  width: 17,
  height: 17,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  marginRight: 8,
  borderWidth: 1.5,
  borderColor: '#94a3b8',
  borderRadius: 9,
};

const selectedRadioCircleStyle = {
  borderColor: colors.blue,
};

const radioDotStyle = {
  width: 7,
  height: 7,
  borderRadius: 4,
  backgroundColor: colors.blue,
};

const documentRowStyle = {
  minHeight: 74,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  padding: 10,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 12,
  backgroundColor: '#f8fbff',
};

const documentPreviewStyle = {
  width: 62,
  height: 54,
  borderRadius: 9,
  backgroundColor: colors.paleBlue,
};

const documentPlaceholderStyle = {
  width: 62,
  height: 54,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  borderWidth: 1,
  borderStyle: 'dashed' as const,
  borderColor: '#bfd0eb',
  borderRadius: 9,
  backgroundColor: '#ffffff',
};

const uploadButtonStyle = {
  minHeight: 32,
  alignSelf: 'flex-start' as const,
  justifyContent: 'center' as const,
  marginTop: 5,
  paddingHorizontal: 10,
  borderRadius: 8,
  backgroundColor: colors.paleBlue,
};

const removeDocumentButtonStyle = {
  width: 28,
  height: 34,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  marginLeft: 4,
};

const totalCardStyle = {
  marginBottom: 12,
  padding: 15,
  borderWidth: 1,
  borderColor: '#c8d8ff',
  borderRadius: 15,
  backgroundColor: colors.paleBlue,
};

const warningCardStyle = {
  gap: 7,
  marginBottom: 12,
  padding: 15,
  borderWidth: 1,
  borderColor: '#fecaca',
  borderRadius: 15,
  backgroundColor: '#fff7f7',
};

const warningHeadingStyle = {
  color: '#991b1b',
  fontSize: 12,
  lineHeight: 17,
  fontWeight: '800' as const,
};

const contactCardStyle = {
  marginBottom: 12,
  padding: 15,
  borderWidth: 1,
  borderColor: colors.line,
  borderRadius: 15,
  backgroundColor: '#ffffff',
};

const contactHeadingStyle = {
  marginBottom: 8,
  color: colors.muted,
  fontSize: 10,
  lineHeight: 14,
  fontWeight: '800' as const,
  letterSpacing: 0.6,
};

const contactBodyStyle = {
  color: colors.label,
  fontSize: 12,
  lineHeight: 18,
  fontWeight: '600' as const,
};

const patientCopyCardStyle = {
  marginBottom: 12,
  padding: 15,
  borderRadius: 15,
  backgroundColor: '#f1f5f9',
};

const infoCardStyle = {
  marginBottom: 12,
  padding: 13,
  borderRadius: 13,
  backgroundColor: colors.paleBlue,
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

const errorTextStyle = {
  marginBottom: 10,
  color: colors.red,
  fontSize: 12,
  lineHeight: 17,
};

const emailMessageStyle = {
  marginTop: 8,
  color: colors.muted,
  fontSize: 12,
  lineHeight: 17,
};

export default HqPartialPaymentForm;
