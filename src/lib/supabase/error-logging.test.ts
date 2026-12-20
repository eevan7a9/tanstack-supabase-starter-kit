import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createSupabaseAdminClient } from './admin.server';
import { initializeSupabaseClient } from './error-logging';

const url = 'https://example.supabase.co';
const key = 'sb_secret_fixture';
const network = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubEnv('VITE_SUPABASE_URL', url);
  vi.stubEnv('SUPABASE_SECRET_KEY', key);
  vi.stubGlobal('fetch', network);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  network.mockReset();
});

it('logs missing configuration without printing the key', () => {
  vi.stubEnv('VITE_SUPABASE_URL', '');
  expect(createSupabaseAdminClient).toThrow('Missing Supabase');
  expect(console.error).toHaveBeenCalledWith('Supabase configuration missing', {
    client: 'admin',
    missingUrl: true,
    missingKey: false,
  });
});

it('logs invalid client configuration without printing the URL', () => {
  vi.stubEnv('VITE_SUPABASE_URL', 'private-value');
  expect(createSupabaseAdminClient).toThrow();
  expect(console.error).toHaveBeenCalledWith('Supabase initialization failed', {
    client: 'admin',
    message: 'Check the Supabase URL and client configuration.',
  });
});

it('logs an unauthorized SDK query and preserves the Supabase error', async () => {
  network.mockResolvedValueOnce(
    Response.json(
      { message: 'Invalid API key', details: key },
      { status: 401 },
    ),
  );
  const { error } = await createSupabaseAdminClient()
    .from('profiles')
    .select()
    .eq('id', 'private-id');
  expect(error?.message).toBe('Invalid API key');
  expect(console.error).toHaveBeenCalledWith('Supabase request failed', {
    client: 'admin',
    operation: 'database',
    code: 'HTTP_401',
    status: 401,
    message: 'Unauthorized. Check the API key and session.',
  });
});

const loggedFetch = initializeSupabaseClient(
  'server',
  url,
  key,
  (_, __, options) => options.fetch,
);

it('logs a connection error without exposing the underlying message', async () => {
  const error = new TypeError(key, { cause: { code: 'ECONNREFUSED' } });
  network.mockRejectedValueOnce(error);
  await expect(loggedFetch(url + '/auth/v1/user?token=private')).rejects.toBe(
    error,
  );
  expect(console.error).toHaveBeenCalledWith('Supabase connection failed', {
    client: 'server',
    operation: 'authentication',
    code: 'ECONNREFUSED',
  });
});

it('preserves database error responses and reports PostgREST codes', async () => {
  const response = new Response('private', {
    status: 403,
    headers: { 'Proxy-Status': 'PostgREST; error=42501' },
  });
  network.mockResolvedValueOnce(response);
  expect(await loggedFetch(url + '/rest/v1/profiles')).toBe(response);
  expect(response.bodyUsed).toBe(false);
  expect(console.error).toHaveBeenCalledWith('Supabase request failed', {
    client: 'server',
    operation: 'database',
    status: 403,
    code: '42501',
  });
});

it('keeps signed-out sessions, successful requests and user aborts quiet', async () => {
  const { data } = await createSupabaseAdminClient().auth.getUser();
  expect(data.user).toBeNull();
  expect(network).not.toHaveBeenCalled();
  const response = new Response('ok');
  const abort = new DOMException('Cancelled', 'AbortError');
  network.mockResolvedValueOnce(response).mockRejectedValueOnce(abort);
  expect(await loggedFetch(url)).toBe(response);
  await expect(loggedFetch(url)).rejects.toBe(abort);
  expect(console.error).not.toHaveBeenCalled();
});
