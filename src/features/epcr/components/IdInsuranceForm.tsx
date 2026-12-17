import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

import type {
  IdInsuranceDocumentKey,
  IdInsuranceDraft,
  IdInsuranceImage,
} from '../types/epcrTypes';

type IdInsuranceFormProps = {
  draft: IdInsuranceDraft;
  savedMessage: string | null;
  onChange: (draft: IdInsuranceDraft) => void;
  onBack: () => void;
  onSave: () => void;
  onSaveAndNext: () => void;
};

type DocumentDefinition = {
  key: IdInsuranceDocumentKey;
  title: string;
  shortLabel: string;
};

const identityDocuments: DocumentDefinition[] = [
  { key: 'idFront', title: 'ID - Front', shortLabel: 'ID' },
  { key: 'idBack', title: 'ID - Back', shortLabel: 'ID' },
  { key: 'passport', title: 'Passport', shortLabel: 'ID' },
];

const insuranceDocuments: DocumentDefinition[] = [
  {
    key: 'primaryInsuranceFront',
    title: 'Primary insurance - Front',
    shortLabel: 'P1',
  },
  {
    key: 'primaryInsuranceBack',
    title: 'Primary insurance - Back',
    shortLabel: 'P1',
  },
  {
    key: 'secondaryInsuranceFront',
    title: 'Secondary insurance - Front',
    shortLabel: 'P2',
  },
  {
    key: 'secondaryInsuranceBack',
    title: 'Secondary insurance - Back',
    shortLabel: 'P2',
  },
  {
    key: 'travelInsurance',
    title: 'Travel insurance',
    shortLabel: 'TR',
  },
];

const colors = {
  blue: '#073fd6',
  paleBlue: '#eff6ff',
  ink: '#0f172a',
  muted: '#64748b',
  line: '#dbe3ee',
  teal: '#0f766e',
};

function DocumentUploadCard({
  definition,
  image,
  isPicking,
  onAdd,
  onRemove,
  width,
}: {
  definition: DocumentDefinition;
  image?: IdInsuranceImage;
  isPicking: boolean;
  onAdd: () => void;
  onRemove: () => void;
  width: number | `${number}%`;
}) {
  return (
    <View
      style={{
        width,
        minHeight: 136,
        padding: 13,
        borderWidth: 1,
        borderColor: image ? '#b9d1ff' : colors.line,
        borderRadius: 16,
        backgroundColor: '#ffffff',
      }}
    >
      <View className="flex-row items-center justify-between">
        <Text
          maxFontSizeMultiplier={1.1}
          numberOfLines={2}
          style={{
            flex: 1,
            paddingRight: 8,
            color: colors.ink,
            fontSize: 13,
            lineHeight: 18,
            fontWeight: '700',
          }}
        >
          {definition.title}
        </Text>
        {image ? (
          <View
            style={{
              paddingHorizontal: 7,
              paddingVertical: 3,
              borderRadius: 20,
              backgroundColor: '#eaf8f3',
            }}
          >
            <Text
              style={{ color: colors.teal, fontSize: 10, fontWeight: '700' }}
            >
              Selected
            </Text>
          </View>
        ) : null}
      </View>

      <View className="mt-3 flex-row items-center">
        {image ? (
          <Image
            accessibilityLabel={`${definition.title} selected image`}
            resizeMode="cover"
            source={{ uri: image.uri }}
            style={{
              width: 68,
              height: 58,
              borderRadius: 10,
              backgroundColor: colors.paleBlue,
            }}
          />
        ) : (
          <View
            className="items-center justify-center"
            style={{
              width: 68,
              height: 58,
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: '#bfd0eb',
              borderRadius: 10,
              backgroundColor: '#f8fbff',
            }}
          >
            <Text
              style={{
                color: '#7c9dd7',
                fontSize: 10,
                lineHeight: 14,
                fontWeight: '800',
                letterSpacing: 0.3,
              }}
            >
              {definition.shortLabel}
            </Text>
          </View>
        )}

        <View className="ml-3 flex-1">
          <Text
            numberOfLines={2}
            style={{ color: colors.muted, fontSize: 11, lineHeight: 15 }}
          >
            {image ? image.fileName : 'Add a clear, readable photo'}
          </Text>
          <Pressable
            accessibilityLabel={`${image ? 'Replace' : 'Add'} ${
              definition.title
            } photo`}
            accessibilityRole="button"
            disabled={isPicking}
            onPress={onAdd}
            style={{
              minHeight: 34,
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 6,
              paddingHorizontal: 10,
              borderRadius: 9,
              backgroundColor: colors.paleBlue,
            }}
          >
            {isPicking ? (
              <ActivityIndicator size="small" color={colors.blue} />
            ) : (
              <Text
                style={{ color: colors.blue, fontSize: 11, fontWeight: '700' }}
              >
                {image ? 'Replace photo' : 'Add photo'}
              </Text>
            )}
          </Pressable>
        </View>
        {image ? (
          <Pressable
            accessibilityLabel={`Remove ${definition.title} photo`}
            accessibilityRole="button"
            hitSlop={8}
            onPress={onRemove}
            style={{
              width: 28,
              height: 32,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#64748b', fontSize: 18, lineHeight: 22 }}>
              ×
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function IdInsuranceForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: IdInsuranceFormProps) {
  const { width: windowWidth } = useWindowDimensions();
  const isTabletWidth = windowWidth >= 700;
  const cardWidth = isTabletWidth ? '48.5%' : '100%';
  const [activePicker, setActivePicker] =
    useState<IdInsuranceDocumentKey | null>(null);
  const [pickerError, setPickerError] = useState<string | null>(null);

  async function pickDocument(
    definition: DocumentDefinition,
    source: 'camera' | 'library',
  ) {
    setPickerError(null);
    setActivePicker(definition.key);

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
        setPickerError(
          result.errorMessage || 'The photo could not be opened. Try again.',
        );
        return;
      }

      const asset = result.assets?.[0];
      if (!asset?.uri) {
        setPickerError('No photo was selected. Choose an image and try again.');
        return;
      }

      const image: IdInsuranceImage = {
        uri: asset.uri,
        fileName:
          asset.fileName ||
          `selected-photo.${asset.type === 'image/png' ? 'png' : 'jpg'}`,
        mimeType: asset.type || 'image/jpeg',
        fileSize: asset.fileSize,
      };
      onChange({
        ...draft,
        documents: { ...draft.documents, [definition.key]: image },
      });
    } catch {
      setPickerError('The photo picker could not be opened. Please try again.');
    } finally {
      setActivePicker(null);
    }
  }

  function promptForDocument(definition: DocumentDefinition) {
    Alert.alert(
      `Add ${definition.title}`,
      'Take a new photo or choose an existing image.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Photo Library',
          onPress: () => void pickDocument(definition, 'library'),
        },
        {
          text: 'Take Photo',
          onPress: () => void pickDocument(definition, 'camera'),
        },
      ],
      { cancelable: true },
    );
  }

  function removeDocument(key: IdInsuranceDocumentKey) {
    const documents = { ...draft.documents };
    delete documents[key];
    onChange({ ...draft, documents });
  }

  function renderDocumentGroup(
    title: string,
    description: string,
    documents: DocumentDefinition[],
  ) {
    return (
      <View
        key={title}
        style={{
          marginBottom: 14,
          padding: 15,
          borderWidth: 1,
          borderColor: colors.line,
          borderRadius: 20,
          backgroundColor: '#ffffff',
        }}
      >
        <Text
          maxFontSizeMultiplier={1.1}
          style={{
            color: colors.ink,
            fontSize: 16,
            lineHeight: 21,
            fontWeight: '700',
          }}
        >
          {title}
        </Text>
        <Text
          maxFontSizeMultiplier={1.1}
          style={{
            color: colors.muted,
            fontSize: 12,
            lineHeight: 17,
            marginTop: 3,
            marginBottom: 12,
          }}
        >
          {description}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {documents.map(definition => (
            <DocumentUploadCard
              definition={definition}
              image={draft.documents[definition.key]}
              isPicking={activePicker === definition.key}
              key={definition.key}
              onAdd={() => promptForDocument(definition)}
              onRemove={() => removeDocument(definition.key)}
              width={cardWidth}
            />
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={{ width: '100%' }}>
      {pickerError ? (
        <View
          accessibilityRole="alert"
          style={{
            marginBottom: 12,
            padding: 12,
            borderRadius: 12,
            backgroundColor: '#fff1f0',
          }}
        >
          <Text style={{ color: '#b42318', fontSize: 12, lineHeight: 17 }}>
            {pickerError}
          </Text>
        </View>
      ) : null}

      {renderDocumentGroup(
        'Identity documents',
        'Add the front and back of the patient’s ID, or a passport image.',
        identityDocuments,
      )}
      {renderDocumentGroup(
        'Insurance cards',
        'Add both sides of each available policy card and travel coverage.',
        insuranceDocuments,
      )}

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
          maxFontSizeMultiplier={1.1}
          style={{
            color: colors.ink,
            fontSize: 15,
            lineHeight: 20,
            fontWeight: '700',
          }}
        >
          Is the patient the primary insurance subscriber?
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: 12,
            lineHeight: 17,
            marginTop: 4,
          }}
        >
          Select whether the patient is listed as the policy holder.
        </Text>
        <View className="mt-3 flex-row" style={{ gap: 10 }}>
          {(['Yes', 'No'] as const).map(option => {
            const isSelected = draft.primarySubscriber === option;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                key={option}
                onPress={() =>
                  onChange({ ...draft, primarySubscriber: option })
                }
                style={{
                  minHeight: 44,
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 12,
                  borderWidth: 1,
                  borderColor: isSelected ? colors.blue : colors.line,
                  borderRadius: 12,
                  backgroundColor: isSelected ? colors.paleBlue : '#ffffff',
                }}
              >
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 18,
                    height: 18,
                    borderWidth: 1.5,
                    borderColor: isSelected ? colors.blue : '#94a3b8',
                    backgroundColor: '#ffffff',
                  }}
                >
                  {isSelected ? (
                    <View
                      className="rounded-full"
                      style={{
                        width: 8,
                        height: 8,
                        backgroundColor: colors.blue,
                      }}
                    />
                  ) : null}
                </View>
                <Text
                  style={{
                    marginLeft: 9,
                    color: isSelected ? colors.blue : '#334155',
                    fontSize: 13,
                    lineHeight: 18,
                    fontWeight: '700',
                  }}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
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
          maxFontSizeMultiplier={1.1}
          style={{
            color: colors.ink,
            fontSize: 15,
            lineHeight: 20,
            fontWeight: '700',
          }}
        >
          Insurance information
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: 12,
            lineHeight: 17,
            marginTop: 4,
            marginBottom: 10,
          }}
        >
          If no insurance card is available, enter the insurance name here.
        </Text>
        <TextInput
          accessibilityLabel="Insurance name when no card is available"
          onChangeText={value =>
            onChange({ ...draft, insuranceNameNoCard: value })
          }
          placeholder="Enter insurance name"
          placeholderTextColor="#94a3b8"
          value={draft.insuranceNameNoCard}
          style={{
            minHeight: 48,
            paddingHorizontal: 13,
            borderWidth: 1,
            borderColor: colors.line,
            borderRadius: 12,
            backgroundColor: '#ffffff',
            color: colors.ink,
            fontSize: 14,
          }}
        />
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
          <Text style={{ color: colors.teal, fontSize: 12, lineHeight: 17 }}>
            {savedMessage}
          </Text>
        </View>
      ) : null}

      <View className="mb-2 flex-row" style={{ gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={{
            minHeight: 48,
            flex: 0.85,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: '#cbd5e1',
            borderRadius: 13,
            backgroundColor: '#ffffff',
          }}
        >
          <Text style={{ color: '#334155', fontSize: 12, fontWeight: '700' }}>
            Back
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onSave}
          style={{
            minHeight: 48,
            flex: 0.9,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: colors.blue,
            borderRadius: 13,
            backgroundColor: '#ffffff',
          }}
        >
          <Text style={{ color: colors.blue, fontSize: 12, fontWeight: '700' }}>
            Save
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onSaveAndNext}
          style={{
            minHeight: 48,
            flex: 1.45,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 13,
            backgroundColor: colors.blue,
          }}
        >
          <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>
            Save & Next
          </Text>
          <Text
            style={{
              marginLeft: 5,
              color: '#ffffff',
              fontSize: 14,
              lineHeight: 18,
              fontWeight: '700',
            }}
          >
            ›
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default IdInsuranceForm;
