import { Text, View } from 'react-native';

type InlineNoticeProps = {
  message: string;
  tone?: 'error' | 'success' | 'info';
};

function InlineNotice({ message, tone = 'error' }: InlineNoticeProps) {
  if (!message) {
    return null;
  }

  const colorClassName =
    tone === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : tone === 'info'
      ? 'border-blue-200 bg-blue-50 text-blue-800'
      : 'border-red-200 bg-red-50 text-red-700';
  const [borderClass, backgroundClass, textClass] = colorClassName.split(' ');

  return (
    <View
      className={`rounded-xl border px-4 py-3 ${borderClass} ${backgroundClass}`}
    >
      <Text
        accessibilityRole={tone === 'error' ? 'alert' : undefined}
        className={`text-sm leading-5 ${textClass}`}
      >
        {message}
      </Text>
    </View>
  );
}

export default InlineNotice;
