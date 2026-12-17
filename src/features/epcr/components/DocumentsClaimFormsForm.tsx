import { Pressable, Text, TextInput, View } from 'react-native';

import type { DocumentsClaimFormsDraft } from '../types/epcrTypes';

type DocumentsClaimFormsFormProps = {
  draft: DocumentsClaimFormsDraft;
  savedMessage: string | null;
  onChange: (draft: DocumentsClaimFormsDraft) => void;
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

function DocumentsClaimFormsForm({
  draft,
  savedMessage,
  onChange,
  onBack,
  onSave,
  onSaveAndNext,
}: DocumentsClaimFormsFormProps) {
  return (
    <View style={{ width: '100%' }}>
      <View style={cardStyle}>
        <View style={pendingNoticeStyle}>
          <Text style={pendingTitleStyle}>Pending Update:</Text>
          <Text style={pendingBodyStyle}>
            This section has been added as requested. The final document list
            and required claim forms can be inserted here once the updated
            details are provided.
          </Text>
        </View>

        <View style={{ marginTop: 16 }}>
          <Text style={fieldLabelStyle}>Temporary Notes</Text>
          <TextInput
            accessibilityLabel="Temporary Notes"
            autoCapitalize="sentences"
            multiline
            onChangeText={temporaryNotes =>
              onChange({ ...draft, temporaryNotes })
            }
            placeholder="Add temporary notes"
            placeholderTextColor="#94a3b8"
            textAlignVertical="top"
            value={draft.temporaryNotes}
            style={notesInputStyle}
          />
        </View>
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
  borderRadius: 18,
  backgroundColor: '#ffffff',
} as const;

const pendingNoticeStyle = {
  padding: 14,
  borderWidth: 1,
  borderColor: '#f1dcaa',
  borderRadius: 14,
  backgroundColor: '#fff9e9',
};

const pendingTitleStyle = {
  color: '#967125',
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '700' as const,
};

const pendingBodyStyle = {
  marginTop: 4,
  color: '#765f2d',
  fontSize: 13,
  lineHeight: 19,
};

const fieldLabelStyle = {
  marginBottom: 6,
  color: colors.label,
  fontSize: 13,
  lineHeight: 18,
  fontWeight: '600' as const,
};

const notesInputStyle = {
  minHeight: 112,
  paddingHorizontal: 13,
  paddingVertical: 11,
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

export default DocumentsClaimFormsForm;
