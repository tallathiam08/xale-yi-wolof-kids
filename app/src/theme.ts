import { Platform } from 'react-native';

export const C = {
  bg: '#FBF5EC', // sable clair
  card: '#FFFFFF',
  ink: '#1D2440', // bleu nuit
  inkSoft: '#5B6178',
  line: '#EDE3D3',
  saffron: '#E8A33D',
  saffronSoft: '#FCEBD0',
  terracotta: '#D9653B',
  baobab: '#2F7D5B',
  baobabSoft: '#DDEFE6',
  night: '#1D2440',
  danger: '#C0392B',
  dangerSoft: '#F8E1DD',
};

export const F = {
  display: 'Fraunces_700Bold',
  displaySemi: 'Fraunces_600SemiBold',
  body: 'Nunito_500Medium',
  bodyBold: 'Nunito_700Bold',
  bodyBlack: 'Nunito_800ExtraBold',
};

export const shadow = Platform.select({
  web: { boxShadow: '0 6px 20px rgba(29,36,64,0.08)' } as object,
  default: {
    shadowColor: '#1D2440',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});

export const R = { sm: 12, md: 18, lg: 26, pill: 999 };
