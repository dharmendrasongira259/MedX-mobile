import { useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';

import type { EpcrSection } from '../types/epcrTypes';

type EpcrStepProgressProps = {
  currentStep: number;
  totalSteps: number;
  sections: EpcrSection[];
  lockedStepIds?: number[];
  onSelectStep: (stepId: number) => void;
  previousTitle?: string;
  onBack?: () => void;
};

export function EpcrStepProgress({
  currentStep,
  totalSteps,
  sections,
  lockedStepIds = [],
  onSelectStep,
  previousTitle,
  onBack,
}: EpcrStepProgressProps) {
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const stepCardWidth = Math.min(240, Math.max(220, width - 110));
  const stepSpacing = 9;

  useEffect(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        x: Math.max(0, currentStep - 1) * (stepCardWidth + stepSpacing),
        animated: true,
      });
    });
  }, [currentStep, stepCardWidth]);

  return (
    <View
      style={{
        width: '100%',
        marginBottom: 14,
        padding: 15,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#dbe7ff',
        backgroundColor: '#eff6ff',
      }}
    >
      {onBack && previousTitle ? (
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={{
            alignSelf: 'flex-start',
            paddingVertical: 4,
            paddingRight: 8,
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              color: '#073fd6',
              fontSize: 11,
              lineHeight: 15,
              fontWeight: '600',
            }}
          >
            ‹ {previousTitle}
          </Text>
        </Pressable>
      ) : null}
      <View className="mb-3 flex-row items-center justify-end">
        <Text
          maxFontSizeMultiplier={1.1}
          style={{
            color: '#073fd6',
            fontSize: 13,
            lineHeight: 18,
            fontWeight: '700',
          }}
        >
          {currentStep}/{totalSteps}
        </Text>
      </View>
      <ScrollView
        ref={scrollRef}
        horizontal
        decelerationRate="fast"
        disableIntervalMomentum
        snapToInterval={stepCardWidth + stepSpacing}
        snapToAlignment="start"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: stepSpacing,
          paddingRight: stepCardWidth,
        }}
        style={{ marginHorizontal: -15, paddingHorizontal: 15 }}
      >
        {sections.map(section => {
          const isCurrent = section.id === currentStep;
          const isEarlier = section.id < currentStep;
          const isLocked = lockedStepIds.includes(section.id);
          return (
            <Pressable
              accessibilityLabel={`${section.title}${
                isLocked ? ', locked until the report is ready to submit' : ''
              }`}
              accessibilityRole="button"
              accessibilityState={{
                selected: isCurrent,
                disabled: isLocked,
              }}
              disabled={isLocked}
              key={section.id}
              onPress={() => onSelectStep(section.id)}
              style={{
                width: stepCardWidth,
                minHeight: 66,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 9,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: isCurrent
                  ? '#073fd6'
                  : isLocked
                  ? '#e2e8f0'
                  : '#dbe3ee',
                backgroundColor: isCurrent
                  ? '#073fd6'
                  : isLocked
                  ? '#f8fafc'
                  : '#ffffff',
                opacity: isLocked ? 0.78 : 1,
              }}
            >
              <View
                className="mr-3 items-center justify-center rounded-full"
                style={{
                  width: 32,
                  height: 32,
                  backgroundColor: isCurrent
                    ? 'rgba(255,255,255,0.18)'
                    : isEarlier && !isLocked
                    ? '#eaf1ff'
                    : '#f1f5f9',
                }}
              >
                <Text
                  style={{
                    color: isCurrent
                      ? '#ffffff'
                      : isEarlier && !isLocked
                      ? '#073fd6'
                      : '#64748b',
                    fontSize: 11,
                    lineHeight: 15,
                    fontWeight: '700',
                  }}
                >
                  {String(section.id).padStart(2, '0')}
                </Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center justify-between">
                  <Text
                    numberOfLines={1}
                    style={{
                      color: isCurrent ? '#dbeafe' : '#64748b',
                      fontSize: 9,
                      lineHeight: 12,
                      fontWeight: '700',
                      letterSpacing: 0.6,
                      textTransform: 'uppercase',
                    }}
                  >
                    Step {section.id}
                  </Text>
                  {isLocked ? (
                    <Text
                      style={{
                        color: '#64748b',
                        fontSize: 8,
                        lineHeight: 11,
                        fontWeight: '800',
                        letterSpacing: 0.4,
                      }}
                    >
                      🔒 LOCKED
                    </Text>
                  ) : null}
                </View>
                <Text
                  maxFontSizeMultiplier={1.1}
                  numberOfLines={2}
                  style={{
                    color: isCurrent
                      ? '#ffffff'
                      : isLocked
                      ? '#64748b'
                      : '#1e293b',
                    fontSize: 11,
                    lineHeight: 15,
                    fontWeight: isCurrent ? '700' : '600',
                    marginTop: 2,
                  }}
                >
                  {section.title}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
      <View className="mt-2 flex-row items-center justify-between">
        <Text style={{ color: '#64748b', fontSize: 10, lineHeight: 14 }}>
          Swipe to view the next steps
        </Text>
        <Text
          style={{
            color: '#073fd6',
            fontSize: 12,
            lineHeight: 15,
            fontWeight: '700',
          }}
        >
          ‹ ›
        </Text>
      </View>
    </View>
  );
}
