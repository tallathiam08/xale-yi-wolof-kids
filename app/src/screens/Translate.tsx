import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BY_LANG, dirStyle, loc } from '../content';
import { search } from '../search';
import { useStore } from '../store';
import { C, F, R } from '../theme';
import { Button, Ornament, PhraseRow } from '../ui';

export default function Translate({ onNoVoice, toast }: { onNoVoice: () => void; toast: (m: string) => void }) {
  const { s, lang, addRequest, requests } = useStore();
  const ins = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const hits = useMemo(() => search(q, lang ?? 'fr'), [q, lang]);
  const trimmed = q.trim();
  const already = requests.includes(trimmed);
  // Si le mot a été reconnu dans une autre langue, on l'indique (ex. 🇩🇪 Deutsch)
  const other = hits[0] && hits[0].from !== 'wo' && hits[0].from !== lang ? BY_LANG[hits[0].from] : null;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[styles.top, { paddingTop: ins.top + 20 }]}>
        <Text style={[styles.title, dirStyle(lang)]}>{s.translateTitle}</Text>
        <Text style={[styles.hint, dirStyle(lang)]}>{s.translateHint}</Text>
        <View style={styles.inputBox}>
          <Ionicons name="search" size={20} color={C.gold} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={s.translatePh}
            placeholderTextColor={C.faint}
            style={[styles.input, dirStyle(lang)]}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            selectionColor={C.gold}
          />
          {q.length > 0 && (
            <Pressable onPress={() => setQ('')} hitSlop={10} accessibilityLabel="clear">
              <Ionicons name="close-circle" size={20} color={C.faint} />
            </Pressable>
          )}
        </View>
        <Text style={styles.langs}>
          {loc(lang).flag} + 20 🌍 → 🇸🇳 Wolof
        </Text>
      </View>
      <Ornament opacity={0.4} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
        {!trimmed && (
          <>
            <Text style={[styles.section, dirStyle(lang)]}>{s.popular}</Text>
            <View style={styles.chips}>
              {loc(lang).popular.map((p) => (
                <Pressable key={p} onPress={() => setQ(p)} style={({ pressed }) => [styles.chip, pressed && { borderColor: C.gold }]}>
                  <Text style={styles.chipText}>{p}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {other && (
          <Text style={styles.detected}>
            {other.flag} {other.name}
          </Text>
        )}

        {trimmed.length > 0 && hits.map((h) => <PhraseRow key={h.phrase.id} phrase={h.phrase} onNoVoice={onNoVoice} />)}

        {trimmed.length > 0 && hits.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={34} color={C.gold} />
            <Text style={[styles.emptyText, dirStyle(lang)]}>{s.noResult}</Text>
            <Text style={styles.emptyQ}>« {trimmed} »</Text>
            <Button
              label={already ? s.asked : s.askTranslation}
              icon={already ? 'checkmark' : 'paper-plane-outline'}
              kind="soft"
              disabled={already}
              onPress={() => {
                addRequest(trimmed);
                toast(s.asked);
              }}
              style={{ marginTop: 10, alignSelf: 'stretch' }}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingBottom: 18 },
  title: { fontFamily: F.display, fontSize: 32, color: C.ink },
  hint: { fontFamily: F.body, fontSize: 15, color: C.inkSoft, marginTop: 4, marginBottom: 16 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.gold,
    paddingHorizontal: 16,
    height: 58,
    gap: 10,
  },
  input: { flex: 1, fontFamily: F.bodyBold, fontSize: 18, color: C.ink, height: '100%', outlineStyle: 'none' } as object,
  langs: { fontFamily: F.bodyBold, fontSize: 12, color: C.faint, marginTop: 10, letterSpacing: 0.5 },
  section: { fontFamily: F.bodyBlack, fontSize: 11, letterSpacing: 2.5, color: C.gold, textTransform: 'uppercase', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { borderRadius: R.pill, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  chipText: { fontFamily: F.bodyBold, color: C.ink, fontSize: 15 },
  detected: { fontFamily: F.bodyBold, fontSize: 13, color: C.inkSoft, marginBottom: 10 },
  empty: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: R.lg, padding: 24, alignItems: 'center', gap: 8 },
  emptyText: { fontFamily: F.bodyBold, fontSize: 16, color: C.ink, textAlign: 'center' },
  emptyQ: { fontFamily: F.display, fontSize: 18, color: C.gold, textAlign: 'center' },
});
