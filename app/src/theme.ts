import { Platform } from 'react-native';

// Design « sombre et élégant » : noir chaud, ivoire et or, fins motifs wax.
export const C = {
  page: '#050504', // autour de l'appli sur ordinateur
  bg: '#0E0D0B',
  card: '#181612',
  raised: '#211E18',
  line: '#2E2A22',
  ink: '#F3ECDF', // ivoire
  inkSoft: '#A59D8E',
  faint: '#6E675B',
  gold: '#D8B46A',
  goldDeep: '#B8924A',
  goldSoft: 'rgba(216,180,106,0.12)',
  onGold: '#17130B',
  terracotta: '#CF7A52',
  good: '#7DB894',
  goodSoft: 'rgba(125,184,148,0.14)',
  danger: '#E07A6E',
  dangerSoft: 'rgba(224,122,110,0.14)',
};

export const F = {
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  body: 'Manrope_500Medium',
  bodyBold: 'Manrope_700Bold',
  bodyBlack: 'Manrope_800ExtraBold',
};

/** Un léger halo doré plutôt qu'une ombre (invisible sur fond noir) */
export const glow = Platform.select({
  web: { boxShadow: '0 10px 30px rgba(0,0,0,0.45)' } as object,
  default: { shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
});

export const R = { sm: 12, md: 18, lg: 24, pill: 999 };

/** Couleur + transparence (#RRGGBB → rgba) */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
