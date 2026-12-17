const KEY = 'staff-auth-session-v1';
export const authSessionStorage = {
  async getItem() { return localStorage.getItem(KEY); },
  async setItem(value: string) { localStorage.setItem(KEY, value); },
  async removeItem() { localStorage.removeItem(KEY); },
};
