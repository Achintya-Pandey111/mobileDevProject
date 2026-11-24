import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Trash2,
  Share2,
  Calendar,
  Thermometer,
  Layers,
  Cpu,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react-native';
import { useApp } from '@/context/AppContext';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';

export default function SampleDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getSampleById, deleteSample } = useApp();

  const sample = getSampleById(id as string);

  if (!sample) {
    return (
      <View style={styles.centerContainer}>
        <AlertTriangle size={56} color={Colors.risk.moderate} />
        <Text style={styles.notFoundTitle}>Sample Not Found</Text>
        <Text style={styles.notFoundSub}>
          The requested sample record may have been deleted or does not exist in local storage.
        </Text>
        <Button
          title="Return to History"
          variant="primary"
          onPress={() => router.replace('/(tabs)/history')}
          style={{ marginTop: 20 }}
        />
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete Sample Record',
      `Are you sure you want to permanently delete record ${sample.sampleId}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteSample(sample.sampleId);
            router.replace('/(tabs)/history');
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    try {
      const message = `[MilkGuard Dossier]\n` +
        `Sample: ${sample.sampleId}\n` +
        `Milk Type: ${sample.milkType}\n` +
        `Risk: ${sample.riskCategory.toUpperCase()} RISK\n` +
        `Decolorization Index: ${sample.colorData.decolorizationIndex.toFixed(3)}\n` +
        `Temp: ${sample.temperature}°C\n` +
        `Notice: Experimental screening estimate only.`;
      await Share.share({ message });
    } catch (e) {
      console.error(e);
    }
  };

  const rgbStr = `rgb(${Math.round(sample.colorData.red)}, ${Math.round(sample.colorData.green)}, ${Math.round(sample.colorData.blue)})`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Banner */}
      <Card variant="elevated" style={styles.topCard}>
        <View style={styles.headerRow}>
          <Text style={styles.sampleId}>{sample.sampleId}</Text>
          <Badge
            label={`${sample.riskCategory.toUpperCase()} RISK`}
            variant="risk"
            riskLevel={sample.riskCategory}
          />
        </View>

        <Text style={styles.milkTypeTitle}>
          {sample.milkType.replace('_', ' ').toUpperCase()}
        </Text>
        <Text style={styles.timestampText}>
          Analyzed on {new Date(sample.timestamp).toLocaleString()}
        </Text>
      </Card>

      <DisclaimerBanner compact />

      {/* Captured Image if available */}
      {sample.imageUri && (
        <Card variant="elevated" style={styles.imageCard}>
          <Text style={styles.sectionTitle}>Sample Optical Image</Text>
          <Image source={{ uri: sample.imageUri }} style={styles.image} />
        </Card>
      )}

      {/* Colorimetric Profile */}
      <Card variant="elevated" style={styles.metricsCard}>
        <Text style={styles.sectionTitle}>Colorimetric & Reduction Values</Text>

        <View style={styles.swatchRow}>
          <View style={[styles.swatch, { backgroundColor: rgbStr }]} />
          <View>
            <Text style={styles.swatchTitle}>Measured ROI Color</Text>
            <Text style={styles.swatchSub}>RGB: ({Math.round(sample.colorData.red)}, {Math.round(sample.colorData.green)}, {Math.round(sample.colorData.blue)})</Text>
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <Text style={styles.itemLabel}>Decolorization Index</Text>
            <Text style={styles.itemVal}>{sample.colorData.decolorizationIndex.toFixed(3)}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.itemLabel}>Blue/Red Ratio</Text>
            <Text style={styles.itemVal}>{sample.colorData.blueRedRatio.toFixed(2)}</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.itemLabel}>Hue Angle</Text>
            <Text style={styles.itemVal}>{sample.colorData.hue.toFixed(1)}°</Text>
          </View>
          <View style={styles.gridItem}>
            <Text style={styles.itemLabel}>Saturation</Text>
            <Text style={styles.itemVal}>{(sample.colorData.saturation * 100).toFixed(0)}%</Text>
          </View>
        </View>
      </Card>

      {/* Metadata Dossier */}
      <Card variant="outlined" style={styles.metaCard}>
        <Text style={styles.sectionTitle}>Audit & Calibration Dossier</Text>
        <Text style={styles.metaLine}>• Model: {sample.modelInfo.algorithm}</Text>
        <Text style={styles.metaLine}>• Incubation Temperature: {sample.temperature}°C</Text>
        <Text style={styles.metaLine}>• Calibration: {sample.isCalibrated ? 'Zeroed with Reference Blank' : 'Uncalibrated'}</Text>
        {sample.source && <Text style={styles.metaLine}>• Sample Source: {sample.source}</Text>}
        {sample.notes && <Text style={styles.metaLine}>• Operator Notes: {sample.notes}</Text>}
      </Card>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <Button
          title="Share"
          variant="outline"
          size="md"
          icon={<Share2 size={18} color={Colors.primary} />}
          onPress={handleShare}
          style={{ flex: 1, marginRight: 8 }}
        />
        <Button
          title="Delete Record"
          variant="danger"
          size="md"
          icon={<Trash2 size={18} color="#FFFFFF" />}
          onPress={handleDelete}
          style={{ flex: 1, marginLeft: 8 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 14,
  },
  notFoundSub: {
    fontSize: 13,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
  },
  topCard: {
    marginBottom: 12,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sampleId: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text.primary,
  },
  milkTypeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.secondary,
  },
  timestampText: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 4,
  },
  imageCard: {
    marginBottom: 12,
    padding: 14,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 10,
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  metricsCard: {
    marginBottom: 12,
    padding: 16,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 6,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  swatchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  swatchSub: {
    fontSize: 11,
    color: Colors.text.secondary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  gridItem: {
    width: '48%',
    marginHorizontal: '1%',
    marginVertical: 4,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemLabel: {
    fontSize: 11,
    color: Colors.text.secondary,
  },
  itemVal: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 2,
  },
  metaCard: {
    marginBottom: 16,
    padding: 14,
    backgroundColor: '#F8FAFC',
  },
  metaLine: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
});
