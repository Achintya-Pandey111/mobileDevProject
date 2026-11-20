import React from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';

const { width } = Dimensions.get('window');

interface ChamberGuideProps {
  instruction?: string;
  isAligned?: boolean;
}

export const ChamberGuide: React.FC<ChamberGuideProps> = ({
  instruction = 'Align cuvette in center zone',
  isAligned = true,
}) => {
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.cuvetteFrame,
          { borderColor: isAligned ? '#38BDF8' : '#F59E0B' },
        ]}
      >
        {/* Optical alignment corners */}
        <View style={[styles.corner, styles.tl]} />
        <View style={[styles.corner, styles.tr]} />
        <View style={[styles.corner, styles.bl]} />
        <View style={[styles.corner, styles.br]} />

        {/* Center reticle */}
        <View style={styles.reticleHorizontal} />
        <View style={styles.reticleVertical} />

        {/* Bottom instruction label */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{instruction}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuvetteFrame: {
    width: width * 0.65,
    height: width * 0.85,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(14, 165, 233, 0.05)',
  },
  corner: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderColor: '#38BDF8',
  },
  tl: { top: -2, left: -2, borderTopWidth: 4, borderLeftWidth: 4 },
  tr: { top: -2, right: -2, borderTopWidth: 4, borderRightWidth: 4 },
  bl: { bottom: -2, left: -2, borderBottomWidth: 4, borderLeftWidth: 4 },
  br: { bottom: -2, right: -2, borderBottomWidth: 4, borderRightWidth: 4 },
  reticleHorizontal: {
    position: 'absolute',
    width: 24,
    height: 2,
    backgroundColor: 'rgba(56, 189, 248, 0.6)',
  },
  reticleVertical: {
    position: 'absolute',
    width: 2,
    height: 24,
    backgroundColor: 'rgba(56, 189, 248, 0.6)',
  },
  badge: {
    position: 'absolute',
    bottom: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  badgeText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '600',
  },
});
