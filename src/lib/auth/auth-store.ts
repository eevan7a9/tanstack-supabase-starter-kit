import type { Session } from '@supabase/supabase-js';
import {
  recordCurrentAccountActivity,
  requestAccountPasswordReset,
} from '@/lib/account-activity/account-activity-functions';
import { getSupabaseClient } from '@/lib/supabase/client';
import type { User } from '@/types/user';
import { changePasswordAndRevokeOtherSessions } from './password-change';
import {
  getGoogleOAuthRedirectUrl,
  getEmailConfirmationRedirectUrl,
  getPasswordRecoveryRedirectUrl,
} from './redirect';
import { devLogger } from '@/lib/utils';

export interface AuthState {
  isLoading: boolean;
  session: Session | null;
  user: User | null;
}

export interface AuthStore extends AuthState {
  readonly isAuthenticated: boolean;
  readonly ready: Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (redirect?: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    username: string,
    redirect?: string,
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  resendSignUpConfirmation: (email: string, redirect?: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
  signOut: (scope?: 'global' | 'local' | 'others') => Promise<void>;
  subscribe: (listener: () => void) => () => void;
}

const listeners = new Set<() => void>();
let state: AuthState = { isLoading: true, session: null, user: null };
let initialized = false;
let signInInFlight: Promise<void> | null = null;

let resolveReady: () => void = () => undefined;
const ready = new Promise<void>((resolve) => {
  resolveReady = resolve;
});

function update(next: AuthState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function initialize() {
  if (initialized) return;
  initialized = true;

  if (typeof window === 'undefined') {
    resolveReady();
    return;
  }

  const client = getSupabaseClient();
  if (!client) {
    resolveReady();
    return;
  }

  client.auth.getSession().then(({ data, error }) => {
    if (error) devLogger.error('Unable to restore Supabase session', error);
    update({
      isLoading: false,
      session: data.session,
      user: data.session?.user ?? null,
    });
    resolveReady();
  });

  client.auth.onAuthStateChange((_event, session) => {
    update({
      isLoading: false,
      session,
      user: session?.user ?? null,
    });
  });
}

initialize();

async function recordActivity(
  type: 'login' | 'logout' | 'password_reset' | 'password_changed',
) {
  try {
    await recordCurrentAccountActivity({ data: { type } });
  } catch (error) {
    devLogger.error('Unable to record account activity', error);
  }
}

export const authStore: AuthStore = {
  ready,

  get isLoading() {
    return state.isLoading;
  },

  get session() {
    return state.session;
  },

  get user() {
    return state.user;
  },

  get isAuthenticated() {
    return Boolean(state.session);
  },

  async signIn(email, password) {
    if (signInInFlight) return signInInFlight;

    signInInFlight = (async () => {
      const client = getSupabaseClient();
      if (!client) {
        throw new Error('Supabase auth is only available in the browser.');
      }
      const { error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      await recordActivity('login');
    })();

    try {
      await signInInFlight;
    } finally {
      signInInFlight = null;
    }
  },

  async signInWithGoogle(redirect) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }

    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getGoogleOAuthRedirectUrl(window.location.origin, redirect),
      },
    });
    if (error) throw error;
  },

  async signUp(email, password, username, redirect) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: { username },
        emailRedirectTo: getEmailConfirmationRedirectUrl(
          window.location.origin,
          redirect,
        ),
      },
    });
    if (error) throw error;
    return { needsEmailConfirmation: !data.session };
  },

  async resendSignUpConfirmation(email, redirect) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }

    const { error } = await client.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: getEmailConfirmationRedirectUrl(
          window.location.origin,
          redirect,
        ),
      },
    });
    if (error) throw error;
  },

  async signOut(scope = 'global') {
    const client = getSupabaseClient();
    if (!client) return;
    await recordActivity('logout');
    const { error } = await client.auth.signOut({ scope });
    if (error) {
      devLogger.error('[auth] sign_out_failed', {
        scope,
        name: error.name,
        code: error.code,
        status: error.status,
      });
      throw error;
    }
    devLogger.info('[auth] sign_out_succeeded', { scope });
  },

  async requestPasswordReset(email) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }

    const redirectTo = getPasswordRecoveryRedirectUrl(window.location.origin);
    devLogger.info('[auth] password_reset_request_started', {
      origin: window.location.origin,
    });

    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) {
      devLogger.error('[auth] password_reset_request_failed', {
        name: error.name,
        code: error.code,
        status: error.status,
      });
      throw error;
    }

    devLogger.info('[auth] password_reset_request_accepted');
    await requestAccountPasswordReset({ data: { email } });
  },

  async updatePassword(password) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }
    const { error } = await client.auth.updateUser({ password });
    if (error) {
      devLogger.error('[auth] password_update_failed', {
        name: error.name,
        code: error.code,
        status: error.status,
      });
      throw error;
    }
    devLogger.info('[auth] password_update_succeeded');
    await recordActivity('password_reset');
  },

  async changePassword(currentPassword, newPassword) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }

    const email = state.user?.email;
    if (!email) {
      throw new Error('Your account does not have an email address.');
    }

    await changePasswordAndRevokeOtherSessions(
      client,
      email,
      currentPassword,
      newPassword,
    );
    await recordActivity('password_changed');
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
