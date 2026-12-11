import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BY_ID, dirStyle } from '../content';
import { useStore } from '../store';
import { C, F, R } from '../theme';
import { PhraseRow } from '../ui';

export default function Favorites({ onNoVoice }: { onNoVoice: () => void }) {
  const { s, lang, favorites } = useStore();
  const ins = useSafeAreaInsets();
  const list = favorites.map((id) => BY_ID[id]).filter(Boolean);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 120 }}>
      <Text style={[styles.title, dirStyle(lang)]}>{s.favTitle}</Text>
      {list.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={34} color={C.gold} />
          <Text style={[styles.emptyText, dirStyle(lang)]}>{s.favEmpty}</Text>
        </View>
      ) : (
        list.map((p) => <PhraseRow key={p.id} phrase={p} onNoVoice={onNoVoice} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 32, color: C.ink, marginBottom: 18 },
  empty: { alignItems: 'center', padding: 30, borderRadius: R.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, gap: 12 },
  emptyText: { fontFamily: F.bodyBold, fontSize: 15, color: C.inkSoft, textAlign: 'center' },
});
