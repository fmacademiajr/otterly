import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

// useSession returns the current Supabase Auth session, or null when signed out.
// Subscribes to onAuthStateChange so the value updates after sign-in or sign-out.
export function useSession(): {
  session: Session | null;
  loading: boolean;
} {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!mounted) return;
      setSession(next);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { session, loading };
}

// Sign the current user out. onAuthStateChange fires with a null session, so
// useSession() updates and the Home auth gate redirects to /onboarding/welcome.
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// Sign in anonymously if no session exists. Returns the new (or existing) session.
// Used at app boot so even before the user types their name we have an auth row
// to attach the profile to.
export async function ensureAnonymousSession(): Promise<Session> {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;

  const { data: signInData, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!signInData.session) {
    throw new Error('signInAnonymously returned no session');
  }
  return signInData.session;
}
