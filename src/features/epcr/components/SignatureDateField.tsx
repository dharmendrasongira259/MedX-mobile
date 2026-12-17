import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import CalendarDatePicker from '../../../shared/components/ui/CalendarDatePicker';

type SignatureDateFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

function toPickerDate(value: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!match) return '';
  return `${match[2]}/${match[1]}/${match[3]}`;
}

function fromPickerDate(value: string) {
  const [month, day, year] = value.split('/');
  if (!month || !day || !year) return value;
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
}

function SignatureDateField({ value, onChange }: SignatureDateFieldProps) {
  const [calendarVisible, setCalendarVisible] = useState(false);

  return (
    <View>
      <Text style={fieldLabelStyle}>Date</Text>
      <View style={dateInputRowStyle}>
        <TextInput
          accessibilityLabel="Signature date, day month year"
          keyboardType="number-pad"
          maxLength={10}
          onChangeText={onChange}
          placeholder="dd/mm/yyyy"
          placeholderTextColor="#9aa5ad"
          value={value}
          style={dateTextInputStyle}
        />
        <Pressable
          accessibilityLabel="Choose signature date"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setCalendarVisible(true)}
          style={calendarButtonStyle}
        >
          <CalendarGlyph />
        </Pressable>
      </View>
      <CalendarDatePicker
        initialDate={toPickerDate(value)}
        onCancel={() => setCalendarVisible(false)}
        onSelect={date => {
          onChange(fromPickerDate(date));
          setCalendarVisible(false);
        }}
        visible={calendarVisible}
      />
    </View>
  );
}

function CalendarGlyph() {
  return (
    <View accessible={false} style={calendarGlyphStyle}>
      <View style={calendarGlyphTopStyle} />
      <View style={calendarGlyphGridStyle}>
        {Array.from({ length: 6 }, (_, index) => (
          <View key={index} style={calendarGlyphDotStyle} />
        ))}
      </View>
    </View>
  );
}

const fieldLabelStyle = {
  marginBottom: 7,
  color: '#3d5968',
  fontSize: 11,
  lineHeight: 16,
  fontWeight: '700' as const,
};

const dateInputRowStyle = {
  minHeight: 42,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  borderWidth: 1,
  borderColor: '#c8d6dc',
  borderRadius: 7,
  backgroundColor: '#ffffff',
};

const dateTextInputStyle = {
  minHeight: 40,
  flex: 1,
  paddingHorizontal: 11,
  color: '#26343d',
  fontSize: 13,
  lineHeight: 18,
};

const calendarButtonStyle = {
  width: 40,
  height: 40,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

const calendarGlyphStyle = {
  width: 16,
  height: 15,
  overflow: 'hidden' as const,
  borderWidth: 1.5,
  borderColor: '#334155',
  borderRadius: 3,
};

const calendarGlyphTopStyle = {
  height: 4,
  backgroundColor: '#334155',
};

const calendarGlyphGridStyle = {
  flex: 1,
  flexDirection: 'row' as const,
  flexWrap: 'wrap' as const,
  alignContent: 'center' as const,
  justifyContent: 'space-evenly' as const,
  paddingHorizontal: 2,
  paddingVertical: 1,
};

const calendarGlyphDotStyle = {
  width: 2,
  height: 2,
  marginVertical: 1,
  borderRadius: 1,
  backgroundColor: '#334155',
};

export default SignatureDateField;
