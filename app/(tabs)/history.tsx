import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Search,
  Filter,
  SlidersHorizontal,
  ChevronRight,
  Calendar,
  Thermometer,
  Layers,
  Inbox,
} from 'lucide-react-native';
import { useApp } from '@/context/AppContext';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SampleAnalysisResult, RiskLevel } from '@/types/sample';

const RISK_FILTERS: Array<{ key: string; label: string }> = [
  { key: 'all', label: 'All Risks' },
  { key: 'low', label: 'Low Risk' },
  { key: 'moderate', label: 'Moderate' },
  { key: 'high', label: 'High Risk' },
  { key: 'inconclusive', label: 'Inconclusive' },
];

export default function SampleHistoryScreen() {
  const router = useRouter();
  const { samples } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRisk, setSelectedRisk] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const filteredSamples = useMemo(() => {
    return samples
      .filter((s) => {
        // Risk Filter
        if (selectedRisk !== 'all' && s.riskCategory !== selectedRisk) {
          return false;
        }
        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchId = s.sampleId.toLowerCase().includes(q);
          const matchType = s.milkType.toLowerCase().includes(q);
          const matchNotes = s.notes?.toLowerCase().includes(q);
          const matchSource = s.source?.toLowerCase().includes(q);
          return matchId || matchType || matchNotes || matchSource;
        }
        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return sortBy === 'newest' ? timeB - timeA : timeA - timeB;
      });
  }, [samples, selectedRisk, searchQuery, sortBy]);

  const renderSampleItem = ({ item }: { item: SampleAnalysisResult }) => {
    const rgbStr = `rgb(${Math.round(item.colorData.red)}, ${Math.round(item.colorData.green)}, ${Math.round(item.colorData.blue)})`;
    const dateFormatted = new Date(item.timestamp).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => router.push(`/sample/${item.sampleId}`)}
      >
        <Card variant="elevated" style={styles.sampleCard}>
          <View style={styles.cardTop}>
            <View style={styles.idGroup}>
              <View style={[styles.colorDot, { backgroundColor: rgbStr }]} />
              <Text style={styles.sampleId}>{item.sampleId}</Text>
            </View>
            <Badge
              label={`${item.riskCategory.toUpperCase()}`}
              variant="risk"
              riskLevel={item.riskCategory}
              size="sm"
            />
          </View>

          <View style={styles.cardMid}>
            <Text style={styles.milkType}>
              {item.milkType.replace('_', ' ').toUpperCase()}
            </Text>
            <Text style={styles.decolorization}>
              Decolorization Index: {item.colorData.decolorizationIndex.toFixed(3)}
            </Text>
          </View>

          <View style={styles.cardBottom}>
            <View style={styles.metaRow}>
              <Calendar size={13} color={Colors.text.muted} style={{ marginRight: 4 }} />
              <Text style={styles.metaText}>{dateFormatted}</Text>
              <Text style={styles.metaDivider}>•</Text>
              <Thermometer size={13} color={Colors.text.muted} style={{ marginRight: 4 }} />
              <Text style={styles.metaText}>{item.temperature}°C</Text>
            </View>
            <ChevronRight size={18} color={Colors.text.muted} />
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Search size={18} color={Colors.text.muted} style={styles.searchIcon} />
          <TextInput
            placeholder="Search by ID, milk type, or source..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* Filter Horizontal Scroll */}
      <View style={styles.filterSection}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={RISK_FILTERS}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedRisk === item.key ? styles.filterChipActive : null,
              ]}
              onPress={() => setSelectedRisk(item.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedRisk === item.key ? styles.filterChipTextActive : null,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Sample List */}
      <FlatList
        data={filteredSamples}
        renderItem={renderSampleItem}
        keyExtractor={(item) => item.sampleId}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Inbox size={48} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Sample Records Found</Text>
            <Text style={styles.emptySub}>
              {searchQuery || selectedRisk !== 'all'
                ? 'Try adjusting your search criteria or risk filters.'
                : 'Start a new analysis from the dashboard to log your first sample.'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text.primary,
  },
  filterSection: {
    paddingBottom: 8,
  },
  filterList: {
    paddingHorizontal: 16,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 9999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  sampleCard: {
    marginBottom: 10,
    padding: 14,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  idGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  sampleId: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  cardMid: {
    marginBottom: 10,
  },
  milkType: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text.secondary,
    letterSpacing: 0.3,
  },
  decolorization: {
    fontSize: 12,
    color: Colors.primaryDark,
    marginTop: 2,
    fontWeight: '500',
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#F1F5F9',
    paddingTop: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  metaDivider: {
    fontSize: 11,
    color: Colors.text.muted,
    marginHorizontal: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
    marginTop: 14,
  },
  emptySub: {
    fontSize: 13,
    color: Colors.text.muted,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
});
