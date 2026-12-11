import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { DEMO } from './config';
import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

export type User = { id: string; email: string; createdAt: string };

type Auth = {
  ready: boolean;
  demo: boolean;
  user: User | null;
  signUp: (email: string, password: string) => Promise<'ok' | 'confirm'>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWith: (provider: 'google' | 'apple') => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  /** Mode test seulement : fait comme si le compte avait été créé il y a plus de 2 jours */
  demoExpireTrial: () => Promise<void>;
};

const Ctx = createContext<Auth | null>(null);
const DEMO_KEY = 'xaleyi:demo-user';

const toUser = (u: { id: string; email?: string | null; created_at: string } | null | undefined): User | null =>
  u ? { id: u.id, email: u.email ?? '', createdAt: u.created_at } : null;

/** Après la connexion Google / Apple dans le navigateur, on récupère la session */
async function finishOAuth(url: string) {
  const code = new URL(url).searchParams.get('code');
  if (code) await supabase!.auth.exchangeCodeForSession(code);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!supabase) {
      AsyncStorage.getItem(DEMO_KEY)
        .then((raw) => setUser(raw ? JSON.parse(raw) : null))
        .catch(() => {})
        .finally(() => setReady(true));
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(toUser(data.session?.user));
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(toUser(session?.user)));
    return () => data.subscription.unsubscribe();
  }, []);

  const demoLogin = useCallback(async (email: string) => {
    const u: User = { id: 'demo-' + Date.now(), email, createdAt: new Date().toISOString() };
    await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(u)).catch(() => {});
    setUser(u);
  }, []);

  const signUp = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        await demoLogin(email);
        return 'ok' as const;
      }
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      return data.session ? ('ok' as const) : ('confirm' as const);
    },
    [demoLogin],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) return demoLogin(email);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    [demoLogin],
  );

  const signInWith = useCallback(
    async (provider: 'google' | 'apple') => {
      if (!supabase) return demoLogin(provider === 'google' ? 'test@gmail.com' : 'test@icloud.com');

      // iPhone : la fenêtre native « Se connecter avec Apple »
      if (provider === 'apple' && Platform.OS === 'ios') {
        const Apple = await import('expo-apple-authentication');
        const raw = Crypto.randomUUID();
        const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
        const cred = await Apple.signInAsync({
          requestedScopes: [Apple.AppleAuthenticationScope.EMAIL, Apple.AppleAuthenticationScope.FULL_NAME],
          nonce: hashed,
        });
        if (!cred.identityToken) throw new Error('apple');
        const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken, nonce: raw });
        if (error) throw error;
        return;
      }

      // Web : redirection classique, la session est lue au retour
      if (Platform.OS === 'web') {
        const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.href } });
        if (error) throw error;
        return;
      }

      // Android (et Apple sur Android) : page de connexion dans le navigateur, retour vers xaleyi://auth
      const redirectTo = Linking.createURL('auth');
      const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
      if (error || !data.url) throw error ?? new Error('oauth');
      const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (res.type === 'success') await finishOAuth(res.url);
    },
    [demoLogin],
  );

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) {
      await AsyncStorage.removeItem(DEMO_KEY).catch(() => {});
      setUser(null);
      return;
    }
    await supabase.auth.signOut();
  }, []);

  const deleteAccount = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.rpc('delete_my_account');
      if (error) throw error;
    }
    await signOut();
  }, [signOut]);

  const demoExpireTrial = useCallback(async () => {
    if (supabase || !user) return;
    const u = { ...user, createdAt: new Date(Date.now() - 3 * 864e5).toISOString() };
    await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(u)).catch(() => {});
    setUser(u);
  }, [user]);

  const value = useMemo(
    () => ({ ready, demo: DEMO, user, signUp, signIn, signInWith, resetPassword, signOut, deleteAccount, demoExpireTrial }),
    [ready, user, signUp, signIn, signInWith, resetPassword, signOut, deleteAccount, demoExpireTrial],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('AuthProvider manquant');
  return v;
}
