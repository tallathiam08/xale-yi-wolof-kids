import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FREE_LESSONS, PREMIUM_LOCK } from '../config';
import { LESSONS } from '../content/lessons';
import { DICTIONARY } from '../content/words';
import { useStore } from '../store';
import { C, F, R, shadow } from '../theme';
import { Speaker, Stars, WaxBand } from '../ui';

export default function Home({
  openLesson,
  openPremium,
  onNoVoice,
}: {
  openLesson: (id: string) => void;
  openPremium: () => void;
  onNoVoice: () => void;
}) {
  const { s, lang, streak, done } = useStore();
  const ins = useSafeAreaInsets();
  const l = lang ?? 'fr';

  // Mot du jour : change chaque jour
  const word = useMemo(() => {
    const day = Math.floor(Date.now() / 864e5);
    return DICTIONARY[day % DICTIONARY.length];
  }, []);

  const learned = LESSONS.filter((x) => done[x.id]).reduce((n, x) => n + x.phrases.length, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 120 }}>
      <View style={[styles.top, { paddingTop: ins.top + 18 }]}>
        <Text style={styles.brand}>XALE YI</Text>
        <Text style={styles.hello}>{s.hello}</Text>
        <Text style={styles.sub}>{s.homeSub}</Text>
        <View style={styles.stats}>
          <View style={styles.chip}>
            <Text style={styles.chipIcon}>🔥</Text>
            <Text style={styles.chipText}>
              <Text style={styles.chipNum}>{streak}</Text> {s.streak}
            </Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipIcon}>⭐</Text>
            <Text style={styles.chipText}>
              <Text style={styles.chipNum}>{learned}</Text> {s.learned}
            </Text>
          </View>
        </View>
      </View>

      {/* Mot du jour */}
      <View style={[styles.wotd, shadow]}>
        <WaxBand height={12} />
        <View style={{ padding: 20, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.wotdLabel}>☀️  {s.wordOfDay}</Text>
            <Text style={styles.wotdWo}>{word.wo}</Text>
            <Text style={styles.wotdT}>{word.t[l]}</Text>
          </View>
          <Speaker id={word.id} size={58} dark onNoVoice={onNoVoice} />
        </View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {LESSONS.map((lesson, i) => {
          const locked = PREMIUM_LOCK && i >= FREE_LESSONS;
          const stars = done[lesson.id] ?? 0;
          return (
            <Pressable
              key={lesson.id}
              onPress={() => (locked ? openPremium() : openLesson(lesson.id))}
              style={({ pressed }) => [styles.card, shadow, { transform: [{ scale: pressed ? 0.985 : 1 }] }]}
            >
              <View style={[styles.emojiBox, { backgroundColor: lesson.color + '22' }]}>
                <Text style={{ fontSize: 30 }}>{lesson.emoji}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.num}>
                  {String(i + 1).padStart(2, '0')} · {lesson.phrases.length} {s.phrases}
                </Text>
                <Text style={styles.title}>{lesson.title[l]}</Text>
                <Text style={styles.cardSub} numberOfLines={2}>
                  {lesson.subtitle[l]}
                </Text>
                {stars > 0 && (
                  <View style={{ marginTop: 6 }}>
                    <Stars n={stars} />
                  </View>
                )}
              </View>
              {locked ? (
                <View style={styles.lock}>
                  <Ionicons name="lock-closed" size={14} color={C.ink} />
                </View>
              ) : (
                <Ionicons name="chevron-forward" size={22} color={lesson.color} />
              )}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingBottom: 8 },
  brand: { color: C.terracotta, fontFamily: F.bodyBlack, letterSpacing: 4, fontSize: 12 },
  hello: { fontFamily: F.display, fontSize: 34, color: C.ink, marginTop: 8 },
  sub: { fontFamily: F.body, fontSize: 17, color: C.inkSoft, marginTop: 4 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 16, flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: R.pill,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: C.line,
  },
  chipIcon: { fontSize: 15, marginRight: 6 },
  chipText: { fontFamily: F.body, color: C.inkSoft, fontSize: 14 },
  chipNum: { fontFamily: F.bodyBlack, color: C.ink },
  wotd: { margin: 20, borderRadius: R.lg, backgroundColor: C.night, overflow: 'hidden' },
  wotdLabel: { color: C.saffron, fontFamily: F.bodyBlack, fontSize: 12, letterSpacing: 2 },
  wotdWo: { color: '#fff', fontFamily: F.display, fontSize: 32, marginTop: 6 },
  wotdT: { color: '#C9CCE0', fontFamily: F.body, fontSize: 16, marginTop: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: R.lg,
    padding: 16,
    marginBottom: 14,
  },
  emojiBox: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: F.bodyBold, fontSize: 12, color: C.inkSoft, letterSpacing: 0.5 },
  title: { fontFamily: F.display, fontSize: 21, color: C.ink, marginTop: 2 },
  cardSub: { fontFamily: F.body, fontSize: 14, color: C.inkSoft, marginTop: 2 },
  lock: {
    backgroundColor: C.saffronSoft,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
