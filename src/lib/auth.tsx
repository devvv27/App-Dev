import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { auth, onAuthStateChanged } from '../firebase';

type Session = { loading: boolean; user: { uid: string; email: string | null } | null };

const AuthContext = createContext<Session>({ loading: true, user: null });
export const useAuth = () => use(AuthContext);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session>({ loading: true, user: null });
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) =>
        setSession({ loading: false, user: user && { uid: user.uid, email: user.email } }),
      ),
    [],
  );
  return <AuthContext value={session}>{children}</AuthContext>;
}

/** Plain messages for Firebase Auth errors. Login errors never say which part was wrong. */
export function authErrorMessage(error: unknown): string {
  switch ((error as { code?: string })?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Wrong email or password.';
    case 'auth/invalid-email':
      return 'Enter a valid email.';
    case 'auth/email-already-in-use':
      return 'That email already has an account. Try logging in.';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Choose a stronger password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
