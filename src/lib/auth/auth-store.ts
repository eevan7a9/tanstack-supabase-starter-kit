import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '#/lib/supabase/client';

export interface AuthState {
  isLoading: boolean;
  session: Session | null;
  user: User | null;
}

export interface AuthStore extends AuthState {
  readonly isAuthenticated: boolean;
  readonly ready: Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    username: string,
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  signOut: () => Promise<void>;
  subscribe: (listener: () => void) => () => void;
}

const listeners = new Set<() => void>();
let state: AuthState = { isLoading: true, session: null, user: null };
let initialized = false;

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
    if (error) console.error('Unable to restore Supabase session', error);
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
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  async signUp(email, password, username) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    if (error) throw error;
    return { needsEmailConfirmation: !data.session };
  },

  async signOut() {
    const client = getSupabaseClient();
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
  },

  async requestPasswordReset(email) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    });
    if (error) throw error;
  },

  async updatePassword(password) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase auth is only available in the browser.');
    }
    const { error } = await client.auth.updateUser({ password });
    if (error) throw error;
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
