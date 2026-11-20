import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Camera, AlertCircle, Settings } from 'lucide-react-native';
import { Colors } from '@/constants/Colors';
import { Button } from '@/components/ui/Button';

interface PermissionBannerProps {
  onGrant: () => void;
  onOpenSettings?: () => void;
  canAskAgain?: boolean;
}

export const PermissionBanner: React.FC<PermissionBannerProps> = ({
  onGrant,
  onOpenSettings,
  canAskAgain = true,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Camera size={32} color={Colors.primary} />
      </View>
      <Text style={styles.title}>Camera Access Required</Text>
      <Text style={styles.description}>
        MilkGuard uses your device camera as an optical colorimetric scanner to measure methylene blue decolorization in milk samples.
      </Text>

      {canAskAgain ? (
        <Button
          title="Enable Camera Access"
          variant="primary"
          onPress={onGrant}
          style={styles.btn}
        />
      ) : (
        <Button
          title="Open App Settings"
          variant="outline"
          onPress={onOpenSettings}
          icon={<Settings size={18} color={Colors.primary} />}
          style={styles.btn}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    margin: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  btn: {
    width: '100%',
  },
});
