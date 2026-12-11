import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Lang } from './content/types';
import { STRINGS, Strings } from './i18n';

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
  setLang: (l: Lang) => void;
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

  const setLang = useCallback((lang: Lang) => setData((d) => ({ ...d, lang })), []);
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
      s: STRINGS[data.lang ?? 'fr'],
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
