import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_NAME } from '../config';
import { dirStyle, loc, LOCALES } from '../content';
import { useStore } from '../store';
import { C, F, R } from '../theme';
import { Button, Diamond, Ornament } from '../ui';

export default function Welcome() {
  const { setLang } = useStore();
  const [pick, setPick] = useState('fr');
  const L = loc(pick);
  const ins = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={[styles.hero, { paddingTop: ins.top + 44 }]}>
          <Text style={styles.brand}>{APP_NAME.toUpperCase()}</Text>
          <Text style={styles.big}>Dalal ak jàmm</Text>
          <Diamond />
          <Text style={[styles.bigSub, dirStyle(pick)]}>{L.ui.welcomeTitle}</Text>
          <Text style={[styles.lead, dirStyle(pick)]}>{L.ui.welcomeText}</Text>
        </View>
        <Ornament />
        <View style={styles.sheet}>
          <Text style={[styles.q, dirStyle(pick)]}>{L.ui.chooseLang}</Text>
          <View style={styles.grid}>
            {LOCALES.map((l) => {
              const on = l.code === pick;
              return (
                <Pressable
                  key={l.code}
                  onPress={() => setPick(l.code)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={l.name}
                  style={({ pressed }) => [styles.lang, on && styles.langOn, pressed && { opacity: 0.8 }]}
                >
                  <Text style={{ fontSize: 22 }}>{l.flag}</Text>
                  <Text style={[styles.langName, on && { color: C.gold }]} numberOfLines={1}>
                    {l.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.hello, dirStyle(pick)]}>« {L.hello} »</Text>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: ins.bottom + 16 }]}>
        <Button label={L.ui.start} icon="arrow-forward" onPress={() => setLang(pick)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 28, paddingBottom: 34, alignItems: 'center', gap: 14 },
  brand: { color: C.gold, fontFamily: F.bodyBlack, letterSpacing: 3, fontSize: 12 },
  big: { color: C.ink, fontFamily: F.display, fontSize: 46, lineHeight: 52, textAlign: 'center' },
  bigSub: { color: C.gold, fontFamily: F.display, fontSize: 22, textAlign: 'center' },
  lead: { color: C.inkSoft, fontFamily: F.body, fontSize: 16, lineHeight: 24, textAlign: 'center', maxWidth: 360 },
  sheet: { padding: 22 },
  q: { fontFamily: F.display, fontSize: 20, color: C.ink, marginBottom: 16, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  lang: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.card,
  },
  langOn: { borderColor: C.gold, backgroundColor: C.goldSoft },
  langName: { flex: 1, fontFamily: F.bodyBold, fontSize: 15, color: C.ink },
  hello: { fontFamily: F.body, fontSize: 15, color: C.inkSoft, textAlign: 'center', marginTop: 18, fontStyle: 'italic' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
    paddingTop: 14,
    backgroundColor: 'rgba(14,13,11,0.92)',
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
});
