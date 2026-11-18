import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  PlusCircle,
  Cpu,
  Sliders,
  Package,
  CheckCircle2,
  AlertTriangle,
  History,
  Activity,
  ChevronRight,
  Wifi,
  Sparkles,
} from 'lucide-react-native';
import { useApp } from '@/context/AppContext';
import { useHardware } from '@/context/HardwareContext';
import { useCalibration } from '@/context/CalibrationContext';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';

export default function DashboardScreen() {
  const router = useRouter();
  const { samples, isLoadingSamples } = useApp();
  const { device, isSimulating } = useHardware();
  const { isCalibrationValid } = useCalibration();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const totalSamples = samples.length;
  const lowRiskCount = samples.filter((s) => s.riskCategory === 'low').length;
  const modRiskCount = samples.filter((s) => s.riskCategory === 'moderate').length;
  const highRiskCount = samples.filter((s) => s.riskCategory === 'high').length;
  const latestSample = samples[0];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
      }
    >
      {/* Top Banner / Operator Status */}
      <View style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.heroGreeting}>Milk Microbiological Screening</Text>
            <Text style={styles.heroTitle}>Rapid Optical MBRT Lab</Text>
          </View>
          <View style={styles.statusPills}>
            <View
              style={[
                styles.livePill,
                { backgroundColor: device.isConnected ? '#065F46' : '#7F1D1D' },
              ]}
            >
              <Wifi size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
              <Text style={styles.livePillText}>
                {isSimulating ? 'SIM SENSOR' : device.isConnected ? 'ESP32 ONLINE' : 'OFFLINE'}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Start Action Bar */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.quickStartBtn}
          onPress={() => router.push('/sample/new')}
        >
          <View style={styles.quickStartLeft}>
            <View style={styles.quickStartIconCircle}>
              <PlusCircle size={24} color="#0F172A" />
            </View>
            <View>
              <Text style={styles.quickStartTitle}>Start New Analysis</Text>
              <Text style={styles.quickStartSubtitle}>Camera chamber or IoT sensor</Text>
            </View>
          </View>
          <ChevronRight size={20} color="#0F172A" />
        </TouchableOpacity>
      </View>

      {/* Scientific Disclaimer */}
      <DisclaimerBanner compact />

      {/* Metrics Row */}
      <View style={styles.metricsGrid}>
        <Card variant="elevated" style={styles.metricCard}>
          <Text style={styles.metricLabel}>Total Tested</Text>
          <Text style={styles.metricVal}>{totalSamples}</Text>
          <Text style={styles.metricSub}>Recorded tests</Text>
        </Card>
        <Card variant="elevated" style={styles.metricCard}>
          <Text style={styles.metricLabel}>Low Risk</Text>
          <Text style={[styles.metricVal, { color: Colors.risk.low }]}>{lowRiskCount}</Text>
          <Text style={styles.metricSub}>Normal stability</Text>
        </Card>
        <Card variant="elevated" style={styles.metricCard}>
          <Text style={styles.metricLabel}>Moderate Risk</Text>
          <Text style={[styles.metricVal, { color: Colors.risk.moderate }]}>{modRiskCount}</Text>
          <Text style={styles.metricSub}>Partial reduction</Text>
        </Card>
        <Card variant="elevated" style={styles.metricCard}>
          <Text style={styles.metricLabel}>High Risk</Text>
          <Text style={[styles.metricVal, { color: Colors.risk.high }]}>{highRiskCount}</Text>
          <Text style={styles.metricSub}>Rapid decolorized</Text>
        </Card>
      </View>

      {/* System Status & Calibration Card */}
      <Card variant="outlined" style={styles.statusCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Activity size={18} color={Colors.primary} />
            <Text style={styles.cardHeaderTitle}>Instrument Readiness</Text>
          </View>
          <Badge
            label={isCalibrationValid ? 'Calibrated' : 'Needs Cal.'}
            variant={isCalibrationValid ? 'teal' : 'neutral'}
          />
        </View>

        <View style={styles.statusRow}>
          <View style={styles.statusItem}>
            <Text style={styles.statusItemLabel}>Optical Reference</Text>
            <Text style={styles.statusItemValue}>
              {isCalibrationValid ? 'Standard Blank Active' : 'Uncalibrated baseline'}
            </Text>
          </View>
          <Button
            title="Calibrate"
            variant="outline"
            size="sm"
            onPress={() => router.push('/calibration')}
          />
        </View>
      </Card>

      {/* Latest Analysis Card */}
      {latestSample ? (
        <Card variant="elevated" style={styles.latestCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <Sparkles size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Latest Sample Result</Text>
            </View>
            <Badge
              label={latestSample.riskCategory.toUpperCase() + ' RISK'}
              variant="risk"
              riskLevel={latestSample.riskCategory}
            />
          </View>

          <View style={styles.latestBody}>
            <View>
              <Text style={styles.latestId}>{latestSample.sampleId}</Text>
              <Text style={styles.latestMeta}>
                {latestSample.milkType.replace('_', ' ').toUpperCase()} • {latestSample.temperature}°C
              </Text>
              <Text style={styles.latestTime}>
                Decolorization Index: {latestSample.colorData.decolorizationIndex.toFixed(3)}
              </Text>
            </View>
            <Button
              title="View Dossier"
              variant="secondary"
              size="sm"
              onPress={() => router.push(`/sample/${latestSample.sampleId}`)}
            />
          </View>
        </Card>
      ) : null}

      {/* Quick Navigation Hub */}
      <Text style={styles.sectionHeader}>Laboratory Modules</Text>
      <View style={styles.modulesGrid}>
        <TouchableOpacity
          style={styles.moduleBtn}
          onPress={() => router.push('/hardware')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: '#E0F2FE' }]}>
            <Cpu size={22} color="#0284C7" />
          </View>
          <Text style={styles.moduleTitle}>IoT Telemetry</Text>
          <Text style={styles.moduleDesc}>ESP32 & Sensors</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.moduleBtn}
          onPress={() => router.push('/calibration')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: '#CCFBF1' }]}>
            <Sliders size={22} color="#0D9488" />
          </View>
          <Text style={styles.moduleTitle}>Calibration</Text>
          <Text style={styles.moduleDesc}>White Reference</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.moduleBtn}
          onPress={() => router.push('/packaging')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: '#FEF3C7' }]}>
            <Package size={22} color="#D97706" />
          </View>
          <Text style={styles.moduleTitle}>Smart Packaging</Text>
          <Text style={styles.moduleDesc}>Tag Color Tracking</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.moduleBtn}
          onPress={() => router.push('/(tabs)/history')}
        >
          <View style={[styles.moduleIcon, { backgroundColor: '#F1F5F9' }]}>
            <History size={22} color="#475569" />
          </View>
          <Text style={styles.moduleTitle}>All History</Text>
          <Text style={styles.moduleDesc}>{totalSamples} records</Text>
        </TouchableOpacity>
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
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
  },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  heroGreeting: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    marginTop: 2,
  },
  statusPills: {
    flexDirection: 'row',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  livePillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  quickStartBtn: {
    backgroundColor: '#14B8A6',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  quickStartLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickStartIconCircle: {
    backgroundColor: '#FFFFFF',
    padding: 6,
    borderRadius: 20,
    marginRight: 12,
  },
  quickStartTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '700',
  },
  quickStartSubtitle: {
    color: '#134E4A',
    fontSize: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
    marginVertical: 6,
  },
  metricCard: {
    width: '48%',
    marginHorizontal: '1%',
    marginVertical: 4,
    padding: 12,
  },
  metricLabel: {
    fontSize: 11,
    color: Colors.text.secondary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  metricVal: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text.primary,
    marginVertical: 2,
  },
  metricSub: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  statusCard: {
    marginVertical: 8,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 8,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusItem: {
    flex: 1,
  },
  statusItemLabel: {
    fontSize: 12,
    color: Colors.text.muted,
  },
  statusItemValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text.primary,
    marginTop: 2,
  },
  latestCard: {
    marginVertical: 8,
    padding: 14,
  },
  latestBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  latestId: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  latestMeta: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginVertical: 2,
  },
  latestTime: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 14,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moduleBtn: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  moduleIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  moduleTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  moduleDesc: {
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
});
