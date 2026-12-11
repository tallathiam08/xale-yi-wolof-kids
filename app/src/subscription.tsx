import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import type { PurchasesPackage } from 'react-native-purchases';
import { useAuth } from './auth';
import { DEMO, ENTITLEMENT, PRICE_MONTH, REVENUECAT_KEYS, TRIAL_DAYS } from './config';

type Status = 'trial' | 'premium' | 'expired';

type Sub = {
  status: Status;
  /** millisecondes restantes d'essai (0 si fini) */
  trialLeft: number;
  price: string;
  /** false si on ne peut pas payer ici (ex. web sans clé RevenueCat) */
  canBuy: boolean;
  busy: boolean;
  purchase: () => Promise<boolean>;
  restore: () => Promise<boolean>;
};

const Ctx = createContext<Sub | null>(null);
const DEMO_PREMIUM = 'xaleyi:demo-premium';

const rcKey = () =>
  Platform.OS === 'ios' ? REVENUECAT_KEYS.ios : Platform.OS === 'android' ? REVENUECAT_KEYS.android : REVENUECAT_KEYS.web;

async function rc() {
  return (await import('react-native-purchases')).default;
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [premium, setPremium] = useState(false);
  const [pkg, setPkg] = useState<PurchasesPackage | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const hasStore = !DEMO && !!rcKey();

  // L'horloge de l'essai avance toute seule
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  // Connexion au store (RevenueCat) avec l'identifiant du compte
  useEffect(() => {
    setNow(Date.now());
    if (!user) {
      setPremium(false);
      return;
    }
    if (DEMO) {
      AsyncStorage.getItem(DEMO_PREMIUM + user.id).then((v) => setPremium(v === '1')).catch(() => {});
      return;
    }
    if (!hasStore) return;
    let off = false;
    (async () => {
      try {
        const P = await rc();
        if (!(await P.isConfigured())) P.configure({ apiKey: rcKey(), appUserID: user.id });
        else await P.logIn(user.id);
        const info = await P.getCustomerInfo();
        if (!off) setPremium(!!info.entitlements.active[ENTITLEMENT]);
        P.addCustomerInfoUpdateListener((i) => setPremium(!!i.entitlements.active[ENTITLEMENT]));
        const offerings = await P.getOfferings();
        const monthly = offerings.current?.monthly ?? offerings.current?.availablePackages[0] ?? null;
        if (!off) setPkg(monthly);
      } catch {}
    })();
    return () => {
      off = true;
    };
  }, [user, hasStore]);

  const trialEnd = user ? new Date(user.createdAt).getTime() + TRIAL_DAYS * 864e5 : 0;
  const trialLeft = Math.min(TRIAL_DAYS * 864e5, Math.max(0, trialEnd - now));
  const status: Status = premium ? 'premium' : trialLeft > 0 ? 'trial' : 'expired';

  const purchase = useCallback(async () => {
    if (!user) return false;
    if (DEMO) {
      await AsyncStorage.setItem(DEMO_PREMIUM + user.id, '1').catch(() => {});
      setPremium(true);
      return true;
    }
    if (!pkg) return false;
    setBusy(true);
    try {
      const P = await rc();
      const { customerInfo } = await P.purchasePackage(pkg);
      const ok = !!customerInfo.entitlements.active[ENTITLEMENT];
      setPremium(ok);
      return ok;
    } catch {
      return false;
    } finally {
      setBusy(false);
    }
  }, [user, pkg]);

  const restore = useCallback(async () => {
    if (DEMO || !hasStore) return premium;
    setBusy(true);
    try {
      const P = await rc();
      const info = await P.restorePurchases();
      const ok = !!info.entitlements.active[ENTITLEMENT];
      setPremium(ok);
      return ok;
    } catch {
      return false;
    } finally {
      setBusy(false);
    }
  }, [hasStore, premium]);

  const value = useMemo<Sub>(
    () => ({
      status,
      trialLeft,
      price: pkg?.product.priceString ?? PRICE_MONTH,
      canBuy: DEMO || (hasStore && !!pkg),
      busy,
      purchase,
      restore,
    }),
    [status, trialLeft, pkg, hasStore, busy, purchase, restore],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSub() {
  const v = useContext(Ctx);
  if (!v) throw new Error('SubscriptionProvider manquant');
  return v;
}

/** « 1 j 23 h » dans la langue de l'utilisateur */
export function formatLeft(ms: number, d: string, h: string) {
  const hours = Math.max(1, Math.round(ms / 36e5));
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return days > 0 ? `${days} ${d} ${rest} ${h}` : `${rest} ${h}`;
}
