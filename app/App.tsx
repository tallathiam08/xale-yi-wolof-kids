import Ionicons from '@expo/vector-icons/Ionicons';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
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
import { StoreProvider, useStore } from './src/store';
import { C, F, R, shadow } from './src/theme';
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
  const [tab, setTab] = useState<Tab>('learn');
  const [lesson, setLesson] = useState<string | null>(null);
  const [premium, setPremium] = useState(false);
  const toast = useToast();
  const ins = useSafeAreaInsets();
  const noVoice = () => toast.show(s.noVoice);

  if (!ready) {
    return (
      <View style={[styles.fill, { alignItems: 'center', justifyContent: 'center', backgroundColor: C.night }]}>
        <ActivityIndicator color={C.saffron} />
      </View>
    );
  }
  if (!lang) return <Welcome />;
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

      <View style={[styles.tabbar, shadow, { bottom: Math.max(ins.bottom, 12) }]}>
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
              <Ionicons name={on ? t.iconOn : t.icon} size={22} color={on ? '#fff' : C.inkSoft} />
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
    Nunito_500Medium,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    ...Ionicons.font,
  });

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <View style={styles.page}>
          <View style={styles.phone}>
            {loaded ? <Shell /> : <View style={[styles.fill, { backgroundColor: C.night }]} />}
          </View>
        </View>
        <StatusBar style="dark" />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // Sur ordinateur, l'appli s'affiche au centre, à la largeur d'un téléphone.
  page: { flex: 1, backgroundColor: Platform.OS === 'web' ? '#EFE5D5' : C.bg, alignItems: 'center' },
  phone: { flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 480 : undefined, backgroundColor: C.bg, overflow: 'hidden' },
  tabbar: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 64,
    borderRadius: R.pill,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tab: { height: 48, minWidth: 48, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  tabOn: { backgroundColor: C.ink },
  tabLabel: { color: '#fff', fontFamily: F.bodyBlack, fontSize: 14, marginLeft: 8 },
});
