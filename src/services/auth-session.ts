export type AuthErrorCode =
  | 'invalid_input'
  | 'invalid_credentials'
  | 'no_school_access'
  | 'access_unverifiable'
  | 'network'
  | 'session_expired'
  | 'signed_out';

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'AuthError';
    this.code = code;
  }
}

// Recoverable: the session is kept and the caller may retry later.
export class SessionUnavailableError extends AuthError {
  constructor() {
    super('network', 'Authentication service unavailable');
    this.name = 'SessionUnavailableError';
  }
}

export type AuthSession = {
  accessToken: string;
  expiresAt: number;
  userId: string;
  schoolIds: string[];
  // Correo de la cuenta autenticada, para identificar la sesión en la interfaz.
  email: string;
};

export type SessionStatus = 'loading' | 'signedOut' | 'signedIn';

export type SessionStorage = {
  getItem(): Promise<string | null>;
  setItem(value: string): Promise<void>;
  removeItem(): Promise<void>;
};

export type SessionManagerConfig = {
  url?: string;
  publicKey?: string;
  storage: SessionStorage;
  request?: typeof fetch;
  now?: () => number;
};

type Credential = { refreshToken: string; userId: string; email: string };
type Tokens = Omit<Credential, 'email'> & { accessToken: string; expiresAt: number };

const REFRESH_MARGIN_MS = 30_000;
const REQUEST_TIMEOUT_MS = 15_000;
const LOGOUT_TIMEOUT_MS = 5_000;
const REJECTED_STATUSES = [400, 401, 403];

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

function parseCredential(raw: string | null): Credential | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      !isRecord(value) || typeof value.refreshToken !== 'string' || !value.refreshToken ||
      typeof value.userId !== 'string' || !value.userId
    ) return null;
    // Las sesiones guardadas antes de conservar el correo siguen siendo válidas.
    return {
      refreshToken: value.refreshToken,
      userId: value.userId,
      email: typeof value.email === 'string' ? value.email : '',
    };
  } catch {
    return null;
  }
}

export function createSessionManager(config: SessionManagerConfig) {
  const { storage, request = fetch, now = Date.now } = config;
  let status: SessionStatus = 'loading';
  let credential: Credential | null = null;
  let session: AuthSession | null = null;
  // Bumped on every local sign-out so in-flight work can tell it is stale.
  let generation = 0;
  let restoring: Promise<void> | null = null;
  let signingIn: Promise<AuthSession> | null = null;
  let refreshing: Promise<AuthSession> | null = null;
  const listeners = new Set<() => void>();

  function setStatus(next: SessionStatus) {
    if (status === next) return;
    status = next;
    listeners.forEach(listener => listener());
  }

  async function http(path: string, init: RequestInit, timeoutMs = REQUEST_TIMEOUT_MS) {
    const { url, publicKey } = config;
    if (!url || !publicKey) throw new Error('Supabase is not configured');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await request(`${url.replace(/\/$/, '')}${path}`, {
        ...init,
        headers: { apikey: publicKey, 'Content-Type': 'application/json', ...init.headers },
        signal: controller.signal,
      });
      let body: unknown = null;
      try { body = await response.json(); } catch { /* empty or non-JSON body */ }
      return { ok: response.ok, status: response.status, body };
    } catch {
      throw new SessionUnavailableError();
    } finally {
      clearTimeout(timeout);
    }
  }

  function parseTokens(body: unknown): Tokens | null {
    if (
      !isRecord(body) || typeof body.access_token !== 'string' || !body.access_token ||
      typeof body.refresh_token !== 'string' || !body.refresh_token ||
      typeof body.expires_in !== 'number' || !Number.isFinite(body.expires_in) || body.expires_in <= 0 ||
      !isRecord(body.user) || typeof body.user.id !== 'string' || !body.user.id
    ) return null;
    return {
      accessToken: body.access_token,
      refreshToken: body.refresh_token,
      expiresAt: now() + body.expires_in * 1000,
      userId: body.user.id,
    };
  }

  // The school always comes from the database link, never from user_metadata.
  async function fetchSchoolIds(accessToken: string, userId: string): Promise<string[]> {
    const result = await http(
      `/rest/v1/school_access?select=school_id&profile_id=eq.${encodeURIComponent(userId)}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!result.ok) throw new AuthError('access_unverifiable');
    const links = result.body;
    if (!Array.isArray(links) || links.some(link => !isRecord(link) || typeof link.school_id !== 'string' || !link.school_id)) {
      throw new AuthError('access_unverifiable');
    }
    if (links.length === 0) throw new AuthError('no_school_access');
    return links.map(link => (link as { school_id: string }).school_id);
  }

  async function persist(value: Credential) {
    // A write failure keeps the session in memory; it will just ask for login after a restart.
    try { await storage.setItem(JSON.stringify(value)); } catch { /* see above */ }
  }

  function clearLocal(): Promise<void> {
    generation += 1;
    credential = null;
    session = null;
    setStatus('signedOut');
    return Promise.resolve().then(() => storage.removeItem()).catch(() => undefined);
  }

  async function revoke(accessToken: string | undefined) {
    if (!accessToken) return;
    try {
      await http('/auth/v1/logout', { method: 'POST', headers: { Authorization: `Bearer ${accessToken}` } }, LOGOUT_TIMEOUT_MS);
    } catch { /* best effort: the local session is already gone */ }
  }

  async function doSignIn(email: string, password: string): Promise<AuthSession> {
    const started = generation;
    const accountEmail = email.trim();
    const result = await http('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!result.ok) {
      if (REJECTED_STATUSES.includes(result.status)) throw new AuthError('invalid_credentials');
      throw new SessionUnavailableError();
    }
    const tokens = parseTokens(result.body);
    if (!tokens) throw new SessionUnavailableError();

    let schoolIds: string[];
    try {
      schoolIds = await fetchSchoolIds(tokens.accessToken, tokens.userId);
    } catch (error) {
      if (!(error instanceof AuthError && error.code === 'network')) void revoke(tokens.accessToken);
      throw error;
    }
    if (started !== generation) throw new AuthError('signed_out');

    credential = { refreshToken: tokens.refreshToken, userId: tokens.userId, email: accountEmail };
    session = { accessToken: tokens.accessToken, expiresAt: tokens.expiresAt, userId: tokens.userId, schoolIds, email: accountEmail };
    await persist(credential);
    if (started !== generation) {
      await storage.removeItem().catch(() => undefined);
      throw new AuthError('signed_out');
    }
    setStatus('signedIn');
    return session;
  }

  function signIn(email: string, password: string): Promise<AuthSession> {
    if (signingIn) return signingIn;
    const trimmed = email.trim();
    if (!trimmed || !password) return Promise.reject(new AuthError('invalid_input'));
    signingIn = doSignIn(trimmed, password).finally(() => { signingIn = null; });
    return signingIn;
  }

  async function doRefresh(): Promise<AuthSession> {
    const started = generation;
    const current = credential as Credential;
    const result = await http('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: current.refreshToken }),
    });
    if (started !== generation) throw new AuthError('signed_out');
    if (!result.ok) {
      if (REJECTED_STATUSES.includes(result.status)) {
        await clearLocal();
        throw new AuthError('session_expired');
      }
      throw new SessionUnavailableError();
    }
    const tokens = parseTokens(result.body);
    if (!tokens) throw new SessionUnavailableError();

    const email = credential?.email ?? '';
    // Supabase rotates the refresh token: persist the new one before anything else can fail.
    credential = { refreshToken: tokens.refreshToken, userId: tokens.userId, email };
    await persist(credential);
    if (started !== generation) {
      await storage.removeItem().catch(() => undefined);
      throw new AuthError('signed_out');
    }

    let schoolIds = session?.schoolIds;
    if (!schoolIds) {
      try {
        schoolIds = await fetchSchoolIds(tokens.accessToken, tokens.userId);
      } catch (error) {
        if (error instanceof AuthError && error.code === 'no_school_access') {
          void revoke(tokens.accessToken);
          await clearLocal();
        }
        throw error;
      }
      if (started !== generation) throw new AuthError('signed_out');
    }
    session = { accessToken: tokens.accessToken, expiresAt: tokens.expiresAt, userId: tokens.userId, schoolIds, email };
    return session;
  }

  function ensureSession(): Promise<AuthSession> {
    if (session && session.expiresAt > now() + REFRESH_MARGIN_MS) return Promise.resolve(session);
    if (!credential) return Promise.reject(new AuthError('signed_out'));
    if (!refreshing) refreshing = doRefresh().finally(() => { refreshing = null; });
    return refreshing;
  }

  async function doRestore() {
    let stored: Credential | null = null;
    let readable = true;
    try {
      const raw = await storage.getItem();
      stored = parseCredential(raw);
      readable = raw === null || stored !== null;
    } catch {
      readable = false;
    }
    if (!stored) {
      if (!readable) await storage.removeItem().catch(() => undefined);
      setStatus('signedOut');
      return;
    }
    credential = stored;
    try {
      await ensureSession();
    } catch { /* rejected: already signed out; unavailable: keep the stored session for later */ }
    setStatus(credential ? 'signedIn' : 'signedOut');
  }

  return {
    signIn,
    restore(): Promise<void> {
      if (!restoring) restoring = doRestore();
      return restoring;
    },
    async signOut(): Promise<void> {
      const token = session?.accessToken;
      await clearLocal();
      await revoke(token);
    },
    getSession: ensureSession,
    async getAccessToken(): Promise<string> { return (await ensureSession()).accessToken; },
    getStatus: (): SessionStatus => status,
    getEmail: (): string => session?.email ?? credential?.email ?? '',
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}
