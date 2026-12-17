import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sessionManager, useSessionEmail } from '@/hooks/use-session';

function confirmSignOut() {
  Alert.alert(
    'Cerrar sesión',
    'Tendrás que iniciar sesión de nuevo para usar la app. Las asistencias pendientes de enviar se conservan en este dispositivo.',
    [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: () => { void sessionManager.signOut(); } },
    ],
  );
}

export function SessionMenu() {
  const [open, setOpen] = useState(false);
  const email = useSessionEmail();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Menú de sesión"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        hitSlop={8}
        onPress={() => setOpen(value => !value)}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <View style={styles.line} />
        <View style={styles.line} />
        <View style={styles.line} />
      </Pressable>

      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <Pressable
          accessibilityLabel="Cerrar menú de sesión"
          onPress={() => setOpen(false)}
          style={[styles.backdrop, { paddingTop: insets.top + 64 }]}
        >
          <View accessibilityViewIsModal style={styles.panel}>
            <Text accessibilityRole="header" style={styles.panelTitle}>Sesión iniciada</Text>
            {!!email && <Text selectable style={styles.email}>{email}</Text>}
            <View style={styles.divider} />
            <Pressable
              accessibilityRole="button"
              onPress={() => { setOpen(false); confirmSignOut(); }}
              style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
            >
              <Text style={styles.signOutText}>Cerrar sesión</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'flex-end' },
  trigger: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#eeecff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  line: { width: 18, height: 2, borderRadius: 1, backgroundColor: '#4f46e5' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(19, 27, 46, 0.45)',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
  },
  panel: {
    width: '100%',
    maxWidth: 280,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    gap: 10,
    shadowColor: '#131b2e',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  panelTitle: { color: '#131b2e', fontSize: 16, fontWeight: '700' },
  email: { color: '#464555', fontSize: 13, lineHeight: 18 },
  divider: { height: 1, backgroundColor: '#eaedff' },
  signOut: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#fff0ee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: { color: '#ba1a1a', fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.8 },
});
