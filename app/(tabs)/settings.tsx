import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Settings,
  Server,
  Wifi,
  Bell,
  Trash2,
  Info,
  RotateCcw,
  ShieldAlert,
  ExternalLink,
  CheckCircle2,
  FileDown,
} from 'lucide-react-native';
import { useApp } from '@/context/AppContext';
import { useHardware } from '@/context/HardwareContext';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import sampleService from '@/services/sampleService';
import apiClient from '@/services/api';

export default function SettingsScreen() {
  const router = useRouter();
  const { backendUrl, setBackendUrl, samples, resetOnboarding } = useApp();
  const { isSimulating, setIsSimulating } = useHardware();

  const [inputUrl, setInputUrl] = useState(backendUrl);
  const [isPinging, setIsPinging] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleSaveUrl = async () => {
    let formatted = inputUrl.trim();
    if (!formatted.startsWith('http://') && !formatted.startsWith('https://')) {
      formatted = 'http://' + formatted;
    }
    await setBackendUrl(formatted);
    apiClient.setBaseUrl(formatted);
    Alert.alert('Configuration Saved', `Backend base URL set to: ${formatted}`);
  };

  const handleTestConnection = async () => {
    setIsPinging(true);
    try {
      apiClient.setBaseUrl(inputUrl);
      const res = await sampleService.checkHealth();
      Alert.alert(
        'Backend Connected!',
        `Service: ${res.service || 'MilkGuard API'}\nStatus: ${res.status}\nML Ready: True`
      );
    } catch (e: any) {
      Alert.alert(
        'Connection Failed',
        `Could not reach ${inputUrl}.\n\n` +
          `• For Android Emulator use: http://10.0.2.2:8000\n` +
          `• For Physical Phone use: http://<LAN_IP>:8000 (Same Wi-Fi)`
      );
    } finally {
      setIsPinging(false);
    }
  };

  const handleExportData = async () => {
    if (samples.length === 0) {
      Alert.alert('No Data', 'There are no sample records to export.');
      return;
    }
    try {
      const json = JSON.stringify(samples, null, 2);
      await Share.share({
        title: 'MilkGuard Sample Records Export',
        message: json,
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetApp = () => {
    Alert.alert(
      'Reset Onboarding & Walkthrough',
      'This will show the welcome onboarding screen on next application startup.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: async () => {
            await resetOnboarding();
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Backend API Configuration */}
      <Card variant="elevated" style={styles.card}>
        <View style={styles.cardHeader}>
          <Server size={18} color={Colors.primary} />
          <Text style={styles.cardTitle}>Backend Server Configuration</Text>
        </View>
        <Text style={styles.cardDesc}>
          Configure the FastAPI host address for REST inference and sample persistence.
        </Text>

        <Input
          label="FastAPI Host URL"
          value={inputUrl}
          onChangeText={setInputUrl}
          placeholder="http://10.0.2.2:8000"
          autoCapitalize="none"
        />

        {/* Quick presets */}
        <View style={styles.presetsRow}>
          <TouchableOpacity
            style={styles.presetChip}
            onPress={() => setInputUrl('http://10.0.2.2:8000')}
          >
            <Text style={styles.presetText}>Android Emulator (10.0.2.2)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.presetChip}
            onPress={() => setInputUrl('http://localhost:8000')}
          >
            <Text style={styles.presetText}>Localhost (8000)</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <Button
            title={isPinging ? 'Pinging...' : 'Ping Test'}
            variant="outline"
            size="sm"
            onPress={handleTestConnection}
            loading={isPinging}
            style={{ flex: 1, marginRight: 8 }}
          />
          <Button
            title="Save URL"
            variant="primary"
            size="sm"
            onPress={handleSaveUrl}
            style={{ flex: 1, marginLeft: 8 }}
          />
        </View>
      </Card>

      {/* Hardware / Simulation Preferences */}
      <Card variant="elevated" style={styles.card}>
        <View style={styles.cardHeader}>
          <Wifi size={18} color={Colors.primary} />
          <Text style={styles.cardTitle}>Hardware & Simulation</Text>
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleLabel}>Virtual Hardware Simulation</Text>
            <Text style={styles.toggleSub}>
              Generate synthetic multi-spectral telemetry when physical ESP32 is absent.
            </Text>
          </View>
          <Switch
            value={isSimulating}
            onValueChange={setIsSimulating}
            trackColor={{ false: '#CBD5E1', true: Colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      {/* Notifications */}
      <Card variant="elevated" style={styles.card}>
        <View style={styles.cardHeader}>
          <Bell size={18} color={Colors.primary} />
          <Text style={styles.cardTitle}>Notification Preferences</Text>
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleLabel}>Incubation Timers & Alerts</Text>
            <Text style={styles.toggleSub}>
              Notify when standard 37°C incubation check milestones (15m, 30m, 1h) elapse.
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#CBD5E1', true: Colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      {/* Data Management */}
      <Card variant="elevated" style={styles.card}>
        <View style={styles.cardHeader}>
          <FileDown size={18} color={Colors.primary} />
          <Text style={styles.cardTitle}>Data Management</Text>
        </View>

        <View style={styles.buttonRow}>
          <Button
            title={`Export Samples (${samples.length})`}
            variant="outline"
            size="sm"
            onPress={handleExportData}
            style={{ flex: 1, marginRight: 8 }}
          />
          <Button
            title="Reset Onboarding"
            variant="ghost"
            size="sm"
            icon={<RotateCcw size={16} color={Colors.text.secondary} />}
            onPress={handleResetApp}
            style={{ flex: 1, marginLeft: 8 }}
          />
        </View>
      </Card>

      <DisclaimerBanner />

      {/* App Information & Version */}
      <View style={styles.aboutSection}>
        <Text style={styles.appName}>MilkGuard Mobile Application</Text>
        <Text style={styles.appMeta}>Version 1.0.0 (Build 2026.11.29) • Expo SDK 52</Text>
        <Text style={styles.appCredits}>
          Developed for Rapid Dairy Quality Screening using React Native, OpenCV & Random Forest.
        </Text>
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
  card: {
    marginBottom: 14,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 8,
  },
  cardDesc: {
    fontSize: 12,
    color: Colors.text.secondary,
    lineHeight: 17,
    marginBottom: 12,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  presetChip: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  toggleTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  toggleSub: {
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  aboutSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  appName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  appMeta: {
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  appCredits: {
    fontSize: 11,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
    lineHeight: 16,
  },
});
