import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';
import { RiskLevel } from '@/types/sample';

interface BadgeProps {
  label: string;
  variant?: 'risk' | 'status' | 'neutral' | 'teal' | 'navy';
  riskLevel?: RiskLevel;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'neutral',
  riskLevel,
  size = 'md',
}) => {
  const getBadgeColors = () => {
    if (variant === 'risk' && riskLevel) {
      switch (riskLevel) {
        case 'low':
          return { bg: Colors.risk.lowBg, border: Colors.risk.lowBorder, text: Colors.risk.lowText };
        case 'moderate':
          return { bg: Colors.risk.moderateBg, border: Colors.risk.moderateBorder, text: Colors.risk.moderateText };
        case 'high':
          return { bg: Colors.risk.highBg, border: Colors.risk.highBorder, text: Colors.risk.highText };
        case 'inconclusive':
        default:
          return { bg: Colors.risk.inconclusiveBg, border: Colors.risk.inconclusiveBorder, text: Colors.risk.inconclusiveText };
      }
    }

    switch (variant) {
      case 'teal':
        return { bg: 'rgba(13, 148, 136, 0.1)', border: 'rgba(13, 148, 136, 0.25)', text: Colors.primaryDark };
      case 'navy':
        return { bg: '#0F172A', border: '#1E293B', text: '#F8FAFC' };
      case 'status':
        return { bg: '#EFF6FF', border: '#BFDBFE', text: '#1E40AF' };
      case 'neutral':
      default:
        return { bg: '#F1F5F9', border: '#E2E8F0', text: '#475569' };
    }
  };

  const colors = getBadgeColors();
  const isSm = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          paddingVertical: isSm ? 2 : 4,
          paddingHorizontal: isSm ? 8 : 10,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: colors.text,
            fontSize: isSm ? 11 : 12,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 9999,
    borderWidth: 1,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
