import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StatusBar,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

type SplashScreenProps = {
  onFinish: () => void;
};

function SplashScreen({ onFinish }: SplashScreenProps) {
  const { width } = useWindowDimensions();
  const xOffset = useRef(new Animated.Value(width * 0.85)).current;
  const xOpacity = useRef(new Animated.Value(0)).current;
  const globalOffset = useRef(new Animated.Value(15)).current;
  const globalOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(xOffset, {
          toValue: -3,
          duration: 190,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(xOpacity, {
          toValue: 1,
          duration: 90,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(xOffset, {
        toValue: 5,
        duration: 65,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(xOffset, {
        toValue: 0,
        duration: 65,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.delay(70),
      Animated.parallel([
        Animated.timing(globalOffset, {
          toValue: 0,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(globalOpacity, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 220,
        delay: 70,
        useNativeDriver: true,
      }),
      Animated.delay(620),
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 230,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    animation.start(({ finished }) => {
      if (finished) onFinish();
    });

    return () => animation.stop();
  }, [
    globalOffset,
    globalOpacity,
    onFinish,
    screenOpacity,
    taglineOpacity,
    xOffset,
    xOpacity,
  ]);

  return (
    <Animated.View
      accessibilityLabel="MedX Global"
      accessibilityRole="progressbar"
      style={{ flex: 1, backgroundColor: '#073fd6', opacity: screenOpacity }}
    >
      <StatusBar barStyle="light-content" />
      <View
        pointerEvents="none"
        style={{ ...absoluteFill, overflow: 'hidden' }}
      >
        <View
          style={{
            position: 'absolute',
            width: 420,
            height: 90,
            left: -210,
            top: 110,
            backgroundColor: 'rgba(120, 190, 255, 0.12)',
            transform: [{ rotate: '-42deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 500,
            height: 24,
            left: -190,
            top: '26%',
            backgroundColor: 'rgba(255, 255, 255, 0.13)',
            transform: [{ rotate: '-42deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 560,
            height: 18,
            right: -330,
            top: '46%',
            backgroundColor: 'rgba(255, 255, 255, 0.09)',
            transform: [{ rotate: '-42deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 430,
            height: 30,
            left: '22%',
            bottom: '17%',
            backgroundColor: 'rgba(255, 255, 255, 0.07)',
            transform: [{ rotate: '-42deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 520,
            height: 110,
            right: -320,
            bottom: 100,
            backgroundColor: 'rgba(0, 30, 160, 0.22)',
            transform: [{ rotate: '-42deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 280,
            height: 280,
            right: -170,
            top: -155,
            borderWidth: 1,
            borderColor: 'rgba(210, 235, 255, 0.14)',
            borderRadius: 140,
          }}
        />
      </View>

      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 28,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text
              style={{
                color: '#ffffff',
                fontSize: Math.min(62, width * 0.17),
                lineHeight: Math.min(70, width * 0.19),
                fontWeight: '800',
                letterSpacing: -2,
              }}
            >
              Med
            </Text>
            <Animated.Text
              style={{
                color: '#a8dcff',
                fontSize: Math.min(62, width * 0.17),
                lineHeight: Math.min(70, width * 0.19),
                fontWeight: '800',
                letterSpacing: -2,
                marginLeft: -2,
                opacity: xOpacity,
                transform: [{ translateX: xOffset }],
              }}
            >
              X
            </Animated.Text>
          </View>
          <Animated.Text
            style={{
              color: '#dbeafe',
              fontSize: 24,
              lineHeight: 30,
              fontWeight: '600',
              letterSpacing: 5,
              marginTop: -1,
              opacity: globalOpacity,
              transform: [{ translateY: globalOffset }],
            }}
          >
            Global
          </Animated.Text>
          <Animated.Text
            style={{
              color: 'rgba(255,255,255,0.78)',
              fontSize: 13,
              lineHeight: 19,
              letterSpacing: 0.4,
              marginTop: 16,
              opacity: taglineOpacity,
            }}
          >
            Connected care, everywhere.
          </Animated.Text>
        </View>
      </View>
    </Animated.View>
  );
}

const absoluteFill = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

export default SplashScreen;
