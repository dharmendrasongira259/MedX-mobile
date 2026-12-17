import { Pressable, Text, View } from 'react-native';

type DashboardModuleCardProps = {
  category: string;
  description: string;
  icon: 'report' | 'check' | 'drafts';
  onPress?: () => void;
  title: string;
  openLabel?: string;
  tone: 'blue' | 'teal' | 'amber';
};

function DashboardModuleCard({
  category,
  description,
  icon,
  onPress,
  title,
  openLabel = 'Open ePCR',
  tone,
}: DashboardModuleCardProps) {
  const palette =
    tone === 'blue'
      ? { accent: '#073fd6', soft: '#eff6ff' }
      : tone === 'teal'
      ? { accent: '#0f766e', soft: '#f0fdfa' }
      : { accent: '#b45309', soft: '#fff7ed' };

  const content = (
    <>
      <View className="flex-row items-start justify-between">
        <View
          className="items-center justify-center"
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: palette.soft,
          }}
        >
          {icon === 'report' ? (
            <View
              style={{
                width: 23,
                height: 29,
                padding: 4,
                justifyContent: 'space-evenly',
                borderRadius: 5,
                borderWidth: 1.5,
                borderColor: palette.accent,
                backgroundColor: '#ffffff',
              }}
            >
              <View
                style={{
                  height: 2,
                  width: 12,
                  borderRadius: 2,
                  backgroundColor: palette.accent,
                }}
              />
              <View
                style={{
                  height: 2,
                  width: 12,
                  borderRadius: 2,
                  backgroundColor: palette.accent,
                  opacity: 0.45,
                }}
              />
              <View
                style={{
                  height: 2,
                  width: 9,
                  borderRadius: 2,
                  backgroundColor: palette.accent,
                  opacity: 0.45,
                }}
              />
            </View>
          ) : icon === 'check' ? (
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: 30,
                height: 30,
                backgroundColor: palette.accent,
              }}
            >
              <Text
                maxFontSizeMultiplier={1.15}
                style={{ color: '#ffffff', fontSize: 19, fontWeight: '700' }}
              >
                ✓
              </Text>
            </View>
          ) : (
            <View
              style={{
                width: 27,
                height: 31,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1.5,
                borderColor: palette.accent,
                borderRadius: 6,
                backgroundColor: '#ffffff',
              }}
            >
              <View style={{ gap: 4 }}>
                {[14, 17, 11].map((lineWidth, index) => (
                  <View
                    key={index}
                    style={{
                      width: lineWidth,
                      height: 2,
                      borderRadius: 2,
                      backgroundColor: palette.accent,
                      opacity: index === 0 ? 1 : 0.55,
                    }}
                  />
                ))}
              </View>
            </View>
          )}
        </View>
        {onPress ? (
          <View
            className="items-center justify-center rounded-full"
            style={{ width: 40, height: 40, backgroundColor: palette.soft }}
          >
            <Text
              maxFontSizeMultiplier={1.15}
              style={{ color: palette.accent, fontSize: 20 }}
            >
              ↗
            </Text>
          </View>
        ) : null}
      </View>

      <View className="mt-5">
        <Text
          className="text-xs font-bold uppercase tracking-wider"
          maxFontSizeMultiplier={1.15}
          style={{ color: palette.accent }}
        >
          {category}
        </Text>
        <Text
          className="mt-1.5 text-xl font-bold text-slate-950"
          maxFontSizeMultiplier={1.15}
        >
          {title}
        </Text>
        <Text
          className="mt-2 text-sm leading-6 text-slate-600"
          maxFontSizeMultiplier={1.15}
        >
          {description}
        </Text>
      </View>

      {onPress ? (
        <View className="mt-5 flex-row items-center">
          <Text
            className="text-sm font-bold text-blue-700"
            maxFontSizeMultiplier={1.15}
          >
            {openLabel}
          </Text>
          <Text
            className="ml-2 text-sm font-bold text-blue-700"
            maxFontSizeMultiplier={1.15}
          >
            →
          </Text>
        </View>
      ) : null}
    </>
  );

  const className =
    'w-full rounded-3xl border border-slate-200 bg-white p-5 shadow-sm';
  const cardStyle = {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#dbe3ee',
    backgroundColor: '#ffffff',
    padding: 20,
    shadowColor: '#172b4d',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  } as const;

  return onPress ? (
    <Pressable
      accessibilityHint={openLabel}
      accessibilityRole="button"
      className={`${className} active:bg-blue-50`}
      onPress={onPress}
      style={cardStyle}
    >
      {content}
    </Pressable>
  ) : (
    <View className={className} style={cardStyle}>
      {content}
    </View>
  );
}

export default DashboardModuleCard;
