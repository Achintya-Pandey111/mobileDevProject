import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Share,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle,
  AlertTriangle,
  Share2,
  Home,
  Sliders,
  Layers,
  Thermometer,
  ShieldCheck,
  Cpu,
  Info,
} from 'lucide-react-native';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import { useSampleAnalysis } from '@/hooks/useSampleAnalysis';

export default function AnalysisResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { runAnalysis, isAnalyzing, result, analysisError } = useSampleAnalysis();

  useEffect(() => {
    runAnalysis({
      sampleId: (params.sampleId as string) || `MG-${Date.now()}`,
      milkType: (params.milkType as string) || 'raw_cow',
      temperature: parseFloat((params.temperature as string) || '37.0'),
      imageUri: params.imageUri as string | undefined,
      inputMode: (params.inputMode as any) || 'manual',
      red: params.red ? parseFloat(params.red as string) : undefined,
      green: params.green ? parseFloat(params.green as string) : undefined,
      blue: params.blue ? parseFloat(params.blue as string) : undefined,
      source: params.source as string | undefined,
      notes: params.notes as string | undefined,
    });
  }, []);

  const handleShare = async () => {
    if (!result) return;
    try {
      const message = `[MilkGuard Quality Screening]\n` +
        `Sample: ${result.sampleId}\n` +
        `Type: ${result.milkType}\n` +
        `Risk: ${result.riskCategory.toUpperCase()} RISK (Confidence: ${(result.confidenceScore * 100).toFixed(0)}%)\n` +
        `Decolorization Index: ${result.colorData.decolorizationIndex.toFixed(3)}\n` +
        `Temp: ${result.temperature}°C\n` +
        `Notice: Preliminary optical screening estimate only.`;
      await Share.share({ message });
    } catch (e) {
      console.error(e);
    }
  };

  if (isAnalyzing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingTitle}>Processing Colorimetric Data</Text>
        <Text style={styles.loadingSubtitle}>
          Running OpenCV ROI extraction and Random Forest inference...
        </Text>
      </View>
    );
  }

  if (analysisError || !result) {
    return (
      <View style={styles.centerContainer}>
        <AlertTriangle size={56} color={Colors.risk.high} />
        <Text style={styles.errorTitle}>Analysis Encountered an Error</Text>
        <Text style={styles.errorSubtitle}>{analysisError || 'Could not complete classification.'}</Text>
        <Button
          title="Return to Dashboard"
          variant="primary"
          onPress={() => router.replace('/(tabs)/dashboard')}
          style={{ marginTop: 20 }}
        />
      </View>
    );
  }

  const { colorData, riskCategory, confidenceScore } = result;
  const rgbString = `rgb(${Math.round(colorData.red)}, ${Math.round(colorData.green)}, ${Math.round(colorData.blue)})`;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Risk Category Header Card */}
      <Card variant="elevated" style={styles.riskCard}>
        <View style={styles.riskHeader}>
          <Text style={styles.sampleIdText}>{result.sampleId}</Text>
          <Badge
            label={`${riskCategory.toUpperCase()} RISK`}
            variant="risk"
            riskLevel={riskCategory}
          />
        </View>

        <Text style={styles.riskTitle}>
          {riskCategory === 'low'
            ? 'Low Observed Indicator-Change Risk'
            : riskCategory === 'moderate'
            ? 'Moderate Observed Indicator-Change Risk'
            : riskCategory === 'high'
            ? 'High Observed Indicator-Change Risk'
            : 'Inconclusive Optical Reading'}
        </Text>

        <Text style={styles.riskExplanation}>
          {riskCategory === 'low'
            ? 'Methylene blue dye remains predominantly oxidized. Optical reduction kinetics suggest stable microbial activity under current test conditions.'
            : riskCategory === 'moderate'
            ? 'Intermediate chromatic decolorization observed. Sample exhibits moderate dye reduction, warranting prompt refrigeration or secondary testing.'
            : riskCategory === 'high'
            ? 'Rapid decolorization to pale cream observed. Substantial microbial metabolic reduction activity suspected. Recommend rejection or laboratory culture.'
            : 'Colorimetric readings deviate from the expected MBRT reduction manifold or camera saturation occurred. Recalibration recommended.'}
        </Text>

        <View style={styles.confidenceBarContainer}>
          <View style={styles.confidenceRow}>
            <Text style={styles.confidenceLabel}>Model Confidence Score:</Text>
            <Text style={styles.confidenceVal}>{(confidenceScore * 100).toFixed(1)}%</Text>
          </View>
          <View style={styles.progressBg}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, confidenceScore * 100)}%`,
                  backgroundColor:
                    riskCategory === 'low'
                      ? Colors.risk.low
                      : riskCategory === 'moderate'
                      ? Colors.risk.moderate
                      : Colors.risk.high,
                },
              ]}
            />
          </View>
        </View>
      </Card>

      {/* Mandatory Scientific Disclaimer */}
      <DisclaimerBanner />

      {/* Captured Image Preview if exists */}
      {result.imageUri && (
        <Card variant="elevated" style={styles.imageCard}>
          <Text style={styles.sectionHeader}>Optical Cuvette Capture</Text>
          <Image source={{ uri: result.imageUri }} style={styles.sampleThumb} />
        </Card>
      )}

      {/* Colorimetric Metrics Card */}
      <Card variant="elevated" style={styles.metricsCard}>
        <Text style={styles.sectionHeader}>Optical Colorimetry Profile</Text>

        {/* Color Swatch */}
        <View style={styles.swatchRow}>
          <View style={[styles.swatchBox, { backgroundColor: rgbString }]} />
          <View style={styles.swatchInfo}>
            <Text style={styles.swatchTitle}>Measured Chromaticity</Text>
            <Text style={styles.swatchSub}>RGB: ({Math.round(colorData.red)}, {Math.round(colorData.green)}, {Math.round(colorData.blue)})</Text>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>Decolorization Index</Text>
            <Text style={styles.metricItemVal}>{colorData.decolorizationIndex.toFixed(3)}</Text>
            <Text style={styles.metricItemSub}>Target: 0.0 (Blue) → 1.0 (Reduced)</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>Blue / Red Ratio</Text>
            <Text style={styles.metricItemVal}>{colorData.blueRedRatio.toFixed(2)}</Text>
            <Text style={styles.metricItemSub}>B / (R + ε)</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>Hue / Saturation</Text>
            <Text style={styles.metricItemVal}>{colorData.hue.toFixed(1)}° / {(colorData.saturation * 100).toFixed(0)}%</Text>
            <Text style={styles.metricItemSub}>HSV Color Space</Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricItemLabel}>Incubation Temp</Text>
            <Text style={styles.metricItemVal}>{result.temperature}°C</Text>
            <Text style={styles.metricItemSub}>Standard MBRT 37°C</Text>
          </View>
        </View>
      </Card>

      {/* Model & Traceability Dossier */}
      <Card variant="outlined" style={styles.modelCard}>
        <View style={styles.cardHeaderRow}>
          <Cpu size={16} color={Colors.primary} />
          <Text style={styles.modelHeaderTitle}>Traceability & Model Information</Text>
        </View>
        <Text style={styles.modelDetailText}>
          Algorithm: {result.modelInfo.algorithm} ({result.modelInfo.modelName})
        </Text>
        <Text style={styles.modelDetailText}>
          Milk Type: {result.milkType.replace('_', ' ').toUpperCase()}
        </Text>
        <Text style={styles.modelDetailText}>
          Calibration Status: {result.isCalibrated ? 'Verified Reference Baseline' : 'Factory Default'}
        </Text>
        {result.source && (
          <Text style={styles.modelDetailText}>Source: {result.source}</Text>
        )}
        {result.notes && (
          <Text style={styles.modelDetailText}>Notes: {result.notes}</Text>
        )}
      </Card>

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <Button
          title="Share Report"
          variant="outline"
          size="md"
          icon={<Share2 size={18} color={Colors.primary} />}
          onPress={handleShare}
          style={{ flex: 1, marginRight: 8 }}
        />
        <Button
          title="Done"
          variant="primary"
          size="md"
          icon={<Home size={18} color="#FFFFFF" />}
          onPress={() => router.replace('/(tabs)/dashboard')}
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
  loadingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 16,
  },
  loadingSubtitle: {
    fontSize: 13,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 280,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.risk.high,
    marginTop: 14,
  },
  errorSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 6,
    textAlign: 'center',
  },
  riskCard: {
    marginBottom: 12,
    padding: 16,
  },
  riskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sampleIdText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.secondary,
  },
  riskTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  riskExplanation: {
    fontSize: 13,
    color: Colors.text.secondary,
    lineHeight: 19,
    marginBottom: 14,
  },
  confidenceBarContainer: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 10,
  },
  confidenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  confidenceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  confidenceVal: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  progressBg: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  imageCard: {
    marginBottom: 12,
    padding: 14,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 10,
  },
  sampleThumb: {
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
    marginBottom: 14,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  swatchBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginRight: 12,
  },
  swatchInfo: {
    flex: 1,
  },
  swatchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  swatchSub: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  metricItem: {
    width: '48%',
    marginHorizontal: '1%',
    marginVertical: 4,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricItemLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  metricItemVal: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
    marginVertical: 2,
  },
  metricItemSub: {
    fontSize: 10,
    color: Colors.text.muted,
  },
  modelCard: {
    marginBottom: 16,
    padding: 14,
    backgroundColor: '#F8FAFC',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  modelHeaderTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 6,
  },
  modelDetailText: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginBottom: 3,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
});
