import React from 'react';
import { View, StyleSheet, ViewProps, ViewStyle } from 'react-native';
import { Colors } from '@/constants/Colors';

interface CardProps extends ViewProps {
  variant?: 'elevated' | 'flat' | 'outlined' | 'navy';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'md',
  style,
  ...props
}) => {
  const getPadding = () => {
    switch (padding) {
      case 'none': return 0;
      case 'sm': return 10;
      case 'lg': return 20;
      case 'md':
      default: return 16;
    }
  };

  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'navy':
        return {
          backgroundColor: '#0F172A',
          borderColor: '#1E293B',
          borderWidth: 1,
        };
      case 'outlined':
        return {
          backgroundColor: '#FFFFFF',
          borderColor: Colors.border,
          borderWidth: 1,
        };
      case 'flat':
        return {
          backgroundColor: Colors.surfaceSubtle,
        };
      case 'elevated':
      default:
        return {
          backgroundColor: '#FFFFFF',
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 3,
          borderColor: '#F1F5F9',
          borderWidth: 1,
        };
    }
  };

  return (
    <View
      style={[
        styles.card,
        getVariantStyle(),
        { padding: getPadding() },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    overflow: 'hidden',
  },
});
