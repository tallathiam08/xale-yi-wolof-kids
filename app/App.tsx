import Ionicons from '@expo/vector-icons/Ionicons';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Favorites from './src/screens/Favorites';
import Home from './src/screens/Home';
import LessonScreen from './src/screens/LessonScreen';
import Me from './src/screens/Me';
import Premium from './src/screens/Premium';
import Translate from './src/screens/Translate';
import Welcome from './src/screens/Welcome';
import AuthScreen from './src/screens/AuthScreen';
import { AuthProvider, useAuth } from './src/auth';
import { SubscriptionProvider, useSub } from './src/subscription';
import { StoreProvider, useStore } from './src/store';
import { C, F, glow, R } from './src/theme';
import { useToast } from './src/ui';

type Tab = 'learn' | 'translate' | 'fav' | 'me';

const TABS: { key: Tab; icon: keyof typeof Ionicons.glyphMap; iconOn: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'learn', icon: 'book-outline', iconOn: 'book' },
  { key: 'translate', icon: 'language-outline', iconOn: 'language' },
  { key: 'fav', icon: 'heart-outline', iconOn: 'heart' },
  { key: 'me', icon: 'person-outline', iconOn: 'person' },
];

function Shell() {
  const { ready, lang, s } = useStore();
  const auth = useAuth();
  const sub = useSub();
  const [tab, setTab] = useState<Tab>('learn');
  const [lesson, setLesson] = useState<string | null>(null);
  const [premium, setPremium] = useState(false);
  const toast = useToast();
  const ins = useSafeAreaInsets();
  const noVoice = () => toast.show(s.noVoice);

  if (!ready || !auth.ready) {
    return (
      <View style={[styles.fill, { alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }]}>
        <ActivityIndicator color={C.gold} />
      </View>
    );
  }
  if (!lang) return <Welcome />;
  if (!auth.user) return <AuthScreen />;
  // Essai de 2 jours terminé et pas d'abonnement : l'écran de paiement bloque l'appli
  if (sub.status === 'expired') return <Premium />;
  if (premium) return <Premium close={() => setPremium(false)} />;
  if (lesson)
    return (
      <View style={styles.fill}>
        <LessonScreen id={lesson} close={() => setLesson(null)} onNoVoice={noVoice} />
        {toast.node}
      </View>
    );

  const label: Record<Tab, string> = { learn: s.tabLearn, translate: s.tabTranslate, fav: s.tabFav, me: s.tabMe };

  return (
    <View style={styles.fill}>
      {tab === 'learn' && <Home openLesson={setLesson} openPremium={() => setPremium(true)} onNoVoice={noVoice} />}
      {tab === 'translate' && <Translate onNoVoice={noVoice} toast={toast.show} />}
      {tab === 'fav' && <Favorites onNoVoice={noVoice} />}
      {tab === 'me' && <Me openPremium={() => setPremium(true)} />}

      <View style={[styles.tabbar, glow, { bottom: Math.max(ins.bottom, 12) }]}>
        {TABS.map((t) => {
          const on = tab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setTab(t.key)}
              accessibilityRole="tab"
              accessibilityLabel={label[t.key]}
              style={[styles.tab, on && styles.tabOn]}
            >
              <Ionicons name={on ? t.iconOn : t.icon} size={21} color={on ? C.onGold : C.inkSoft} />
              {on && <Text style={styles.tabLabel}>{label[t.key]}</Text>}
            </Pressable>
          );
        })}
      </View>
      {toast.node}
    </View>
  );
}

export default function App() {
  const [loaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Manrope_500Medium,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    ...Ionicons.font,
  });

  return (
    <SafeAreaProvider>
      <AuthProvider>
      <StoreProvider>
      <SubscriptionProvider>
        <View style={styles.page}>
          <View style={styles.phone}>
            {loaded ? <Shell /> : <View style={[styles.fill, { backgroundColor: C.bg }]} />}
          </View>
        </View>
        <StatusBar style="light" />
      </SubscriptionProvider>
      </StoreProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // Sur ordinateur, l'appli s'affiche au centre, à la largeur d'un téléphone.
  page: { flex: 1, backgroundColor: Platform.OS === 'web' ? C.page : C.bg, alignItems: 'center' },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    backgroundColor: C.bg,
    overflow: 'hidden',
    borderLeftWidth: Platform.OS === 'web' ? 1 : 0,
    borderRightWidth: Platform.OS === 'web' ? 1 : 0,
    borderColor: C.line,
  },
  tabbar: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 64,
    borderRadius: R.pill,
    backgroundColor: C.raised,
    borderWidth: 1,
    borderColor: C.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tab: { height: 48, minWidth: 48, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  tabOn: { backgroundColor: C.gold },
  tabLabel: { color: C.onGold, fontFamily: F.bodyBlack, fontSize: 13, marginLeft: 8 },
});
