import { Pressable, Text } from 'react-native';

type TextLinkProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

function TextLink({ label, onPress, disabled = false }: TextLinkProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className="self-center px-2 py-2"
      disabled={disabled}
      onPress={onPress}
    >
      <Text
        className={`text-sm font-semibold ${
          disabled ? 'text-slate-400' : 'text-[#073fd6]'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default TextLink;
