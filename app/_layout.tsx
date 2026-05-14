import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuth } from '@/hooks/useAuth';
import { initRevenueCat } from '@/lib/revenuecat';
import { colors } from '@/constants/theme';

export default function RootLayout() {
  const { user } = useAuth();

  useEffect(() => {
    void initRevenueCat(user?.id);
  }, [user?.id]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="subscription/add"
            options={{ presentation: 'modal', headerShown: true, title: 'เพิ่มสมาชิก' }}
          />
          <Stack.Screen
            name="subscription/[id]"
            options={{ headerShown: true, title: 'รายละเอียด' }}
          />
          <Stack.Screen
            name="subscription/diagnose"
            options={{ presentation: 'modal', headerShown: true, title: 'วินิจฉัย' }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
