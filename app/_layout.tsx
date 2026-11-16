import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '@/context/AppContext';
import { HardwareProvider } from '@/context/HardwareContext';
import { CalibrationProvider } from '@/context/CalibrationContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <HardwareProvider>
          <CalibrationProvider>
            <StatusBar style="light" backgroundColor="#0F172A" />
            <Stack
              screenOptions={{
                headerStyle: {
                  backgroundColor: '#0F172A',
                },
                headerTintColor: '#F8FAFC',
                headerTitleStyle: {
                  fontWeight: '600',
                  fontSize: 18,
                },
                headerShadowVisible: false,
                contentStyle: {
                  backgroundColor: '#F8FAFC',
                },
              }}
            >
              <Stack.Screen
                name="index"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="onboarding"
                options={{ headerShown: false, animation: 'fade' }}
              />
              <Stack.Screen
                name="(tabs)"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="sample/new"
                options={{
                  title: 'New Sample Analysis',
                  presentation: 'card',
                }}
              />
              <Stack.Screen
                name="sample/camera"
                options={{
                  title: 'Chamber Capture',
                  headerStyle: { backgroundColor: '#000000' },
                  headerTintColor: '#FFFFFF',
                }}
              />
              <Stack.Screen
                name="sample/result"
                options={{
                  title: 'Analysis Dossier',
                  headerBackVisible: true,
                }}
              />
              <Stack.Screen
                name="sample/[id]"
                options={{
                  title: 'Sample Record',
                }}
              />
              <Stack.Screen
                name="hardware/index"
                options={{
                  title: 'IoT Telemetry & Device',
                }}
              />
              <Stack.Screen
                name="calibration/index"
                options={{
                  title: 'Optical Calibration',
                }}
              />
              <Stack.Screen
                name="packaging/index"
                options={{
                  title: 'Smart Packaging Monitor',
                }}
              />
            </Stack>
          </CalibrationProvider>
        </HardwareProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
