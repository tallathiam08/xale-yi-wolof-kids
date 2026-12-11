import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LANGS } from '../i18n';
import { useStore } from '../store';
import { C, F, R, shadow } from '../theme';
import { WaxBand } from '../ui';

export default function Me({ openPremium }: { openPremium: () => void }) {
  const { s, lang, setLang, reset } = useStore();
  const ins = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 18, paddingBottom: 120 }}>
      <Text style={styles.title}>{s.meTitle}</Text>

      <Pressable onPress={openPremium} style={({ pressed }) => [styles.premium, shadow, { transform: [{ scale: pressed ? 0.985 : 1 }] }]}>
        <WaxBand height={10} />
        <View style={{ padding: 20, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.premiumTitle}>✨ {s.premium}</Text>
            <Text style={styles.premiumText}>{s.premiumText}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={C.saffron} />
        </View>
      </Pressable>

      <Text style={styles.section}>{s.language}</Text>
      <View style={[styles.box, shadow]}>
        {LANGS.map((l, i) => (
          <Pressable key={l.code} onPress={() => setLang(l.code)} style={[styles.langRow, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
            <Text style={{ fontSize: 24 }}>{l.flag}</Text>
            <Text style={styles.langName}>{l.name}</Text>
            {lang === l.code && <Ionicons name="checkmark-circle" size={24} color={C.baobab} />}
          </Pressable>
        ))}
      </View>

      <View style={styles.about}>
        <Text style={styles.aboutText}>🇸🇳  {s.about}</Text>
      </View>

      <Pressable onPress={reset} style={styles.reset}>
        <Ionicons name="refresh" size={18} color={C.inkSoft} />
        <Text style={styles.resetText}>{s.reset}</Text>
      </Pressable>
      <Text style={styles.version}>Xale Yi · 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 32, color: C.ink, marginBottom: 18 },
  premium: { backgroundColor: C.night, borderRadius: R.lg, overflow: 'hidden', marginBottom: 26 },
  premiumTitle: { fontFamily: F.display, fontSize: 22, color: '#fff' },
  premiumText: { fontFamily: F.body, fontSize: 15, color: '#C9CCE0', marginTop: 4, lineHeight: 21 },
  section: { fontFamily: F.bodyBlack, fontSize: 12, letterSpacing: 2, color: C.inkSoft, textTransform: 'uppercase', marginBottom: 10 },
  box: { backgroundColor: '#fff', borderRadius: R.lg, overflow: 'hidden' },
  langRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  langName: { flex: 1, fontFamily: F.bodyBold, fontSize: 17, color: C.ink },
  about: { backgroundColor: C.baobabSoft, borderRadius: R.md, padding: 16, marginTop: 22 },
  aboutText: { fontFamily: F.bodyBold, fontSize: 15, color: C.baobab, lineHeight: 22 },
  reset: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 26, padding: 12 },
  resetText: { fontFamily: F.bodyBold, color: C.inkSoft, fontSize: 15 },
  version: { fontFamily: F.body, color: '#A4A9BC', textAlign: 'center', marginTop: 4, fontSize: 13 },
});
