import { View } from 'react-native';

type FieldIconProps = { name: 'user' | 'lock' };

function FieldIcon({ name }: FieldIconProps) {
  if (name === 'user') {
    return (
      <View className="h-5 w-5 items-center justify-center">
        <View className="h-2 w-2 rounded-full bg-slate-500" />
        <View className="mt-0.5 h-2.5 w-4 rounded-t-full bg-slate-500" />
      </View>
    );
  }

  return (
    <View className="h-5 w-5 items-center justify-center">
      <View className="h-2.5 w-3 rounded-t-full border-2 border-b-0 border-slate-500" />
      <View className="h-2.5 w-4 rounded-sm bg-slate-500" />
    </View>
  );
}

export default FieldIcon;
