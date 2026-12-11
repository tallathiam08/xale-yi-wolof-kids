import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dirStyle, LOCALES } from '../content';
import { useStore } from '../store';
import { alpha, C, F, R } from '../theme';
import { Ornament } from '../ui';

export default function Me({ openPremium }: { openPremium: () => void }) {
  const { s, lang, setLang, reset } = useStore();
  const ins = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 120 }}>
      <Text style={[styles.title, dirStyle(lang)]}>{s.meTitle}</Text>

      <Pressable onPress={openPremium} style={({ pressed }) => [styles.premium, { transform: [{ scale: pressed ? 0.985 : 1 }] }]}>
        <View style={{ padding: 20, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.premiumTitle}>✦ {s.premium}</Text>
            <Text style={[styles.premiumText, dirStyle(lang)]}>{s.premiumText}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={C.gold} />
        </View>
        <Ornament opacity={0.45} />
      </Pressable>

      <Text style={[styles.section, dirStyle(lang)]}>
        {s.language} · {LOCALES.length}
      </Text>
      <View style={styles.grid}>
        {LOCALES.map((l) => {
          const on = lang === l.code;
          return (
            <Pressable
              key={l.code}
              onPress={() => setLang(l.code)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={l.name}
              style={[styles.lang, on && styles.langOn]}
            >
              <Text style={{ fontSize: 20 }}>{l.flag}</Text>
              <Text style={[styles.langName, on && { color: C.gold }]} numberOfLines={1}>
                {l.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.about}>
        <Text style={[styles.aboutText, dirStyle(lang)]}>🇸🇳  {s.about}</Text>
      </View>

      <Pressable onPress={reset} style={styles.reset}>
        <Ionicons name="refresh" size={16} color={C.faint} />
        <Text style={styles.resetText}>{s.reset}</Text>
      </Pressable>
      <Text style={styles.version}>Xale Yi · 1.1.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 32, color: C.ink, marginBottom: 18 },
  premium: { backgroundColor: C.raised, borderRadius: R.lg, borderWidth: 1, borderColor: alpha(C.gold, 0.4), overflow: 'hidden', marginBottom: 28 },
  premiumTitle: { fontFamily: F.display, fontSize: 22, color: C.gold },
  premiumText: { fontFamily: F.body, fontSize: 14, color: C.inkSoft, marginTop: 6, lineHeight: 20 },
  section: { fontFamily: F.bodyBlack, fontSize: 11, letterSpacing: 2.5, color: C.gold, textTransform: 'uppercase', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lang: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: R.sm,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.card,
  },
  langOn: { borderColor: C.gold, backgroundColor: C.goldSoft },
  langName: { flex: 1, fontFamily: F.bodyBold, fontSize: 14, color: C.ink },
  about: { borderLeftWidth: 2, borderLeftColor: C.gold, paddingVertical: 6, paddingLeft: 14, marginTop: 26 },
  aboutText: { fontFamily: F.body, fontSize: 14, color: C.inkSoft, lineHeight: 21 },
  reset: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 26, padding: 12 },
  resetText: { fontFamily: F.bodyBold, color: C.faint, fontSize: 14 },
  version: { fontFamily: F.body, color: C.faint, textAlign: 'center', marginTop: 2, fontSize: 12 },
});
