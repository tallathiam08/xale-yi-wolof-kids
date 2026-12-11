import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lang } from '../content/types';
import { LANGS, STRINGS } from '../i18n';
import { useStore } from '../store';
import { C, F, R } from '../theme';
import { Button, WaxBand } from '../ui';

export default function Welcome() {
  const { setLang } = useStore();
  const [pick, setPick] = useState<Lang>('fr');
  const s = STRINGS[pick];
  const ins = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: C.night }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.hero, { paddingTop: ins.top + 40 }]}>
          <Text style={styles.logoSmall}>XALE YI</Text>
          <Text style={styles.big}>Dalal ak jàmm</Text>
          <Text style={styles.bigSub}>{s.welcomeTitle}</Text>
          <Text style={styles.lead}>{s.welcomeText}</Text>
        </View>
        <WaxBand height={20} />
        <View style={[styles.sheet, { paddingBottom: ins.bottom + 24 }]}>
          <Text style={styles.q}>{s.chooseLang}</Text>
          {LANGS.map((l) => {
            const on = l.code === pick;
            return (
              <Pressable
                key={l.code}
                onPress={() => setPick(l.code)}
                style={[styles.lang, on && { borderColor: C.ink, backgroundColor: '#fff' }]}
              >
                <Text style={{ fontSize: 28 }}>{l.flag}</Text>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.langName}>{l.name}</Text>
                  <Text style={styles.langHello}>{l.hello}</Text>
                </View>
                <Ionicons
                  name={on ? 'checkmark-circle' : 'ellipse-outline'}
                  size={26}
                  color={on ? C.baobab : C.line}
                />
              </Pressable>
            );
          })}
          <Button label={s.start} icon="arrow-forward" onPress={() => setLang(pick)} style={{ marginTop: 12 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 28, paddingBottom: 36 },
  logoSmall: { color: C.saffron, fontFamily: F.bodyBlack, letterSpacing: 4, fontSize: 13, marginBottom: 18 },
  big: { color: '#fff', fontFamily: F.display, fontSize: 44, lineHeight: 50 },
  bigSub: { color: C.saffron, fontFamily: F.displaySemi, fontSize: 24, marginTop: 6 },
  lead: { color: '#C9CCE0', fontFamily: F.body, fontSize: 17, lineHeight: 25, marginTop: 14, maxWidth: 420 },
  sheet: { flex: 1, backgroundColor: C.bg, padding: 24 },
  q: { fontFamily: F.displaySemi, fontSize: 21, color: C.ink, marginBottom: 16 },
  lang: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: R.md,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#F4ECDF',
    marginBottom: 10,
  },
  langName: { fontFamily: F.bodyBlack, fontSize: 17, color: C.ink },
  langHello: { fontFamily: F.body, fontSize: 14, color: C.inkSoft, marginTop: 2 },
});
