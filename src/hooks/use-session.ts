import { useSyncExternalStore } from 'react';
import Constants from 'expo-constants';

import { createSessionManager } from '@/services/auth-session';
import { authSessionStorage } from '@/services/auth-session-storage';

const extra = Constants.expoConfig?.extra;

export const sessionManager = createSessionManager({
  url: extra?.supabaseUrl,
  publicKey: extra?.supabasePublishableKey,
  storage: authSessionStorage,
});

export function useSessionStatus() {
  return useSyncExternalStore(sessionManager.subscribe, sessionManager.getStatus, sessionManager.getStatus);
}

export function useSessionEmail() {
  return useSyncExternalStore(sessionManager.subscribe, sessionManager.getEmail, sessionManager.getEmail);
}
