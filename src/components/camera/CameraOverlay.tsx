import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Camera, Zap, ZapOff, ArrowLeft } from 'lucide-react-native';
import { ChamberGuide } from './ChamberGuide';

interface CameraOverlayProps {
  onCapture: () => void;
  onClose: () => void;
  onToggleFlash: () => void;
  isFlashOn: boolean;
  isCapturing: boolean;
}

export const CameraOverlay: React.FC<CameraOverlayProps> = ({
  onCapture,
  onClose,
  onToggleFlash,
  isFlashOn,
  isCapturing,
}) => {
  return (
    <View style={styles.overlay}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.circleBtn} onPress={onClose}>
          <ArrowLeft size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Controlled Chamber Capture</Text>
        <TouchableOpacity style={styles.circleBtn} onPress={onToggleFlash}>
          {isFlashOn ? (
            <Zap size={22} color="#FDE047" />
          ) : (
            <ZapOff size={22} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      {/* Center Chamber Guide */}
      <View style={styles.centerContainer}>
        <ChamberGuide instruction="Position cuvette inside chamber crosshairs" />
      </View>

      {/* Bottom Shutter Trigger */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.75}
          disabled={isCapturing}
          style={styles.shutterOuter}
          onPress={onCapture}
        >
          <View style={styles.shutterInner}>
            <Camera size={28} color="#0F172A" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#38BDF8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
