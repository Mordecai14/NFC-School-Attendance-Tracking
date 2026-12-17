import { type ComponentRef, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { sessionManager } from '@/hooks/use-session';
import { loginErrorMessage, validateLogin } from '@/services/login-feedback';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);

  async function submit() {
    if (submitting) return;
    const invalid = validateLogin(email, password);
    if (invalid) {
      setMessage(invalid);
      return;
    }
    setMessage(null);
    setSubmitting(true);
    try {
      await sessionManager.signIn(email, password);
      // The session guard swaps this screen for the app; nothing else to do on success.
    } catch (error) {
      setPassword('');
      setMessage(loginErrorMessage(error));
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.heading}>
            <Text style={styles.eyebrow}>CONTROL ESCOLAR NFC</Text>
            <Text accessibilityRole="header" style={styles.title}>Iniciar sesión</Text>
            <Text style={styles.description}>Accede con la cuenta que te asignó el administrador de tu escuela.</Text>
          </View>
          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>Correo</Text>
              <TextInput
                accessibilityLabel="Correo"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!submitting}
                keyboardType="email-address"
                onChangeText={setEmail}
                onSubmitEditing={() => passwordInput.current?.focus()}
                placeholder="nombre@escuela.mx"
                placeholderTextColor="#777587"
                returnKeyType="next"
                style={styles.input}
                textContentType="username"
                value={email}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Contraseña</Text>
              <TextInput
                ref={passwordInput}
                accessibilityLabel="Contraseña"
                autoCapitalize="none"
                autoComplete="current-password"
                autoCorrect={false}
                editable={!submitting}
                onChangeText={setPassword}
                onSubmitEditing={() => { void submit(); }}
                placeholderTextColor="#777587"
                returnKeyType="go"
                secureTextEntry
                style={styles.input}
                textContentType="password"
                value={password}
              />
            </View>
            {message && (
              <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.error}>{message}</Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: submitting, busy: submitting }}
              disabled={submitting}
              onPress={() => { void submit(); }}
              style={[styles.button, submitting && styles.disabledButton]}
            >
              {submitting ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Entrar</Text>}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#faf8ff' },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 20,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  heading: { gap: 8 },
  eyebrow: { color: '#4f46e5', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: '#4f46e5', fontSize: 28, fontWeight: '700' },
  description: { color: '#464555', fontSize: 14, lineHeight: 21 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eeedf4',
    padding: 20,
    gap: 16,
  },
  field: { gap: 8 },
  label: { color: '#464555', fontSize: 12, fontWeight: '600' },
  input: {
    minHeight: 50,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#c7c4d8',
    backgroundColor: '#f2f3ff',
    color: '#131b2e',
    fontSize: 15,
  },
  error: { color: '#b42318', fontSize: 14, lineHeight: 20 },
  button: { backgroundColor: '#4f46e5', padding: 16, borderRadius: 12, alignItems: 'center', minHeight: 52, justifyContent: 'center' },
  disabledButton: { opacity: 0.6 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
});
