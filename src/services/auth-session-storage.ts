import * as SecureStore from 'expo-secure-store';

const KEY = 'staff-auth-session-v1';
export const authSessionStorage = {
  getItem: () => SecureStore.getItemAsync(KEY),
  setItem: (value: string) => SecureStore.setItemAsync(KEY, value),
  removeItem: () => SecureStore.deleteItemAsync(KEY),
};
