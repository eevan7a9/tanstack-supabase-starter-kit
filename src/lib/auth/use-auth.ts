import { useSyncExternalStore } from 'react';
import { authStore } from './auth-store';
import type { AuthStore } from './auth-store';

// This must stay stable during hydration. Reading the live store here can race
// with Supabase restoring a browser session, causing the first client render to
// differ from the HTML rendered on the server.
const serverAuthSnapshot: AuthStore = {
  isLoading: true,
  session: null,
  user: null,
  isAuthenticated: false,
  ready: Promise.resolve(),
  signIn: (...args) => authStore.signIn(...args),
  signInWithGoogle: (...args) => authStore.signInWithGoogle(...args),
  signUp: (...args) => authStore.signUp(...args),
  resendSignUpConfirmation: (...args) =>
    authStore.resendSignUpConfirmation(...args),
  requestPasswordReset: (...args) => authStore.requestPasswordReset(...args),
  updatePassword: (...args) => authStore.updatePassword(...args),
  changePassword: (...args) => authStore.changePassword(...args),
  signOut: (scope) => authStore.signOut(scope),
  subscribe: () => () => undefined,
};

export function useAuth() {
  return useSyncExternalStore(
    authStore.subscribe,
    () => authStore,
    () => serverAuthSnapshot,
  );
}
