import { ActivityIndicator, Pressable, Text } from 'react-native';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
};

function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: PrimaryButtonProps) {
  const isUnavailable = disabled || loading;
  const buttonClassName =
    variant === 'primary'
      ? `bg-[#073fd6] ${isUnavailable ? 'opacity-60' : 'active:bg-[#0535b9]'}`
      : `border border-slate-200 bg-white ${
          isUnavailable ? 'opacity-60' : 'active:bg-slate-50'
        }`;
  const labelClassName =
    variant === 'primary' ? 'text-white' : 'text-slate-800';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isUnavailable, busy: loading }}
      className={`min-h-14 flex-row items-center justify-center rounded-xl px-5 ${buttonClassName}`}
      disabled={isUnavailable}
      onPress={onPress}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? '#ffffff' : '#073fd6'}
        />
      ) : (
        <Text className={`text-[15px] font-semibold ${labelClassName}`}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export default PrimaryButton;
