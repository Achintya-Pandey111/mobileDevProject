import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Activity,
  Camera,
  Cpu,
  Radio,
  ArrowRight,
  CheckCircle,
} from 'lucide-react-native';
import { useApp } from '@/context/AppContext';
import { Colors } from '@/constants/Colors';
import { Button } from '@/components/ui/Button';

const { width } = Dimensions.get('window');

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: (color: string) => React.ReactNode;
  highlight: string;
}

const SLIDES: Slide[] = [
  {
    id: '1',
    title: 'Rapid Quality Screening',
    subtitle: 'From Hours to Minutes',
    description:
      'Traditional Methylene Blue Reduction Tests (MBRT) require 4 to 6 hours of incubation. MilkGuard enables rapid early-phase optical screening for raw and pasteurized milk.',
    icon: (color) => <Activity size={56} color={color} />,
    highlight: 'Accelerated MBRT Colorimetry',
  },
  {
    id: '2',
    title: 'Camera-Based Analysis',
    subtitle: 'Controlled Optical Measurement',
    description:
      'Capture samples inside a test chamber or against standard white reference tiles. MilkGuard automatically isolates the sample zone and extracts RGB and HSV color matrices.',
    icon: (color) => <Camera size={56} color={color} />,
    highlight: 'OpenCV Computer Vision & ROI',
  },
  {
    id: '3',
    title: 'AI Risk Classification',
    subtitle: 'Multi-Feature Decision Models',
    description:
      'Our machine learning engine evaluates decolorization kinetics, temperature, and chromatic ratios to provide provisional microbial risk categories: Low, Moderate, or High.',
    icon: (color) => <Cpu size={56} color={color} />,
    highlight: 'Random Forest Inference Engine',
  },
  {
    id: '4',
    title: 'IoT Sensor Integration',
    subtitle: 'Direct ESP32 Telemetry',
    description:
      'Connect via Wi-Fi to a portable ESP32 chamber fitted with a TCS34725 optical sensor and DS18B20 digital temperature probe, or use full software simulation mode.',
    icon: (color) => <Radio size={56} color={color} />,
    highlight: 'Multi-Spectral Hardware Link',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleFinish = async () => {
    await completeOnboarding();
    router.replace('/(tabs)/dashboard');
  };

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
      setCurrentIndex(currentIndex + 1);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const renderSlide = ({ item }: { item: Slide }) => {
    return (
      <View style={styles.slide}>
        <View style={styles.iconCircle}>
          {item.icon(Colors.primary)}
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.highlight}</Text>
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header / Skip */}
      <View style={styles.header}>
        <Text style={styles.brandName}>
          Milk<Text style={{ color: Colors.primary }}>Guard</Text>
        </Text>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slide Carousel */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />

      {/* Bottom Controls */}
      <View style={styles.bottomBar}>
        {/* Pagination Dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                currentIndex === i ? styles.activeDot : null,
              ]}
            />
          ))}
        </View>

        {/* Action Button */}
        <Button
          title={currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next Step'}
          variant="primary"
          size="lg"
          onPress={handleNext}
          icon={
            currentIndex === SLIDES.length - 1 ? (
              <CheckCircle size={20} color="#FFFFFF" />
            ) : (
              <ArrowRight size={20} color="#FFFFFF" />
            )
          }
          iconPosition="right"
          style={styles.actionButton}
        />

        <Text style={styles.disclaimerText}>
          MilkGuard is a preliminary screening research tool. Does not replace accredited microbiological laboratory assays.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  skipText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(13, 148, 136, 0.12)',
    borderWidth: 2,
    borderColor: 'rgba(13, 148, 136, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(14, 165, 233, 0.15)',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(14, 165, 233, 0.3)',
    marginBottom: 16,
  },
  badgeText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#14B8A6',
    textAlign: 'center',
    marginBottom: 14,
  },
  description: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 320,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#334155',
    marginHorizontal: 4,
  },
  activeDot: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  actionButton: {
    width: '100%',
  },
  disclaimerText: {
    fontSize: 10,
    color: '#475569',
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 14,
  },
});
