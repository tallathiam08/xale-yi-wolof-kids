/**
 * Réglages de l'appli.
 * Les clés viennent du fichier app/.env (voir .env.example) — jamais écrites ici en dur.
 * Sans clés Supabase, l'appli tourne en « mode test » : comptes et paiement simulés.
 */
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** Clés publiques RevenueCat (abonnements App Store, Play Store et web) */
export const REVENUECAT_KEYS = {
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS ?? '',
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID ?? '',
  web: process.env.EXPO_PUBLIC_REVENUECAT_WEB ?? '',
};
/** Nom du droit d'accès dans RevenueCat */
export const ENTITLEMENT = 'premium';

export const DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

/** Essai gratuit à partir de la création du compte */
export const TRIAL_DAYS = 2;

/** Prix affiché si le store ne répond pas (le vrai prix vient de l'App Store / Play Store) */
export const PRICE_MONTH = '9,99 $';

/** Nom de l'appli affiché à l'écran */
export const APP_NAME = 'Apprendre le wolof';
