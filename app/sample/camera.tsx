import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  Camera as CameraIcon,
  RotateCcw,
  Check,
  Zap,
  ZapOff,
  Crosshair,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react-native';
import { Colors } from '@/constants/Colors';
import { Button } from '@/components/ui/Button';

const { width, height } = Dimensions.get('window');

export default function CameraChamberScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const [flash, setFlash] = useState<'off' | 'on'>('off');
  const [capturedPhotoUri, setCapturedPhotoUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraRef = useRef<any>(null);

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Initializing camera subsystem...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <AlertTriangle size={56} color={Colors.risk.moderate} />
        <Text style={styles.permissionTitle}>Camera Permission Required</Text>
        <Text style={styles.permissionDesc}>
          MilkGuard requires camera access to capture sample cuvettes inside the optical chamber or against a reference background.
        </Text>
        <Button
          title="Grant Permission"
          variant="primary"
          size="lg"
          onPress={requestPermission}
          style={{ width: '80%', marginTop: 20 }}
        />
        <Button
          title="Cancel"
          variant="ghost"
          size="md"
          onPress={() => router.back()}
          style={{ marginTop: 10 }}
        />
      </View>
    );
  }

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      setIsProcessing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.9,
        skipProcessing: false,
      });
      if (photo?.uri) {
        setCapturedPhotoUri(photo.uri);
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Capture Failed', 'Could not capture frame from optical sensor.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    setCapturedPhotoUri(null);
  };

  const handleConfirm = () => {
    if (!capturedPhotoUri) return;
    router.push({
      pathname: '/sample/result',
      params: {
        ...params,
        imageUri: capturedPhotoUri,
        inputMode: 'camera',
      },
    });
  };

  return (
    <View style={styles.container}>
      {capturedPhotoUri ? (
        // Preview Screen
        <View style={styles.previewContainer}>
          <Image source={{ uri: capturedPhotoUri }} style={styles.previewImage} />
          
          {/* Overlay Chamber Guide on captured photo */}
          <View style={styles.previewOverlay}>
            <View style={styles.cuvetteBox}>
              <View style={styles.roiCornerTL} />
              <View style={styles.roiCornerTR} />
              <View style={styles.roiCornerBL} />
              <View style={styles.roiCornerBR} />
              <Text style={styles.roiTag}>Extracted Sample ROI (40% Center)</Text>
            </View>
          </View>

          {/* Bottom Action Controls */}
          <View style={styles.previewActions}>
            <TouchableOpacity style={styles.previewBtnRetake} onPress={handleRetake}>
              <RotateCcw size={22} color="#FFFFFF" />
              <Text style={styles.previewBtnText}>Retake</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.previewBtnConfirm} onPress={handleConfirm}>
              <Check size={22} color="#FFFFFF" />
              <Text style={styles.previewBtnText}>Analyze Sample</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        // Live Camera View
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
          enableTorch={flash === 'on'}
        >
          {/* Top Controls */}
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
              <ArrowLeft size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.chamberBadge}>
              <Crosshair size={14} color="#38BDF8" style={{ marginRight: 6 }} />
              <Text style={styles.chamberBadgeText}>OPTICAL CHAMBER MODE</Text>
            </View>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => setFlash(flash === 'on' ? 'off' : 'on')}
            >
              {flash === 'on' ? (
                <Zap size={22} color="#FDE047" />
              ) : (
                <ZapOff size={22} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>

          {/* Center Optical Chamber Framing Guide */}
          <View style={styles.guideContainer}>
            <View style={styles.cuvetteBox}>
              <View style={styles.roiCornerTL} />
              <View style={styles.roiCornerTR} />
              <View style={styles.roiCornerBL} />
              <View style={styles.roiCornerBR} />
              <View style={styles.crosshairCenter} />
              <Text style={styles.guidePrompt}>Align Milk Sample in Center</Text>
            </View>
          </View>

          {/* Bottom Capture Controls */}
          <View style={styles.bottomBar}>
            <Text style={styles.instructionText}>
              Ensure uniform chamber illumination before capturing
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.captureButton}
              onPress={handleCapture}
              disabled={isProcessing}
            >
              <View style={styles.captureInner}>
                {isProcessing ? (
                  <ActivityIndicator size="small" color="#0D9488" />
                ) : (
                  <CameraIcon size={30} color="#0F172A" />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </CameraView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#94A3B8',
    fontSize: 14,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  permissionDesc: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  camera: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chamberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  chamberBadgeText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  guideContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuvetteBox: {
    width: width * 0.65,
    height: width * 0.85,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: 'rgba(14, 165, 233, 0.04)',
  },
  roiCornerTL: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: 24,
    height: 24,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#38BDF8',
  },
  roiCornerTR: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 24,
    height: 24,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: '#38BDF8',
  },
  roiCornerBL: {
    position: 'absolute',
    bottom: -2,
    left: -2,
    width: 24,
    height: 24,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#38BDF8',
  },
  roiCornerBR: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: '#38BDF8',
  },
  crosshairCenter: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#38BDF8',
    opacity: 0.6,
  },
  guidePrompt: {
    position: 'absolute',
    bottom: 14,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  bottomBar: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  instructionText: {
    color: '#94A3B8',
    fontSize: 12,
    marginBottom: 16,
    textAlign: 'center',
  },
  captureButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#38BDF8',
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewContainer: {
    flex: 1,
    position: 'relative',
  },
  previewImage: {
    width,
    height,
    resizeMode: 'cover',
  },
  previewOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roiTag: {
    position: 'absolute',
    top: 10,
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  previewActions: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  previewBtnRetake: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    flex: 0.45,
    justifyContent: 'center',
  },
  previewBtnConfirm: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    flex: 0.5,
    justifyContent: 'center',
  },
  previewBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
    marginLeft: 8,
  },
});
