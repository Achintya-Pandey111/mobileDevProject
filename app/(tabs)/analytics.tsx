import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Calendar,
  Layers,
  Thermometer,
} from 'lucide-react-native';
import { useApp } from '@/context/AppContext';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { ResponsiveBarChart } from '@/components/charts/ResponsiveBarChart';
import { ResponsiveLineChart } from '@/components/charts/ResponsiveLineChart';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';

export default function AnalyticsScreen() {
  const { samples } = useApp();
  const [period, setPeriod] = useState<'7d' | '30d' | 'all'>('7d');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  // Compute Risk Distribution
  const riskCounts = useMemo(() => {
    const counts = { low: 0, moderate: 0, high: 0, inconclusive: 0 };
    samples.forEach((s) => {
      if (counts[s.riskCategory] !== undefined) {
        counts[s.riskCategory]++;
      }
    });
    return counts;
  }, [samples]);

  // Compute Milk Type Distribution
  const milkTypeData = useMemo(() => {
    const counts: Record<string, number> = {};
    samples.forEach((s) => {
      const label = s.milkType.replace('_', ' ').toUpperCase();
      counts[label] = (counts[label] || 0) + 1;
    });
    return Object.entries(counts).map(([label, value]) => ({
      label: label.slice(0, 8),
      value,
      color: Colors.secondaryDark,
    }));
  }, [samples]);

  // Recent Decolorization Kinetics Line Data
  const decolorizationTrend = useMemo(() => {
    const sorted = [...samples].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    const slice = sorted.slice(-7);
    return slice.map((s, idx) => ({
      label: `#${idx + 1}`,
      value: s.colorData.decolorizationIndex,
    }));
  }, [samples]);

  const riskBarData = [
    { label: 'Low', value: riskCounts.low, color: Colors.risk.low },
    { label: 'Moderate', value: riskCounts.moderate, color: Colors.risk.moderate },
    { label: 'High', value: riskCounts.high, color: Colors.risk.high },
    { label: 'Inconcl.', value: riskCounts.inconclusive, color: Colors.risk.inconclusive },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
      }
    >
      {/* Period Filter Tabs */}
      <View style={styles.periodRow}>
        <TouchableOpacity
          style={[styles.periodBtn, period === '7d' ? styles.periodBtnActive : null]}
          onPress={() => setPeriod('7d')}
        >
          <Text style={[styles.periodText, period === '7d' ? styles.periodTextActive : null]}>
            Last 7 Days
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodBtn, period === '30d' ? styles.periodBtnActive : null]}
          onPress={() => setPeriod('30d')}
        >
          <Text style={[styles.periodText, period === '30d' ? styles.periodTextActive : null]}>
            Last 30 Days
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.periodBtn, period === 'all' ? styles.periodBtnActive : null]}
          onPress={() => setPeriod('all')}
        >
          <Text style={[styles.periodText, period === 'all' ? styles.periodTextActive : null]}>
            All History
          </Text>
        </TouchableOpacity>
      </View>

      <DisclaimerBanner compact />

      {/* Risk Distribution Chart */}
      <Card variant="elevated" style={styles.chartCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <PieChart size={18} color={Colors.primary} />
            <Text style={styles.cardTitle}>Sample Risk Distribution</Text>
          </View>
          <Text style={styles.cardSubtitle}>{samples.length} total samples</Text>
        </View>
        <ResponsiveBarChart data={riskBarData} height={190} />
      </Card>

      {/* Optical Decolorization Kinetics Trend */}
      <Card variant="elevated" style={styles.chartCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <TrendingUp size={18} color={Colors.secondaryDark} />
            <Text style={styles.cardTitle}>Decolorization Index Trend</Text>
          </View>
          <Text style={styles.cardSubtitle}>0.0 (Blue) → 1.0 (Reduced)</Text>
        </View>
        <ResponsiveLineChart
          data={decolorizationTrend}
          height={180}
          unit=""
        />
      </Card>

      {/* Milk Types Analyzed */}
      {milkTypeData.length > 0 && (
        <Card variant="elevated" style={styles.chartCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <Layers size={18} color="#D97706" />
              <Text style={styles.cardTitle}>Samples by Milk Type</Text>
            </View>
          </View>
          <ResponsiveBarChart data={milkTypeData} height={180} />
        </Card>
      )}

      {/* Summary Statistical Overview */}
      <Card variant="outlined" style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Analytical Summary</Text>
        <Text style={styles.summaryText}>
          • Low Risk Proportion:{' '}
          {samples.length > 0
            ? `${((riskCounts.low / samples.length) * 100).toFixed(1)}%`
            : 'N/A'}
        </Text>
        <Text style={styles.summaryText}>
          • Mean Sample Temperature:{' '}
          {samples.length > 0
            ? `${(samples.reduce((acc, s) => acc + s.temperature, 0) / samples.length).toFixed(1)}°C`
            : '37.0°C'}
        </Text>
        <Text style={styles.summaryText}>
          • Rapidly Reduced (High Risk): {riskCounts.high} samples
        </Text>
      </Card>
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
  periodRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 4,
    marginBottom: 12,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  periodText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text.muted,
  },
  periodTextActive: {
    color: Colors.text.primary,
  },
  chartCard: {
    marginBottom: 14,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 8,
  },
  cardSubtitle: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  summaryCard: {
    padding: 14,
    backgroundColor: '#F8FAFC',
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
});
