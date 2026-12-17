import { useEffect } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, View, useColorScheme } from 'react-native';

import { LoginScreen } from '@/components/login-screen';
import { sessionManager, useSessionStatus } from '@/hooks/use-session';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const status = useSessionStatus();
  const colorScheme = useColorScheme();
  useEffect(() => { void sessionManager.restore(); }, []);

  // While the stored session is being checked, render nothing: the splash stays visible.
  if (status === 'loading') return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View
        onLayout={() => {
          void SplashScreen.hideAsync().catch(() => undefined);
        }}
        style={styles.container}
      >
        {status === 'signedOut' ? (
          <LoginScreen />
        ) : (
          <NativeTabs>
            <NativeTabs.Trigger name="index">
              <NativeTabs.Trigger.Icon sf="wave.3.right" md="contactless" />
              <NativeTabs.Trigger.Label>Escaneo NFC</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="history">
              <NativeTabs.Trigger.Icon sf="clock" md="history" />
              <NativeTabs.Trigger.Label>Historial</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="add">
              <NativeTabs.Trigger.Icon sf="person.badge.plus" md="person_add" />
              <NativeTabs.Trigger.Label>Registro</NativeTabs.Trigger.Label>
            </NativeTabs.Trigger>
          </NativeTabs>
        )}
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
