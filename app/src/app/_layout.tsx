import { Onest_400Regular } from '@expo-google-fonts/onest/400Regular';
import { Onest_500Medium } from '@expo-google-fonts/onest/500Medium';
import { Onest_600SemiBold } from '@expo-google-fonts/onest/600SemiBold';
import { Onest_700Bold } from '@expo-google-fonts/onest/700Bold';
import { Onest_800ExtraBold } from '@expo-google-fonts/onest/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { load, useApp, useLoaded } from '../store';
import { C } from '../ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
export default function Layout() {
  const [fonts, err] = useFonts({ Onest_400Regular, Onest_500Medium, Onest_600SemiBold, Onest_700Bold, Onest_800ExtraBold }), loaded = useLoaded(), has = !!useApp().profile, ok = (fonts || !!err) && loaded;
  useEffect(() => { load(); }, []);
  useEffect(() => { if (ok) SplashScreen.hideAsync().catch(() => {}); }, [ok]);
  if (!ok) return null;
  return <SafeAreaProvider><StatusBar style="auto" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
    <Stack.Protected guard={has}><Stack.Screen name="(tabs)" /><Stack.Screen name="workout" options={{ gestureEnabled: false }} /><Stack.Screen name="exercise/[id]" /><Stack.Screen name="library" /><Stack.Screen name="supplements" /><Stack.Screen name="edit" /><Stack.Screen name="about" /></Stack.Protected>
    <Stack.Protected guard={!has}><Stack.Screen name="onboarding" /></Stack.Protected>
  </Stack></SafeAreaProvider>;
}
