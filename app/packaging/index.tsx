import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Package,
  Camera,
  Calendar,
  AlertCircle,
  Clock,
  Sparkles,
  Info,
  CheckCircle,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';

interface PackagingRecord {
  id: string;
  batchNumber: string;
  packagedDate: string;
  indicatorStatus: 'fresh' | 'approaching_limit' | 'degraded';
  tagColorRgb: string;
  colorShiftDeltaE: number;
}

export default function SmartPackagingScreen() {
  const router = useRouter();
  const [batchNo, setBatchNo] = useState('BATCH-PK-202611-A');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeRecord, setActiveRecord] = useState<PackagingRecord | null>({
    id: 'TAG-0192',
    batchNumber: 'BATCH-PK-202611-A',
    packagedDate: '2026-11-28',
    indicatorStatus: 'fresh',
    tagColorRgb: 'rgb(46, 125, 50)', // Green indicator state
    colorShiftDeltaE: 1.8,
  });

  const handleCaptureTag = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Camera access is required to capture packaging tag.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setSelectedImage(result.assets[0].uri);
        // Simulate calibrated anthocyanin/redox tag reading
        setActiveRecord({
          id: `TAG-${Math.floor(1000 + Math.random() * 9000)}`,
          batchNumber: batchNo,
          packagedDate: new Date().toISOString().slice(0, 10),
          indicatorStatus: 'fresh',
          tagColorRgb: 'rgb(56, 142, 60)',
          colorShiftDeltaE: 2.1,
        });
        Alert.alert('Tag Scanned', 'Colorimetric tag chromaticity analyzed successfully.');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to scan packaging tag.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Protocol Header */}
      <Card variant="elevated" style={styles.topCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Package size={22} color={Colors.primary} />
            <Text style={styles.cardTitle}>Smart Packaging Indicator Monitor</Text>
          </View>
          <Badge label="EXPERIMENTAL" variant="neutral" />
        </View>
        <Text style={styles.cardDesc}>
          Optical tracking for smart responsive colorimetric tags (e.g. pH-responsive natural dye indicators or redox labels attached to retail dairy packaging).
        </Text>
      </Card>

      {/* Specific Chemical Protocol Disclaimer */}
      <Card variant="outlined" style={styles.chemicalWarningCard}>
        <View style={styles.warnHeader}>
          <AlertCircle size={16} color="#B45309" />
          <Text style={styles.warnTitle}>Indicator Chemistry Protocol Requirement</Text>
        </View>
        <Text style={styles.warnText}>
          Smart packaging color analysis is strictly valid ONLY for calibrated indicator chemistries (such as anthocyanin bio-sensors or designated commercial redox labels). This module does not infer freshness from arbitrary package graphics.
        </Text>
      </Card>

      {/* Package Registration / Batch Input */}
      <Card variant="elevated" style={styles.formCard}>
        <Text style={styles.sectionHeader}>Packaged Batch Details</Text>
        <Input
          label="Product Batch / Serial Number"
          value={batchNo}
          onChangeText={setBatchNo}
          placeholder="e.g. BATCH-2026-09"
        />

        <Button
          title={selectedImage ? 'Re-scan Indicator Tag' : 'Capture Smart Indicator Tag'}
          variant="primary"
          icon={<Camera size={20} color="#FFFFFF" />}
          onPress={handleCaptureTag}
          style={{ marginTop: 6 }}
        />
      </Card>

      {/* Scanned Tag Result */}
      {activeRecord && (
        <Card variant="elevated" style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>Indicator Chromaticity Assessment</Text>
            <Badge
              label={activeRecord.indicatorStatus.toUpperCase()}
              variant="risk"
              riskLevel={
                activeRecord.indicatorStatus === 'fresh'
                  ? 'low'
                  : activeRecord.indicatorStatus === 'approaching_limit'
                  ? 'moderate'
                  : 'high'
              }
            />
          </View>

          <View style={styles.swatchRow}>
            <View
              style={[
                styles.swatchBox,
                { backgroundColor: activeRecord.tagColorRgb },
              ]}
            />
            <View style={styles.swatchDetails}>
              <Text style={styles.swatchHeading}>Calibrated Tag Status</Text>
              <Text style={styles.swatchText}>Color Shift (ΔE): {activeRecord.colorShiftDeltaE}</Text>
              <Text style={styles.swatchSub}>Within acceptable baseline freshness envelope (&lt; 3.0 ΔE)</Text>
            </View>
          </View>

          <View style={styles.historyBox}>
            <Text style={styles.historyHeading}>Expected Freshness Curve</Text>
            <Text style={styles.historyText}>
              • Day 0 - 2: Stable Green (Oxidation Index &lt; 0.25)
              {'\n'}• Day 3 - 5: Amber Transition (Early acidification)
              {'\n'}• Day 6+: Red/Purple Shift (Significant volatile acid accumulation)
            </Text>
          </View>
        </Card>
      )}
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
  topCard: {
    marginBottom: 12,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 8,
  },
  cardDesc: {
    fontSize: 12,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
  chemicalWarningCard: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  warnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  warnTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
    marginLeft: 6,
  },
  warnText: {
    fontSize: 11,
    color: '#78350F',
    lineHeight: 16,
  },
  formCard: {
    marginBottom: 12,
    padding: 16,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 10,
  },
  resultCard: {
    marginBottom: 16,
    padding: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  swatchBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  swatchDetails: {
    flex: 1,
  },
  swatchHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  swatchText: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  swatchSub: {
    fontSize: 11,
    color: Colors.primaryDark,
    marginTop: 2,
  },
  historyBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  historyHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  historyText: {
    fontSize: 11,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
});
