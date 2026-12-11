import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './auth';
import { Lang, loc, Strings } from './content';
import { supabase } from './supabase';

type Saved = {
  lang: Lang | null;
  favorites: string[];
  /** leçon → nombre d'étoiles (1 à 3) */
  done: Record<string, number>;
  /** demandes de traduction envoyées depuis le traducteur */
  requests: string[];
  streak: number;
  lastDay: string | null;
};

const EMPTY: Saved = { lang: null, favorites: [], done: {}, requests: [], streak: 0, lastDay: null };
const KEY = 'xaleyi:v1';

type Store = Saved & {
  ready: boolean;
  s: Strings;
  setLang: (l: Lang | null) => void;
  toggleFav: (id: string) => void;
  isFav: (id: string) => boolean;
  finishLesson: (id: string, stars: number) => void;
  addRequest: (q: string) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState(false);

  // Chargement + série de jours
  useEffect(() => {
    (async () => {
      let saved = EMPTY;
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) saved = { ...EMPTY, ...JSON.parse(raw) };
      } catch {}
      const t = today();
      if (saved.lastDay !== t) {
        saved = { ...saved, streak: saved.lastDay === yesterday() ? saved.streak + 1 : 1, lastDay: t };
      }
      setData(saved);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  // ——— Sauvegarde dans le compte (Supabase, table user_state) ———
  const { user } = useAuth();
  const [synced, setSynced] = useState<string | null>(null);

  // À la connexion : on récupère la progression enregistrée dans le compte
  useEffect(() => {
    if (!supabase || !user || !ready) return;
    let off = false;
    supabase
      .from('user_state')
      .select('data')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data: row }) => {
        if (off) return;
        const remote = row?.data as Partial<Saved> | undefined;
        if (remote) {
          setData((d) => ({
            ...d,
            favorites: Array.from(new Set([...(remote.favorites ?? []), ...d.favorites])),
            done: { ...(remote.done ?? {}), ...d.done },
            requests: Array.from(new Set([...(remote.requests ?? []), ...d.requests])).slice(0, 200),
            streak: Math.max(remote.streak ?? 0, d.streak),
          }));
        }
        setSynced(user.id);
      });
    return () => {
      off = true;
    };
  }, [user, ready]);

  // À chaque changement : on enregistre (regroupé toutes les 2 secondes)
  useEffect(() => {
    if (!supabase || !user || synced !== user.id) return;
    const t = setTimeout(() => {
      supabase!
        .from('user_state')
        .upsert({ user_id: user.id, data, updated_at: new Date().toISOString() })
        .then(() => {});
    }, 2000);
    return () => clearTimeout(t);
  }, [data, user, synced]);

  const setLang = useCallback((lang: Lang | null) => setData((d) => ({ ...d, lang })), []);
  const toggleFav = useCallback(
    (id: string) =>
      setData((d) => ({
        ...d,
        favorites: d.favorites.includes(id) ? d.favorites.filter((f) => f !== id) : [id, ...d.favorites],
      })),
    [],
  );
  const finishLesson = useCallback(
    (id: string, stars: number) => setData((d) => ({ ...d, done: { ...d.done, [id]: Math.max(stars, d.done[id] ?? 0) } })),
    [],
  );
  const addRequest = useCallback(
    (q: string) => setData((d) => (d.requests.includes(q) ? d : { ...d, requests: [q, ...d.requests].slice(0, 200) })),
    [],
  );
  const reset = useCallback(() => setData((d) => ({ ...EMPTY, lang: d.lang, streak: 1, lastDay: today() })), []);

  const value = useMemo<Store>(
    () => ({
      ...data,
      ready,
      s: loc(data.lang).ui,
      setLang,
      toggleFav,
      isFav: (id) => data.favorites.includes(id),
      finishLesson,
      addRequest,
      reset,
    }),
    [data, ready, setLang, toggleFav, finishLesson, addRequest, reset],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('StoreProvider manquant');
  return v;
}
