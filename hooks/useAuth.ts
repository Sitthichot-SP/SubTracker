// Local-only MVP: no real auth, return a static local user so all screens compile unchanged.
export interface AuthState {
  user: { id: string; email: string | null } | null;
  session: null;
  loading: false;
}

const LOCAL_USER = { id: 'local', email: null };

export function useAuth() {
  return {
    user: LOCAL_USER,
    session: null as null,
    loading: false as const,
    signInWithEmail: async () => ({ error: null }),
    signUpWithEmail: async () => ({ error: null }),
    signInWithApple: async () => ({ error: null }),
    signOut: async () => {},
  };
}
