import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  View,
  StyleSheet,
  TouchableOpacityProps,
} from 'react-native';
import { Colors } from '@/constants/Colors';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconPosition = 'left',
  disabled,
  style,
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          bg: '#0F172A',
          text: '#FFFFFF',
          border: 'transparent',
        };
      case 'outline':
        return {
          bg: '#FFFFFF',
          text: Colors.primaryDark,
          border: Colors.primary,
        };
      case 'danger':
        return {
          bg: '#F43F5E',
          text: '#FFFFFF',
          border: 'transparent',
        };
      case 'ghost':
        return {
          bg: 'transparent',
          text: Colors.text.secondary,
          border: 'transparent',
        };
      case 'primary':
      default:
        return {
          bg: Colors.primary,
          text: '#FFFFFF',
          border: 'transparent',
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { py: 8, px: 14, fontSize: 13, radius: 8 };
      case 'lg':
        return { py: 16, px: 24, fontSize: 16, radius: 14 };
      case 'md':
      default:
        return { py: 12, px: 18, fontSize: 15, radius: 10 };
    }
  };

  const vStyles = getVariantStyles();
  const sStyles = getSizeStyles();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      style={[
        styles.base,
        {
          backgroundColor: disabled ? '#E2E8F0' : vStyles.bg,
          borderColor: disabled ? '#CBD5E1' : vStyles.border,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          paddingVertical: sStyles.py,
          paddingHorizontal: sStyles.px,
          borderRadius: sStyles.radius,
        },
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' ? Colors.primary : '#FFFFFF'}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
          <Text
            style={[
              styles.text,
              {
                color: disabled ? '#94A3B8' : vStyles.text,
                fontSize: sStyles.fontSize,
                fontWeight: '600',
              },
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
