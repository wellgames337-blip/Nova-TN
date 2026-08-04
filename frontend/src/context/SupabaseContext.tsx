// src/context/SupabaseContext.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { createClient, SupabaseClient, Session } from '@supabase/supabase-js';

interface SupabaseContextProps {
  supabase: SupabaseClient;
  session: Session | null;
  sessionLoading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpWithPassword: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithMagicLink: (email: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const SupabaseContext = createContext<SupabaseContextProps | undefined>(undefined);

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (typeof window !== 'undefined' && (!SUPABASE_URL || !SUPABASE_ANON_KEY)) {
  // Loud, obvious failure instead of silently pointing at a placeholder
  // project — every auth call would otherwise fail with a confusing network
  // error. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in
  // frontend/.env.local (see .env.example).
  // eslint-disable-next-line no-console
  console.error(
    '[NOVA] Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. Auth and data calls will fail until these are set.'
  );
}

/** The URL Supabase should send the user back to after a magic link or OAuth
 * redirect. Must exactly match an entry in supabase/config.toml's
 * auth.additional_redirect_urls (or the Dashboard's allow-list in
 * production) or Supabase will reject the redirect. */
function getRedirectUrl(path: string) {
  if (typeof window === 'undefined') return undefined;
  return `${window.location.origin}${path}`;
}

export const SupabaseProvider = ({ children }: { children: ReactNode }) => {
  const [supabase] = useState(() =>
    createClient(SUPABASE_URL || 'https://your-project.supabase.co', SUPABASE_ANON_KEY || 'public-anon-key', {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  );
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setSessionLoading(false);
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [supabase]);

  // All of these use Supabase Auth's built-in client SDK — no edge function
  // or backend change required.
  const signInWithPassword: SupabaseContextProps['signInWithPassword'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUpWithPassword: SupabaseContextProps['signUpWithPassword'] = async (email, password) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: getRedirectUrl('/profile') },
    });
    return { error: error?.message ?? null };
  };

  const signInWithMagicLink: SupabaseContextProps['signInWithMagicLink'] = async (email) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: getRedirectUrl('/profile') },
    });
    return { error: error?.message ?? null };
  };

  const signInWithGoogle: SupabaseContextProps['signInWithGoogle'] = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getRedirectUrl('/profile') },
    });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  // Forgot-password flow, step 1: email the user a recovery link. Supabase
  // sends them to /reset-password with a recovery session in the URL.
  const sendPasswordReset: SupabaseContextProps['sendPasswordReset'] = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getRedirectUrl('/reset-password'),
    });
    return { error: error?.message ?? null };
  };

  // Forgot-password flow, step 2: called from /reset-password once the
  // recovery session (from the emailed link) is active.
  const updatePassword: SupabaseContextProps['updatePassword'] = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error?.message ?? null };
  };

  return (
    <SupabaseContext.Provider
      value={{
        supabase,
        session,
        sessionLoading,
        signInWithPassword,
        signUpWithPassword,
        signInWithMagicLink,
        signInWithGoogle,
        sendPasswordReset,
        updatePassword,
        signOut,
      }}
    >
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
};
