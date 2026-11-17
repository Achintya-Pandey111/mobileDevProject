import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Path, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useApp } from '@/context/AppContext';
import { Colors } from '@/constants/Colors';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  const { isOnboarded, isLoadingSamples } = useApp();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const pulseAnim = useRef(new Animated.Value(0.95)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.95,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Progress bar animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2200,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(() => {
      if (!isLoadingSamples) {
        if (isOnboarded) {
          router.replace('/(tabs)/dashboard');
        } else {
          router.replace('/onboarding');
        }
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [isLoadingSamples, isOnboarded]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.6],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Brand Logo: Optical Cuvette + Milk Droplet Shield */}
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulseAnim }] }]}>
          <Svg width={110} height={110} viewBox="0 0 100 100">
            <Defs>
              <LinearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#0EA5E9" stopOpacity="0.9" />
                <Stop offset="1" stopColor="#0D9488" stopOpacity="0.9" />
              </LinearGradient>
              <LinearGradient id="milkGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="1" stopColor="#E2E8F0" />
              </LinearGradient>
            </Defs>

            {/* Scientific Hexagonal Shield */}
            <Path
              d="M50 5 L88 25 L88 70 L50 95 L12 70 L12 25 Z"
              fill="url(#shieldGrad)"
              opacity={0.25}
            />
            <Path
              d="M50 10 L84 28 L84 68 L50 90 L16 68 L16 28 Z"
              fill="none"
              stroke="#0EA5E9"
              strokeWidth={2}
              opacity={0.8}
            />

            {/* Optical Sensor Crosshairs */}
            <Circle cx={50} cy={48} r={24} fill="none" stroke="#22D3EE" strokeWidth={1.5} strokeDasharray="3,3" />

            {/* Milk Droplet */}
            <Path
              d="M50 26 C50 26 36 44 36 54 C36 62 42.2 68 50 68 C57.8 68 64 62 64 54 C64 44 50 26 50 26 Z"
              fill="url(#milkGrad)"
            />

            {/* Microbial Decolorization Indicator Arc */}
            <Path
              d="M 38 64 A 16 16 0 0 0 62 64"
              fill="none"
              stroke="#0D9488"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </Svg>
        </Animated.View>

        {/* Brand Name */}
        <Text style={styles.brandTitle}>
          Milk<Text style={styles.brandTitleAccent}>Guard</Text>
        </Text>
        <Text style={styles.brandSubtitle}>AI-Powered Rapid Milk Microbial Screening</Text>

        {/* Scientific Tagline */}
        <View style={styles.taglineBadge}>
          <Text style={styles.taglineText}>Optical MBRT Colorimetry & IoT Sensing</Text>
        </View>

        {/* Loading Bar */}
        <View style={styles.progressContainer}>
          <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
        </View>
        <Text style={styles.loadingText}>Initializing optical calibration models...</Text>
      </Animated.View>

      {/* Footer Disclaimer */}
      <View style={styles.footer}>
        <Text style={styles.footerDisclaimer}>
          Preliminary screening tool. Results are provisional indicator-change estimates.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoContainer: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 30,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  brandTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: 1,
  },
  brandTitleAccent: {
    color: '#0EA5E9',
  },
  brandSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '500',
  },
  taglineBadge: {
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: 'rgba(14, 165, 233, 0.12)',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(14, 165, 233, 0.3)',
  },
  taglineText: {
    fontSize: 11,
    color: '#38BDF8',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  progressContainer: {
    width: width * 0.6,
    height: 4,
    backgroundColor: '#1E293B',
    borderRadius: 2,
    marginTop: 36,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 11,
    color: '#64748B',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    paddingHorizontal: 20,
  },
  footerDisclaimer: {
    fontSize: 10,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 14,
  },
});
