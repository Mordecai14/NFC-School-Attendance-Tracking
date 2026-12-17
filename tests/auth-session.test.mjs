import assert from 'node:assert/strict';
import test from 'node:test';
import { AuthError, SessionUnavailableError, createSessionManager } from '../src/services/auth-session.ts';

const URL = 'https://project.supabase.test';
const KEY = 'publishable';
const SCHOOL = 'ab000000-0000-4000-8000-000000000002';
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
const tokens = (n, expiresIn = 3600) => ({
  access_token: `access-${n}`,
  refresh_token: `refresh-${n}`,
  expires_in: expiresIn,
  user: { id: 'user-1' },
});

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    api: {
      getItem: async () => data.get('auth') ?? null,
      setItem: async value => { data.set('auth', value); },
      removeItem: async () => { data.delete('auth'); },
    },
  };
}

// Routes requests by endpoint; each handler may be a response, an Error or a function.
function setup({ routes = {}, stored, now = { value: 1_000_000 } } = {}) {
  const store = memoryStorage({ 'attendance-pending': 'pending-event', ...(stored ? { auth: stored } : {}) });
  const calls = [];
  const request = async (url, options = {}) => {
    const path = url.replace(URL, '');
    calls.push({ path, options });
    const route = Object.entries(routes).find(([prefix]) => path.startsWith(prefix))?.[1];
    if (!route) throw new Error(`unexpected request ${path}`);
    const result = typeof route === 'function' ? await route(options) : route;
    if (result instanceof Error) throw result;
    return result instanceof Response ? result.clone() : result;
  };
  const manager = createSessionManager({ url: URL, publicKey: KEY, storage: store.api, request, now: () => now.value });
  return { manager, store, calls, now, count: prefix => calls.filter(call => call.path.startsWith(prefix)).length };
}

const okRoutes = (extra = {}) => ({
  '/auth/v1/token?grant_type=password': () => json(tokens(1)),
  '/rest/v1/school_access': () => json([{ school_id: SCHOOL }]),
  '/auth/v1/logout': () => json({}),
  ...extra,
});

const stored = JSON.stringify({ refreshToken: 'refresh-0', userId: 'user-1' });

test('signIn with valid credentials and school access opens a session and persists only the refresh credential', async () => {
  const { manager, store, calls } = setup({ routes: okRoutes() });
  const session = await manager.signIn(' staff@school.test ', 'secret');
  assert.deepEqual(session.schoolIds, [SCHOOL]);
  assert.equal(session.accessToken, 'access-1');
  assert.equal(manager.getStatus(), 'signedIn');
  assert.deepEqual(JSON.parse(store.data.get('auth')), { refreshToken: 'refresh-1', userId: 'user-1', email: 'staff@school.test' });
  assert.equal(JSON.parse(calls[0].options.body).email, 'staff@school.test');
  assert.equal(calls[0].options.headers.apikey, KEY);
  assert.equal(calls[1].options.headers.Authorization, 'Bearer access-1');
  assert.match(calls[1].path, /profile_id=eq\.user-1/);
});

test('the authenticated email is exposed for the session indicator and cleared on sign out', async () => {
  const { manager, store } = setup({ routes: okRoutes() });
  assert.equal(manager.getEmail(), '');
  await manager.signIn(' staff@school.test ', 'secret');
  assert.equal(manager.getEmail(), 'staff@school.test');

  const restored = setup({
    stored: store.data.get('auth'),
    routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => json(tokens(2)) }),
  });
  await restored.manager.restore();
  assert.equal(restored.manager.getEmail(), 'staff@school.test');

  await manager.signOut();
  assert.equal(manager.getEmail(), '');
});

test('a stored session saved before the email was kept still restores without an email', async () => {
  const { manager } = setup({
    stored,
    routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => json(tokens(2)) }),
  });
  await manager.restore();
  assert.equal(manager.getStatus(), 'signedIn');
  assert.equal(manager.getEmail(), '');
});

test('signIn with rejected credentials stays signed out with a generic error and stores nothing', async () => {
  const { manager, store, count } = setup({ routes: okRoutes({ '/auth/v1/token?grant_type=password': () => json({ msg: 'no' }, 400) }) });
  await assert.rejects(manager.signIn('a@b.test', 'wrong'), error => error instanceof AuthError && error.code === 'invalid_credentials');
  assert.equal(manager.getStatus(), 'loading');
  assert.equal(store.data.has('auth'), false);
  assert.equal(count('/rest/v1/school_access'), 0);
});

test('signIn with empty fields makes no request', async () => {
  const { manager, calls } = setup({ routes: okRoutes() });
  await assert.rejects(manager.signIn('', 'secret'), error => error.code === 'invalid_input');
  await assert.rejects(manager.signIn('a@b.test', ''), error => error.code === 'invalid_input');
  await assert.rejects(manager.signIn('   ', 'secret'), error => error.code === 'invalid_input');
  assert.equal(calls.length, 0);
});

test('signIn without school link opens no session, stores nothing and revokes the token', async () => {
  const { manager, store, count } = setup({ routes: okRoutes({ '/rest/v1/school_access': () => json([]) }) });
  await assert.rejects(manager.signIn('a@b.test', 'secret'), error => error.code === 'no_school_access');
  assert.equal(store.data.has('auth'), false);
  assert.notEqual(manager.getStatus(), 'signedIn');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(count('/auth/v1/logout'), 1);
});

test('signIn treats an unverifiable school link as an access failure, not a valid account', async () => {
  for (const response of [() => json({ message: 'boom' }, 500), () => json([{ school_id: 5 }]), () => json({ not: 'array' })]) {
    const { manager, store } = setup({ routes: okRoutes({ '/rest/v1/school_access': response }) });
    await assert.rejects(manager.signIn('a@b.test', 'secret'), error => error.code === 'access_unverifiable');
    assert.equal(store.data.has('auth'), false);
    assert.notEqual(manager.getStatus(), 'signedIn');
  }
});

test('signIn reports connection problems differently from invalid credentials', async () => {
  for (const failure of [() => new TypeError('Network request failed'), () => json({}, 503)]) {
    const { manager } = setup({ routes: okRoutes({ '/auth/v1/token?grant_type=password': failure }) });
    await assert.rejects(manager.signIn('a@b.test', 'secret'), error => error instanceof SessionUnavailableError && error.code === 'network');
  }
});

test('a second signIn while one is in flight does not launch another request', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const { manager, count } = setup({ routes: okRoutes({ '/auth/v1/token?grant_type=password': async () => { await gate; return json(tokens(1)); } }) });
  const first = manager.signIn('a@b.test', 'secret');
  const second = manager.signIn('a@b.test', 'secret');
  release();
  await Promise.all([first, second]);
  assert.equal(count('/auth/v1/token'), 1);
});

test('restore keeps status loading until resolved, then restores the stored session and rotates the refresh token', async () => {
  const { manager, store, calls } = setup({
    stored,
    routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => json(tokens(2)) }),
  });
  assert.equal(manager.getStatus(), 'loading');
  const pending = manager.restore();
  assert.equal(manager.getStatus(), 'loading');
  await pending;
  assert.equal(manager.getStatus(), 'signedIn');
  assert.equal(JSON.parse(calls[0].options.body).refresh_token, 'refresh-0');
  assert.equal(calls[1].path.startsWith('/rest/v1/school_access'), true);
  assert.equal(JSON.parse(store.data.get('auth')).refreshToken, 'refresh-2');
  assert.equal(await manager.getAccessToken(), 'access-2');
});

test('restore without stored session or with corrupt storage resolves to signedOut and discards the corrupt value', async () => {
  const empty = setup({ routes: okRoutes() });
  await empty.manager.restore();
  assert.equal(empty.manager.getStatus(), 'signedOut');

  for (const value of ['not json', '{}', JSON.stringify({ refreshToken: 5, userId: 'u' })]) {
    const { manager, store, calls } = setup({ stored: value, routes: okRoutes() });
    await manager.restore();
    assert.equal(manager.getStatus(), 'signedOut');
    assert.equal(store.data.has('auth'), false);
    assert.equal(calls.length, 0);
  }

  const failing = setup({ routes: okRoutes() });
  failing.store.api.getItem = async () => { throw new Error('keychain'); };
  await failing.manager.restore();
  assert.equal(failing.manager.getStatus(), 'signedOut');
});

test('restore signs out when the stored account no longer has school access', async () => {
  const { manager, store } = setup({
    stored,
    routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => json(tokens(2)), '/rest/v1/school_access': () => json([]) }),
  });
  await manager.restore();
  assert.equal(manager.getStatus(), 'signedOut');
  assert.equal(store.data.has('auth'), false);
});

test('getAccessToken reuses a valid token and refreshes when fewer than 30 seconds remain', async () => {
  const { manager, now, count } = setup({ routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => json(tokens(2)) }) });
  await manager.signIn('a@b.test', 'secret');
  assert.equal(await manager.getAccessToken(), 'access-1');
  assert.equal(count('/auth/v1/token?grant_type=refresh_token'), 0);
  now.value += 3600_000 - 29_000;
  assert.equal(await manager.getAccessToken(), 'access-2');
  assert.equal(count('/auth/v1/token?grant_type=refresh_token'), 1);
  assert.equal(count('/rest/v1/school_access'), 1, 'school access is not re-queried on periodic refresh');
});

test('concurrent token requests with an expired token trigger a single refresh', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const { manager, now, count } = setup({
    routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': async () => { await gate; return json(tokens(2)); } }),
  });
  await manager.signIn('a@b.test', 'secret');
  now.value += 3600_000;
  const results = Promise.all([manager.getAccessToken(), manager.getAccessToken(), manager.getSession()]);
  release();
  const [first, second, session] = await results;
  assert.equal(first, 'access-2');
  assert.equal(second, 'access-2');
  assert.equal(session.accessToken, 'access-2');
  assert.equal(count('/auth/v1/token?grant_type=refresh_token'), 1);
});

test('a rejected refresh token clears the session and signs out', async () => {
  const { manager, store, now } = setup({ routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => json({ error: 'invalid_grant' }, 400) }) });
  await manager.signIn('a@b.test', 'secret');
  now.value += 3600_000;
  await assert.rejects(manager.getAccessToken(), error => error.code === 'session_expired');
  assert.equal(manager.getStatus(), 'signedOut');
  assert.equal(store.data.has('auth'), false);
  await assert.rejects(manager.getAccessToken(), error => error.code === 'signed_out');
});

test('a refresh that fails offline keeps the stored session and recovers later', async () => {
  let online = false;
  const { manager, store, now } = setup({
    routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => (online ? json(tokens(2)) : new TypeError('offline')) }),
  });
  await manager.signIn('a@b.test', 'secret');
  now.value += 3600_000;
  await assert.rejects(manager.getAccessToken(), error => error instanceof SessionUnavailableError);
  assert.equal(manager.getStatus(), 'signedIn');
  assert.equal(JSON.parse(store.data.get('auth')).refreshToken, 'refresh-1');
  online = true;
  assert.equal(await manager.getAccessToken(), 'access-2');
});

test('restore while offline keeps the user signed in with the stored session', async () => {
  const { manager, store } = setup({ stored, routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': () => new TypeError('offline') }) });
  await manager.restore();
  assert.equal(manager.getStatus(), 'signedIn');
  assert.equal(store.data.get('auth'), stored);
  await assert.rejects(manager.getAccessToken(), error => error.code === 'network');
});

test('signOut revokes remotely, clears the stored session and keeps pending attendance untouched', async () => {
  const { manager, store, calls } = setup({ routes: okRoutes() });
  await manager.signIn('a@b.test', 'secret');
  const seen = [];
  manager.subscribe(() => seen.push(manager.getStatus()));
  await manager.signOut();
  const logout = calls.find(call => call.path === '/auth/v1/logout');
  assert.equal(logout.options.headers.Authorization, 'Bearer access-1');
  assert.equal(store.data.has('auth'), false);
  assert.equal(store.data.get('attendance-pending'), 'pending-event');
  assert.equal(manager.getStatus(), 'signedOut');
  assert.deepEqual(seen, ['signedOut']);
  await assert.rejects(manager.getAccessToken(), error => error.code === 'signed_out');
});

test('signOut clears the local session even when the remote revocation fails', async () => {
  const { manager, store } = setup({ routes: okRoutes({ '/auth/v1/logout': () => new TypeError('offline') }) });
  await manager.signIn('a@b.test', 'secret');
  await manager.signOut();
  assert.equal(store.data.has('auth'), false);
  assert.equal(manager.getStatus(), 'signedOut');
});

test('signing out during an in-flight refresh does not resurrect the session', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const { manager, store, now } = setup({
    routes: okRoutes({ '/auth/v1/token?grant_type=refresh_token': async () => { await gate; return json(tokens(2)); } }),
  });
  await manager.signIn('a@b.test', 'secret');
  now.value += 3600_000;
  const pending = manager.getAccessToken();
  await manager.signOut();
  release();
  await assert.rejects(pending, error => error.code === 'signed_out');
  assert.equal(store.data.has('auth'), false);
  assert.equal(manager.getStatus(), 'signedOut');
});

test('a storage write failure keeps the session in memory without failing sign-in', async () => {
  const { manager, store } = setup({ routes: okRoutes() });
  store.api.setItem = async () => { throw new Error('keychain full'); };
  await manager.signIn('a@b.test', 'secret');
  assert.equal(manager.getStatus(), 'signedIn');
  assert.equal(await manager.getAccessToken(), 'access-1');
});
