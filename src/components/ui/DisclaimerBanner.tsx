import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { Colors } from '@/constants/Colors';

interface DisclaimerBannerProps {
  compact?: boolean;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ compact = false }) => {
  return (
    <View style={[styles.banner, compact ? styles.bannerCompact : null]}>
      <View style={styles.iconContainer}>
        <AlertTriangle size={compact ? 16 : 20} color={Colors.risk.moderate} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>Experimental Screening Only</Text>
        <Text style={styles.description}>
          Estimates are provisional indicator-change risks based on optical reduction kinetics.
          These results do NOT constitute certified bacterial counts (CFU/mL) or official food safety guarantees.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
  },
  bannerCompact: {
    padding: 8,
    marginVertical: 4,
  },
  iconContainer: {
    marginRight: 10,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 11,
    color: '#78350F',
    lineHeight: 15,
  },
});
