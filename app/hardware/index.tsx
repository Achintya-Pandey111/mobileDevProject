import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
} from 'react-native';
import {
  Cpu,
  Wifi,
  WifiOff,
  Thermometer,
  Eye,
  Sun,
  Activity,
  RefreshCw,
  Play,
  Pause,
  Sliders,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react-native';
import { useHardware } from '@/context/HardwareContext';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';

export default function HardwareScreen() {
  const {
    device,
    isSimulating,
    setIsSimulating,
    connectDevice,
    disconnectDevice,
    latestReading,
    refreshReading,
    isStreaming,
    setIsStreaming,
  } = useHardware();

  const [deviceIp, setDeviceIp] = useState(device.ipAddress);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshReading();
    setTimeout(() => setIsRefreshing(false), 400);
  };

  const handleConnect = async () => {
    if (!deviceIp.trim()) {
      Alert.alert('Invalid IP', 'Please specify a valid ESP32 Wi-Fi IP address.');
      return;
    }
    await connectDevice(deviceIp);
    Alert.alert('Connection Updated', `Bound hardware client to ${deviceIp}`);
  };

  const rgbColor = `rgb(${latestReading.red}, ${latestReading.green}, ${latestReading.blue})`;
  const di = 1.0 - (latestReading.blue / (latestReading.red + latestReading.green + latestReading.blue + 0.001));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Device Connection Status Card */}
      <Card variant="elevated" style={styles.deviceCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Cpu size={22} color={device.isConnected ? Colors.primary : Colors.risk.high} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.deviceName}>{device.name}</Text>
              <Text style={styles.deviceId}>ID: {device.deviceId} • {device.firmwareVersion}</Text>
            </View>
          </View>
          <Badge
            label={device.isConnected ? 'ONLINE' : 'OFFLINE'}
            variant={device.isConnected ? 'teal' : 'neutral'}
          />
        </View>

        <View style={styles.divider} />

        {/* Mode Toggle: Physical vs Simulation */}
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={styles.settingLabel}>Simulation Mode</Text>
            <Text style={styles.settingSub}>
              {isSimulating
                ? 'Emulating progressive MBRT reduction kinetics'
                : 'Streaming from physical ESP32 chamber over Wi-Fi'}
            </Text>
          </View>
          <Switch
            value={isSimulating}
            onValueChange={(val) => {
              setIsSimulating(val);
              if (val) {
                Alert.alert(
                  'Simulation Activated',
                  'Sensors are now generating synthetic optical telemetry. Physical hardware is disconnected.'
                );
              }
            }}
            trackColor={{ false: '#CBD5E1', true: Colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Live Stream Toggle */}
        <View style={styles.settingRow}>
          <View style={styles.settingTextCol}>
            <Text style={styles.settingLabel}>Live 2s Telemetry Stream</Text>
            <Text style={styles.settingSub}>
              {isStreaming ? 'Receiving continuous spectral stream' : 'Telemetry stream paused'}
            </Text>
          </View>
          <Switch
            value={isStreaming}
            onValueChange={setIsStreaming}
            trackColor={{ false: '#CBD5E1', true: Colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <DisclaimerBanner compact />

      {/* Live Telemetry Sensor Card */}
      <Card variant="elevated" style={styles.telemetryCard}>
        <View style={styles.telemetryHeader}>
          <View style={styles.cardHeaderLeft}>
            <Activity size={18} color={Colors.primary} />
            <Text style={styles.telemetryTitle}>Real-time Sensor Readings</Text>
          </View>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleManualRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw size={14} color={Colors.primary} />
            <Text style={styles.refreshText}>{isRefreshing ? 'Reading...' : 'Poll Now'}</Text>
          </TouchableOpacity>
        </View>

        {/* Live Color Swatch */}
        <View style={styles.liveSwatchRow}>
          <View style={[styles.liveSwatch, { backgroundColor: rgbColor }]} />
          <View style={styles.liveSwatchInfo}>
            <Text style={styles.swatchTitle}>Active Chamber Color</Text>
            <Text style={styles.swatchVal}>
              RGB: ({latestReading.red}, {latestReading.green}, {latestReading.blue})
            </Text>
            <Text style={styles.swatchSub}>
              Decolorization Index: {Math.max(0, Math.min(1, di)).toFixed(3)}
            </Text>
          </View>
        </View>

        {/* Telemetry Metrics Grid */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricBox}>
            <View style={styles.metricTop}>
              <Thermometer size={16} color={Colors.risk.high} />
              <Text style={styles.metricLabel}>Temperature</Text>
            </View>
            <Text style={styles.metricValue}>{latestReading.temperature}°C</Text>
            <Text style={styles.metricStatus}>Target 37.0°C</Text>
          </View>

          <View style={styles.metricBox}>
            <View style={styles.metricTop}>
              <Sun size={16} color="#D97706" />
              <Text style={styles.metricLabel}>Chamber Lux</Text>
            </View>
            <Text style={styles.metricValue}>{latestReading.lux} Lux</Text>
            <Text style={styles.metricStatus}>Illumination OK</Text>
          </View>

          <View style={styles.metricBox}>
            <View style={styles.metricTop}>
              <Eye size={16} color={Colors.secondaryDark} />
              <Text style={styles.metricLabel}>Clear Channel</Text>
            </View>
            <Text style={styles.metricValue}>{latestReading.clear}</Text>
            <Text style={styles.metricStatus}>Unfiltered optical</Text>
          </View>

          <View style={styles.metricBox}>
            <View style={styles.metricTop}>
              <Sliders size={16} color={Colors.primary} />
              <Text style={styles.metricLabel}>Color Temp</Text>
            </View>
            <Text style={styles.metricValue}>{latestReading.colorTemp} K</Text>
            <Text style={styles.metricStatus}>5500K Neutral</Text>
          </View>
        </View>
      </Card>

      {/* Hardware Configuration Card */}
      <Card variant="outlined" style={styles.configCard}>
        <Text style={styles.configTitle}>Physical ESP32 Wi-Fi Binding</Text>
        <Text style={styles.configSub}>
          Connect an ESP32 microcontroller broadcasting on your local subnet:
        </Text>

        <View style={styles.ipRow}>
          <TextInput
            placeholder="192.168.1.105"
            placeholderTextColor="#94A3B8"
            value={deviceIp}
            onChangeText={setDeviceIp}
            style={styles.ipInput}
          />
          <Button
            title="Update IP"
            variant="primary"
            size="sm"
            onPress={handleConnect}
          />
        </View>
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
  deviceCard: {
    marginBottom: 12,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  deviceId: {
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 14,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  settingTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  settingSub: {
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  telemetryCard: {
    marginBottom: 14,
    padding: 16,
  },
  telemetryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  telemetryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
    marginLeft: 8,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(13, 148, 136, 0.08)',
    borderRadius: 6,
  },
  refreshText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
    marginLeft: 4,
  },
  liveSwatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  liveSwatch: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  liveSwatchInfo: {
    flex: 1,
  },
  swatchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  swatchVal: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  swatchSub: {
    fontSize: 11,
    color: Colors.primaryDark,
    fontWeight: '600',
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  metricBox: {
    width: '48%',
    marginHorizontal: '1%',
    marginVertical: 4,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: Colors.text.secondary,
    fontWeight: '600',
    marginLeft: 4,
  },
  metricValue: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text.primary,
    marginVertical: 2,
  },
  metricStatus: {
    fontSize: 10,
    color: Colors.text.muted,
  },
  configCard: {
    padding: 14,
    backgroundColor: '#F8FAFC',
    marginBottom: 20,
  },
  configTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  configSub: {
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
    marginBottom: 10,
  },
  ipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ipInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: Colors.text.primary,
    marginRight: 8,
  },
});
