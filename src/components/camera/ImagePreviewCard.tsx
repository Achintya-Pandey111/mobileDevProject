import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { RefreshCw, CheckCircle2 } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { Colors } from '@/constants/Colors';

interface ImagePreviewCardProps {
  imageUri: string;
  onRetake: () => void;
  title?: string;
}

export const ImagePreviewCard: React.FC<ImagePreviewCardProps> = ({
  imageUri,
  onRetake,
  title = 'Selected Sample Image',
}) => {
  return (
    <Card variant="elevated" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <CheckCircle2 size={16} color={Colors.risk.low} />
          <Text style={styles.title}>{title}</Text>
        </View>
        <TouchableOpacity style={styles.retakeBtn} onPress={onRetake}>
          <RefreshCw size={14} color={Colors.primary} />
          <Text style={styles.retakeText}>Change</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.imageWrapper}>
        <Image source={{ uri: imageUri }} style={styles.image} />
        <View style={styles.roiGuide}>
          <Text style={styles.roiLabel}>Target Optical Zone</Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 10,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 6,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(13, 148, 136, 0.08)',
  },
  retakeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginLeft: 4,
  },
  imageWrapper: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0F172A',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  roiGuide: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  roiLabel: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '700',
  },
});
