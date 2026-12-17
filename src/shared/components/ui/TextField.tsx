import { useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';

import FieldIcon from './FieldIcon';

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon?: 'user' | 'lock';
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  textContentType?: 'username' | 'password' | 'oneTimeCode' | 'none';
  maxLength?: number;
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
};

function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  textContentType = 'none',
  maxLength,
  returnKeyType = 'done',
  onSubmitEditing,
}: TextFieldProps) {
  const [isSecureVisible, setIsSecureVisible] = useState(false);
  const isPasswordField = secureTextEntry;

  return (
    <View className="gap-2">
      <Text className="text-[13px] font-semibold text-slate-700">{label}</Text>
      <View className="min-h-14 flex-row items-center rounded-xl border border-slate-300 bg-white px-4 focus:border-[#073fd6]">
        {icon ? <FieldIcon name={icon} /> : null}
        <TextInput
          accessibilityLabel={label}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          className="min-h-14 flex-1 px-3 text-[15px] text-slate-950"
          keyboardType={keyboardType}
          maxLength={maxLength}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          placeholder={placeholder}
          placeholderTextColor="#8793a4"
          returnKeyType={returnKeyType}
          secureTextEntry={isPasswordField && !isSecureVisible}
          textContentType={textContentType}
          value={value}
        />
        {isPasswordField ? (
          <Pressable
            accessibilityLabel={
              isSecureVisible ? 'Hide password' : 'Show password'
            }
            accessibilityRole="button"
            className="px-1 py-2"
            onPress={() => setIsSecureVisible(visible => !visible)}
          >
            <Text className="text-xs font-semibold text-[#073fd6]">
              {isSecureVisible ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export default TextField;
