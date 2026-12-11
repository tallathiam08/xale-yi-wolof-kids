import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { POPULAR } from '../i18n';
import { search } from '../search';
import { useStore } from '../store';
import { C, F, R, shadow } from '../theme';
import { Button, PhraseRow, WaxBand } from '../ui';

export default function Translate({ onNoVoice, toast }: { onNoVoice: () => void; toast: (m: string) => void }) {
  const { s, lang, addRequest, requests } = useStore();
  const l = lang ?? 'fr';
  const ins = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const hits = useMemo(() => search(q, l), [q, l]);
  const trimmed = q.trim();
  const already = requests.includes(trimmed);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[styles.top, { paddingTop: ins.top + 18 }]}>
        <Text style={styles.title}>{s.translateTitle}</Text>
        <Text style={styles.hint}>{s.translateHint}</Text>
        <View style={[styles.inputBox, shadow]}>
          <Ionicons name="search" size={22} color={C.inkSoft} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={s.translatePh}
            placeholderTextColor="#9AA0B4"
            style={styles.input}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {q.length > 0 && (
            <Pressable onPress={() => setQ('')} hitSlop={10}>
              <Ionicons name="close-circle" size={22} color={C.inkSoft} />
            </Pressable>
          )}
        </View>
      </View>
      <WaxBand height={10} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
        {!trimmed && (
          <>
            <Text style={styles.section}>{s.popular}</Text>
            <View style={styles.chips}>
              {POPULAR[l].map((p) => (
                <Pressable key={p} onPress={() => setQ(p)} style={styles.chip}>
                  <Text style={styles.chipText}>{p}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {trimmed.length > 0 && hits.length > 0 && hits.map((h) => <PhraseRow key={h.phrase.id} phrase={h.phrase} onNoVoice={onNoVoice} />)}

        {trimmed.length > 0 && hits.length === 0 && (
          <View style={[styles.empty, shadow]}>
            <Text style={{ fontSize: 40 }}>🔎</Text>
            <Text style={styles.emptyText}>{s.noResult}</Text>
            <Text style={styles.emptyQ}>« {trimmed} »</Text>
            <Button
              label={already ? s.asked : s.askTranslation}
              icon={already ? 'checkmark' : 'paper-plane'}
              kind="soft"
              disabled={already}
              onPress={() => {
                addRequest(trimmed);
                toast(s.asked);
              }}
              style={{ marginTop: 8, alignSelf: 'stretch' }}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: C.night, paddingHorizontal: 20, paddingBottom: 22 },
  title: { fontFamily: F.display, fontSize: 30, color: '#fff' },
  hint: { fontFamily: F.body, fontSize: 15, color: '#C9CCE0', marginTop: 4, marginBottom: 16 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.md,
    paddingHorizontal: 16,
    height: 58,
    gap: 10,
  },
  input: { flex: 1, fontFamily: F.bodyBold, fontSize: 18, color: C.ink, height: '100%', outlineStyle: 'none' } as object,
  section: { fontFamily: F.bodyBlack, fontSize: 12, letterSpacing: 2, color: C.inkSoft, textTransform: 'uppercase', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { backgroundColor: '#fff', borderRadius: R.pill, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1, borderColor: C.line },
  chipText: { fontFamily: F.bodyBold, color: C.ink, fontSize: 15 },
  empty: { backgroundColor: '#fff', borderRadius: R.lg, padding: 24, alignItems: 'center', gap: 6 },
  emptyText: { fontFamily: F.bodyBold, fontSize: 17, color: C.ink, textAlign: 'center' },
  emptyQ: { fontFamily: F.displaySemi, fontSize: 18, color: C.terracotta, textAlign: 'center' },
});
