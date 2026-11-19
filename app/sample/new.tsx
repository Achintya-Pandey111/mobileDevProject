import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Camera,
  Image as ImageIcon,
  Cpu,
  Sliders,
  Calendar,
  Thermometer,
  Layers,
  FileText,
  AlertCircle,
  Sparkles,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '@/constants/Colors';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import { useHardware } from '@/context/HardwareContext';
import { MilkType } from '@/types/sample';

const MILK_TYPES: Array<{ key: MilkType; label: string; desc: string }> = [
  { key: 'raw_cow', label: 'Raw Cow Milk', desc: 'Unpasteurized bulk or herd milk' },
  { key: 'raw_buffalo', label: 'Raw Buffalo Milk', desc: 'Higher fat solids, raw intake' },
  { key: 'pasteurized_toned', label: 'Pasteurized Toned', desc: 'Standardized commercial 3.0% fat' },
  { key: 'pasteurized_full_cream', label: 'Pasteurized Full Cream', desc: 'Commercial 6.0% fat milk' },
  { key: 'experimental_dairy', label: 'Experimental Dairy', desc: 'Fermented or processed research sample' },
];

export default function NewSampleScreen() {
  const router = useRouter();
  const { latestReading, isSimulating } = useHardware();

  // Generate unique Sample ID
  const defaultSampleId = `MG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [sampleId, setSampleId] = useState(defaultSampleId);
  const [milkType, setMilkType] = useState<MilkType>('raw_cow');
  const [temperature, setTemperature] = useState('37.0');
  const [source, setSource] = useState('Chamber Line #1');
  const [notes, setNotes] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'camera' | 'gallery' | 'iot' | 'manual'>('camera');

  // Manual Color inputs
  const [manualR, setManualR] = useState('80');
  const [manualG, setManualG] = useState('130');
  const [manualB, setManualB] = useState('210');

  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);

  const handlePickFromGallery = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Please allow gallery access to upload milk sample images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets[0].uri) {
        setSelectedImageUri(result.assets[0].uri);
        setSelectedMethod('gallery');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to pick image from gallery.');
    }
  };

  const handleProceed = () => {
    const tempNum = parseFloat(temperature);
    if (isNaN(tempNum) || tempNum < 0 || tempNum > 60) {
      Alert.alert('Invalid Temperature', 'Incubation temperature must be between 0°C and 60°C.');
      return;
    }

    if (selectedMethod === 'camera') {
      router.push({
        pathname: '/sample/camera',
        params: {
          sampleId,
          milkType,
          temperature,
          source,
          notes,
        },
      });
    } else if (selectedMethod === 'gallery') {
      if (!selectedImageUri) {
        Alert.alert('No Image', 'Please choose an image from your gallery first.');
        return;
      }
      router.push({
        pathname: '/sample/result',
        params: {
          sampleId,
          milkType,
          temperature,
          source,
          notes,
          imageUri: selectedImageUri,
          inputMode: 'gallery',
        },
      });
    } else if (selectedMethod === 'iot') {
      router.push({
        pathname: '/sample/result',
        params: {
          sampleId,
          milkType,
          temperature: latestReading.temperature.toString(),
          source: isSimulating ? 'ESP32 (Simulated)' : 'ESP32 Chamber Sensor',
          notes: notes || 'Direct optical sensor transmission',
          red: latestReading.red.toString(),
          green: latestReading.green.toString(),
          blue: latestReading.blue.toString(),
          inputMode: 'iot',
        },
      });
    } else {
      // Manual
      router.push({
        pathname: '/sample/result',
        params: {
          sampleId,
          milkType,
          temperature,
          source,
          notes,
          red: manualR,
          green: manualG,
          blue: manualB,
          inputMode: 'manual',
        },
      });
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <DisclaimerBanner compact />

      {/* Basic Metadata */}
      <Card variant="elevated" style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Sample Metadata</Text>
        <Input
          label="Sample Identification Code"
          value={sampleId}
          onChangeText={setSampleId}
          placeholder="e.g. MG-20261129-001"
        />

        <Text style={styles.inputLabel}>Milk Classification</Text>
        <View style={styles.milkTypeGrid}>
          {MILK_TYPES.map((type) => (
            <TouchableOpacity
              key={type.key}
              style={[
                styles.milkTypeOption,
                milkType === type.key ? styles.milkTypeOptionActive : null,
              ]}
              onPress={() => setMilkType(type.key)}
            >
              <Text
                style={[
                  styles.milkTypeOptionText,
                  milkType === type.key ? styles.milkTypeOptionTextActive : null,
                ]}
              >
                {type.label}
              </Text>
              <Text style={styles.milkTypeOptionSub}>{type.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.rowInputs}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Input
              label="Incubation Temp (°C)"
              value={temperature}
              onChangeText={setTemperature}
              keyboardType="numeric"
              placeholder="37.0"
            />
          </View>
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Input
              label="Sample Source"
              value={source}
              onChangeText={setSource}
              placeholder="e.g. Tanker #4"
            />
          </View>
        </View>

        <Input
          label="Operator Notes (Optional)"
          value={notes}
          onChangeText={setNotes}
          placeholder="Incubation time, batch details..."
        />
      </Card>

      {/* Analysis Mode Selector */}
      <Card variant="elevated" style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Optical Acquisition Mode</Text>
        <View style={styles.methodList}>
          <TouchableOpacity
            style={[
              styles.methodItem,
              selectedMethod === 'camera' ? styles.methodItemActive : null,
            ]}
            onPress={() => setSelectedMethod('camera')}
          >
            <View style={[styles.methodIcon, { backgroundColor: '#E0F2FE' }]}>
              <Camera size={22} color="#0284C7" />
            </View>
            <View style={styles.methodInfo}>
              <Text style={styles.methodTitle}>Camera Chamber Capture</Text>
              <Text style={styles.methodDesc}>Controlled optical sample chamber / cuvette</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.methodItem,
              selectedMethod === 'gallery' ? styles.methodItemActive : null,
            ]}
            onPress={() => {
              setSelectedMethod('gallery');
              handlePickFromGallery();
            }}
          >
            <View style={[styles.methodIcon, { backgroundColor: '#F3E8FF' }]}>
              <ImageIcon size={22} color="#7E22CE" />
            </View>
            <View style={styles.methodInfo}>
              <Text style={styles.methodTitle}>Gallery Cuvette Image</Text>
              <Text style={styles.methodDesc}>
                {selectedImageUri ? 'Image selected (Tap to change)' : 'Select image from device storage'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.methodItem,
              selectedMethod === 'iot' ? styles.methodItemActive : null,
            ]}
            onPress={() => setSelectedMethod('iot')}
          >
            <View style={[styles.methodIcon, { backgroundColor: '#CCFBF1' }]}>
              <Cpu size={22} color="#0D9488" />
            </View>
            <View style={styles.methodInfo}>
              <Text style={styles.methodTitle}>IoT Sensor Telemetry</Text>
              <Text style={styles.methodDesc}>
                {isSimulating ? 'Active Simulated ESP32 Stream' : 'Live ESP32 Optical Sensor'}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.methodItem,
              selectedMethod === 'manual' ? styles.methodItemActive : null,
            ]}
            onPress={() => setSelectedMethod('manual')}
          >
            <View style={[styles.methodIcon, { backgroundColor: '#FEF3C7' }]}>
              <Sliders size={22} color="#D97706" />
            </View>
            <View style={styles.methodInfo}>
              <Text style={styles.methodTitle}>Manual Color Input</Text>
              <Text style={styles.methodDesc}>Enter laboratory RGB optical values directly</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Manual RGB inputs if manual selected */}
        {selectedMethod === 'manual' && (
          <View style={styles.manualRgbBox}>
            <Text style={styles.manualRgbTitle}>RGB Optical Values (0 - 255):</Text>
            <View style={styles.rgbRow}>
              <View style={styles.rgbInputCol}>
                <Input
                  label="Red (R)"
                  value={manualR}
                  onChangeText={setManualR}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.rgbInputCol}>
                <Input
                  label="Green (G)"
                  value={manualG}
                  onChangeText={setManualG}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.rgbInputCol}>
                <Input
                  label="Blue (B)"
                  value={manualB}
                  onChangeText={setManualB}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>
        )}
      </Card>

      {/* Action Button */}
      <Button
        title={
          selectedMethod === 'camera'
            ? 'Open Camera Chamber'
            : selectedMethod === 'gallery'
            ? 'Analyze Selected Image'
            : selectedMethod === 'iot'
            ? 'Run IoT Sensor Analysis'
            : 'Analyze Color Values'
        }
        variant="primary"
        size="lg"
        onPress={handleProceed}
        style={styles.proceedBtn}
      />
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
  sectionCard: {
    marginBottom: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  milkTypeGrid: {
    marginBottom: 16,
  },
  milkTypeOption: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  milkTypeOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(13, 148, 136, 0.05)',
  },
  milkTypeOptionText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  milkTypeOptionTextActive: {
    color: Colors.primaryDark,
  },
  milkTypeOptionSub: {
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  rowInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  methodList: {
    marginTop: 4,
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  methodItemActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(13, 148, 136, 0.04)',
  },
  methodIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  methodInfo: {
    flex: 1,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  methodDesc: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 2,
  },
  manualRgbBox: {
    marginTop: 10,
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  manualRgbTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  rgbRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rgbInputCol: {
    flex: 1,
    marginHorizontal: 4,
  },
  proceedBtn: {
    marginTop: 8,
    marginBottom: 20,
  },
});
