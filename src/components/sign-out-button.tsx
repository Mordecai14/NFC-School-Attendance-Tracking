import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { sessionManager } from '@/hooks/use-session';

export function SignOutButton() {
  function confirm() {
    Alert.alert(
      'Cerrar sesión',
      'Tendrás que iniciar sesión de nuevo para usar la app. Las asistencias pendientes de enviar se conservan en este dispositivo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar sesión', style: 'destructive', onPress: () => { void sessionManager.signOut(); } },
      ],
    );
  }

  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Cerrar sesión" hitSlop={8} onPress={confirm} style={styles.button}>
      <Text style={styles.text}>Cerrar sesión</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#eeecff' },
  text: { color: '#4f46e5', fontSize: 13, fontWeight: '600' },
});
