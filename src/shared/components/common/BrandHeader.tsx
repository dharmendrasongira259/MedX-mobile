import { Text, View } from 'react-native';

type BrandHeaderProps = { inverse?: boolean };

function BrandHeader({ inverse = false }: BrandHeaderProps) {
  const titleClassName = inverse ? 'text-white' : 'text-slate-950';
  const subtitleClassName = inverse ? 'text-blue-100' : 'text-slate-500';

  return (
    <View
      className="flex-row items-center gap-3"
      style={{ alignSelf: 'flex-start' }}
    >
      <View className="h-12 w-12 items-center justify-center">
        <Text
          maxFontSizeMultiplier={1}
          style={{
            color: '#38bdf8',
            fontSize: 32,
            lineHeight: 36,
            fontWeight: '900',
            includeFontPadding: false,
            textAlign: 'center',
          }}
        >
          X
        </Text>
      </View>
      <View>
        <Text
          className={`text-base font-bold ${titleClassName}`}
          style={{ textAlign: 'left' }}
        >
          MedX Global
        </Text>
        <Text
          className={`mt-0.5 text-xs ${subtitleClassName}`}
          style={{ textAlign: 'left' }}
        >
          Connected care, everywhere
        </Text>
      </View>
    </View>
  );
}

export default BrandHeader;
