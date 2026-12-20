type ClientKind = 'admin' | 'server' | 'browser';

function getOperation(input: RequestInfo | URL) {
  const url = input instanceof Request ? input.url : String(input);
  const path = url.split(/[?#]/, 1)[0];
  if (path.includes('/auth/v1/')) return 'authentication';
  if (path.includes('/rest/v1/')) return 'database';
  if (path.includes('/storage/v1/')) return 'storage';
  if (path.includes('/functions/v1/')) return 'edge function';
  return 'request';
}

function getConnectionCode(error: unknown) {
  if (!(error instanceof Error)) return 'NETWORK_ERROR';
  if (error.name === 'TimeoutError') return 'TIMEOUT';
  const cause = error.cause;
  if (cause && typeof cause === 'object' && 'code' in cause) {
    switch (cause.code) {
      case 'ECONNREFUSED':
      case 'ECONNRESET':
      case 'ENOTFOUND':
      case 'ETIMEDOUT':
      case 'EAI_AGAIN':
      case 'UND_ERR_CONNECT_TIMEOUT':
        return cause.code;
    }
  }
  return 'NETWORK_ERROR';
}

function createLoggingFetch(client: ClientKind): typeof fetch {
  return async (input, init) => {
    const response = await fetch(input, init).catch((error: unknown) => {
      if (!(error instanceof Error && error.name === 'AbortError')) {
        console.error('Supabase connection failed', {
          client,
          operation: getOperation(input),
          code: getConnectionCode(error),
        });
      }
      throw error;
    });

    if (response.status >= 400) {
      // Never log request URLs, credentials, or arbitrary response text.
      const code = response.headers
        .get('proxy-status')
        ?.match(/PostgREST;\s*error=([A-Z0-9]{5,10})\b/)?.[1];
      console.error('Supabase request failed', {
        client,
        operation: getOperation(input),
        status: response.status,
        code: code ?? 'HTTP_' + response.status,
        ...(response.status === 401 && {
          message: 'Unauthorized. Check the API key and session.',
        }),
      });
    }
    return response;
  };
}

export function initializeSupabaseClient<T>(
  client: ClientKind,
  url: string | undefined,
  key: string | undefined,
  initialize: (url: string, key: string, global: { fetch: typeof fetch }) => T,
): T {
  if (!url || !key) {
    console.error('Supabase configuration missing', {
      client,
      missingUrl: !url,
      missingKey: !key,
    });
    const messages = {
      admin: 'Missing Supabase secret-key environment variables.',
      server: 'Missing Supabase server environment variables.',
      browser: 'Missing VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
    };
    throw new Error(messages[client]);
  }

  try {
    return initialize(url, key, { fetch: createLoggingFetch(client) });
  } catch (error) {
    console.error('Supabase initialization failed', {
      client,
      message: 'Check the Supabase URL and client configuration.',
    });
    throw error;
  }
}
