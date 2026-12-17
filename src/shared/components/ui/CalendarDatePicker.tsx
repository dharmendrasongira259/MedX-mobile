import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ScrollViewInstance } from 'react-native';

type CalendarDatePickerProps = {
  visible: boolean;
  initialDate: string;
  maxDate?: Date;
  onCancel: () => void;
  onSelect: (date: string) => void;
};

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const blue = '#073fd6';
const ink = '#0f172a';
const muted = '#64748b';

function parseDate(value: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function formatDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}/${day}/${date.getFullYear()}`;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function sameDay(left: Date | null, right: Date) {
  return Boolean(
    left &&
      left.getFullYear() === right.getFullYear() &&
      left.getMonth() === right.getMonth() &&
      left.getDate() === right.getDate(),
  );
}

function CalendarDatePicker({
  visible,
  initialDate,
  maxDate,
  onCancel,
  onSelect,
}: CalendarDatePickerProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isTablet = width >= 600;
  const yearList = useRef<ScrollViewInstance | null>(null);
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());
  const [showYears, setShowYears] = useState(false);
  const selectedDate = parseDate(initialDate);
  const today = startOfDay(new Date());
  const lastAllowedDate = maxDate ? startOfDay(maxDate) : null;
  const currentYear = new Date().getFullYear();
  const yearRangeEnd = Math.max(
    currentYear + 10,
    visibleMonth.getFullYear() + 10,
  );
  const years = Array.from({ length: 151 }, (_, index) => yearRangeEnd - index);

  useEffect(() => {
    if (!visible) return;
    const anchor = parseDate(initialDate) ?? new Date();
    setVisibleMonth(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
    setShowYears(false);
  }, [initialDate, visible]);

  useEffect(() => {
    if (!showYears) return;
    const selectedYear = visibleMonth.getFullYear();
    requestAnimationFrame(() => {
      yearList.current?.scrollTo({
        y: Math.max(0, yearRangeEnd - selectedYear) * 42,
        animated: false,
      });
    });
  }, [showYears, visibleMonth, yearRangeEnd]);

  const firstWeekday = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth(),
    1,
  ).getDay();
  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    return new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      index - firstWeekday + 1,
    );
  });
  function changeMonth(amount: number) {
    setVisibleMonth(
      current =>
        new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );
  }

  function chooseDate(date: Date) {
    if (
      lastAllowedDate &&
      startOfDay(date).getTime() > lastAllowedDate.getTime()
    ) {
      return;
    }
    onSelect(formatDate(date));
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: isTablet ? 24 : 16,
          paddingTop: Math.max(insets.top, 16),
          paddingBottom: Math.max(insets.bottom, 16),
          backgroundColor: 'rgba(15, 23, 42, 0.42)',
        }}
      >
        <Pressable
          accessibilityLabel="Close calendar"
          accessibilityRole="button"
          onPress={onCancel}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <View
          style={{
            width: '100%',
            maxWidth: 440,
            alignSelf: 'center',
            overflow: 'hidden',
            borderRadius: 24,
            backgroundColor: '#ffffff',
            paddingHorizontal: 20,
            paddingTop: 18,
            paddingBottom: 16,
            shadowColor: '#0f172a',
            shadowOpacity: 0.16,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 8 },
            elevation: 15,
          }}
        >
          <View className="mb-5 flex-row items-center justify-between">
            <View>
              <Text
                maxFontSizeMultiplier={1.1}
                style={{
                  color: ink,
                  fontSize: 18,
                  lineHeight: 24,
                  fontWeight: '700',
                }}
              >
                Select date
              </Text>
              <Text
                maxFontSizeMultiplier={1.1}
                style={{
                  color: muted,
                  fontSize: 12,
                  lineHeight: 17,
                  marginTop: 2,
                }}
              >
                {initialDate || 'Choose a date from the calendar'}
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Close calendar"
              accessibilityRole="button"
              onPress={onCancel}
              style={{
                width: 38,
                height: 38,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 19,
                backgroundColor: '#f1f5f9',
              }}
            >
              <Text style={{ color: muted, fontSize: 21, lineHeight: 24 }}>
                ×
              </Text>
            </Pressable>
          </View>

          {showYears ? (
            <ScrollView
              ref={yearList}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={{ height: 300 }}
            >
              {years.map(year => {
                const isCurrentYear = visibleMonth.getFullYear() === year;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isCurrentYear }}
                    key={year}
                    onPress={() => {
                      setVisibleMonth(
                        current => new Date(year, current.getMonth(), 1),
                      );
                      setShowYears(false);
                    }}
                    style={{
                      minHeight: 42,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 10,
                      backgroundColor: isCurrentYear ? '#eff6ff' : '#ffffff',
                    }}
                  >
                    <Text
                      style={{
                        color: isCurrentYear ? blue : ink,
                        fontSize: 15,
                        lineHeight: 20,
                        fontWeight: isCurrentYear ? '700' : '500',
                      }}
                    >
                      {year}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <>
              <View className="mb-3 flex-row items-center justify-between">
                <Pressable
                  accessibilityLabel="Previous month"
                  accessibilityRole="button"
                  onPress={() => changeMonth(-1)}
                  style={{
                    width: 40,
                    height: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 20,
                    backgroundColor: '#f8fafc',
                  }}
                >
                  <Text style={{ color: blue, fontSize: 25, lineHeight: 30 }}>
                    ‹
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityLabel="Choose year"
                  accessibilityRole="button"
                  onPress={() => setShowYears(true)}
                  style={{
                    minHeight: 40,
                    justifyContent: 'center',
                    paddingHorizontal: 12,
                  }}
                >
                  <Text
                    style={{
                      color: ink,
                      fontSize: 15,
                      lineHeight: 20,
                      fontWeight: '700',
                    }}
                  >
                    {monthNames[visibleMonth.getMonth()]}{' '}
                    {visibleMonth.getFullYear()}
                    <Text style={{ color: blue }}> ▾</Text>
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityLabel="Next month"
                  accessibilityRole="button"
                  onPress={() => changeMonth(1)}
                  style={{
                    width: 40,
                    height: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 20,
                    backgroundColor: '#f8fafc',
                  }}
                >
                  <Text style={{ color: blue, fontSize: 25, lineHeight: 30 }}>
                    ›
                  </Text>
                </Pressable>
              </View>

              <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                {weekDays.map((day, index) => (
                  <View
                    key={`${day}-${index}`}
                    style={{
                      width: `${100 / 7}%`,
                      height: 34,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: muted,
                        fontSize: 11,
                        lineHeight: 15,
                        fontWeight: '600',
                      }}
                    >
                      {day}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {calendarDays.map((date, index) => {
                  const inMonth = date.getMonth() === visibleMonth.getMonth();
                  const isSelected = sameDay(selectedDate, date);
                  const isToday = sameDay(today, date);
                  const isDisabled = Boolean(
                    lastAllowedDate &&
                      startOfDay(date).getTime() > lastAllowedDate.getTime(),
                  );
                  return (
                    <Pressable
                      accessibilityLabel={formatDate(date)}
                      accessibilityRole="button"
                      accessibilityState={{
                        selected: isSelected,
                        disabled: isDisabled,
                      }}
                      disabled={isDisabled}
                      key={`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${index}`}
                      onPress={() => chooseDate(date)}
                      style={{
                        width: `${100 / 7}%`,
                        height: 44,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <View
                        style={{
                          width: 38,
                          height: 38,
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 19,
                          borderWidth: isToday && !isSelected ? 1 : 0,
                          borderColor: blue,
                          backgroundColor: isSelected ? blue : 'transparent',
                        }}
                      >
                        <Text
                          style={{
                            color: isSelected
                              ? '#ffffff'
                              : isDisabled || !inMonth
                              ? '#cbd5e1'
                              : ink,
                            fontSize: 13,
                            lineHeight: 17,
                            fontWeight: isSelected || isToday ? '700' : '500',
                          }}
                        >
                          {date.getDate()}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          <View className="mt-4 flex-row items-center justify-between">
            <Pressable
              accessibilityRole="button"
              onPress={() => chooseDate(today)}
              style={{
                minHeight: 44,
                justifyContent: 'center',
                paddingHorizontal: 8,
              }}
            >
              <Text
                style={{
                  color: blue,
                  fontSize: 13,
                  lineHeight: 18,
                  fontWeight: '700',
                }}
              >
                Today
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={{
                minHeight: 44,
                justifyContent: 'center',
                paddingHorizontal: 8,
              }}
            >
              <Text
                style={{
                  color: muted,
                  fontSize: 13,
                  lineHeight: 18,
                  fontWeight: '600',
                }}
              >
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default CalendarDatePicker;
