import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseBrowser, isBrowserSupabaseConfigured, isGoogleAuthEnabled } from '../lib/supabase.ts';

export interface AuthUserView {
  id: string;
  email: string | null;
  fullName: string | null;
  isGuest: boolean;
  isDemoUser: boolean;
}

interface AuthContextValue {
  user: AuthUserView | null;
  session: Session | null;
  loading: boolean;
  isLiveAuth: boolean;
  googleOAuthEnabled: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInAsGuest: () => Promise<AuthUserView>;
  upgradeGuestWithEmail: (email: string, password: string, fullName?: string) => Promise<void>;
  upgradeGuestWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  ensureAuthenticatedOrGuest: () => Promise<AuthUserView>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapSupabaseUser(u: User | null): AuthUserView | null {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email ?? null,
    fullName: (u.user_metadata?.full_name as string) || (u.user_metadata?.name as string) || null,
    isGuest: Boolean(u.is_anonymous),
    isDemoUser: false,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const supabase = getSupabaseBrowser();
  const isLiveAuth = isBrowserSupabaseConfigured && Boolean(supabase);

  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AuthUserView | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setUser(mapSupabaseUser(data.session?.user ?? null));
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setUser(mapSupabaseUser(nextSession?.user ?? null));
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [supabase, queryClient]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        setUser({
          id: 'demo-user-email',
          email,
          fullName: email.split('@')[0],
          isGuest: false,
          isDemoUser: true,
        });
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    },
    [supabase]
  );

  const registerWithEmail = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (!supabase) {
        setUser({
          id: 'demo-user-email',
          email,
          fullName,
          isGuest: false,
          isDemoUser: true,
        });
        return;
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw new Error(error.message);
    },
    [supabase]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!supabase || !isGoogleAuthEnabled) {
      throw new Error('Google sign-in is not configured yet. Please use Guest or Email login.');
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth`,
      },
    });
    if (error) throw new Error(error.message);
  }, [supabase]);

  const signInAsGuest = useCallback(async (): Promise<AuthUserView> => {
    if (!supabase) {
      const demoGuest: AuthUserView = {
        id: 'demo-guest-user',
        email: null,
        fullName: 'Guest Shopper',
        isGuest: true,
        isDemoUser: true,
      };
      setUser(demoGuest);
      return demoGuest;
    }

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) {
      throw new Error(
        error?.message ||
          'Guest sign-in requires Anonymous Sign-Ins enabled in Supabase Authentication settings.'
      );
    }
    const mapped = mapSupabaseUser(data.user)!;
    setSession(data.session ?? null);
    setUser(mapped);
    return mapped;
  }, [supabase]);

  const upgradeGuestWithEmail = useCallback(
    async (email: string, password: string, fullName?: string) => {
      if (!supabase) {
        setUser((prev) => ({
          id: prev?.id || 'demo-guest-user',
          email,
          fullName: fullName || prev?.fullName || email.split('@')[0],
          isGuest: false,
          isDemoUser: true,
        }));
        return;
      }
      const { data, error } = await supabase.auth.updateUser({
        email,
        password,
        data: fullName ? { full_name: fullName } : undefined,
      });
      if (error) throw new Error(error.message);
      if (data.user) {
        setUser(mapSupabaseUser(data.user));
      }
    },
    [supabase]
  );

  const upgradeGuestWithGoogle = useCallback(async () => {
    if (!supabase || !isGoogleAuthEnabled) {
      throw new Error('Google sign-in is not configured yet.');
    }
    const { error } = await supabase.auth.linkIdentity({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/profile`,
      },
    });
    if (error) throw new Error(error.message);
  }, [supabase]);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    queryClient.clear();
  }, [supabase, queryClient]);

  const ensureAuthenticatedOrGuest = useCallback(async (): Promise<AuthUserView> => {
    if (user) return user;
    return signInAsGuest();
  }, [user, signInAsGuest]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isLiveAuth,
        googleOAuthEnabled: isGoogleAuthEnabled,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        signInAsGuest,
        upgradeGuestWithEmail,
        upgradeGuestWithGoogle,
        signOut,
        ensureAuthenticatedOrGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
