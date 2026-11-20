import { useState, useCallback } from 'react';
import { useCameraPermissions } from 'expo-camera';
import { Linking, Platform } from 'react-native';

export function useCamera() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isTorchOn, setIsTorchOn] = useState(false);

  const toggleTorch = useCallback(() => {
    setIsTorchOn((prev) => !prev);
  }, []);

  const openSettings = useCallback(() => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  }, []);

  return {
    permission,
    isGranted: !!permission?.granted,
    canAskAgain: permission?.canAskAgain ?? true,
    requestPermission,
    openSettings,
    isTorchOn,
    toggleTorch,
  };
}

export default useCamera;
