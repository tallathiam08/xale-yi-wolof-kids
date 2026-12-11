import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_NAME } from '../config';
import { DICTIONARY, dirStyle, lessonText, LESSONS, meaning } from '../content';
import { useStore } from '../store';
import { formatLeft, useSub } from '../subscription';
import { alpha, C, F, glow, R } from '../theme';
import { Ornament, Speaker, Stars } from '../ui';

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
  const sub = useSub();
  const ins = useSafeAreaInsets();

  // Mot du jour : change chaque jour
  const word = useMemo(() => DICTIONARY[Math.floor(Date.now() / 864e5) % DICTIONARY.length], []);
  const learned = LESSONS.filter((x) => done[x.id]).reduce((n, x) => n + x.phrases.length, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 120 }}>
      <View style={[styles.top, { paddingTop: ins.top + 20 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={styles.brand}>{APP_NAME.toUpperCase()}</Text>
          <View style={styles.stats}>
            <Text style={styles.stat}>
              🔥 <Text style={styles.statNum}>{streak}</Text>
            </Text>
            <View style={styles.dot} />
            <Text style={styles.stat}>
              ✦ <Text style={styles.statNum}>{learned}</Text>
            </Text>
          </View>
        </View>
        <Text style={styles.hello}>{s.hello}</Text>
        <Text style={[styles.sub, dirStyle(lang)]}>{s.homeSub}</Text>
        {sub.status === 'trial' && (
          <Pressable onPress={openPremium} style={({ pressed }) => [styles.trial, pressed && { opacity: 0.8 }]}>
            <Ionicons name="hourglass-outline" size={16} color={C.gold} />
            <Text style={styles.trialText} numberOfLines={1}>
              {s.trialBadge} · {s.trialLeft} <Text style={styles.trialTime}>{formatLeft(sub.trialLeft, s.dayShort, s.hourShort)}</Text>
            </Text>
            <Text style={styles.trialCta}>{s.subscribe} →</Text>
          </Pressable>
        )}
      </View>

      {/* Mot du jour */}
      <View style={[styles.wotd, glow]}>
        <Text style={[styles.wotdLabel, dirStyle(lang)]}>{s.wordOfDay}</Text>
        <Text style={styles.wotdWo}>{word.wo}</Text>
        <Text style={[styles.wotdT, dirStyle(lang)]}>{meaning(lang, word.id)}</Text>
        <View style={{ position: 'absolute', right: 20, bottom: 20 }}>
          <Speaker id={word.id} size={54} filled onNoVoice={onNoVoice} />
        </View>
        <View style={{ marginTop: 18, marginHorizontal: -22, marginBottom: -22 }}>
          <Ornament opacity={0.45} />
        </View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {LESSONS.map((lesson, i) => {
          const stars = done[lesson.id] ?? 0;
          const t = lessonText(lang, lesson.id);
          return (
            <Pressable
              key={lesson.id}
              onPress={() => openLesson(lesson.id)}
              accessibilityRole="button"
              accessibilityLabel={t.title}
              style={({ pressed }) => [styles.card, { transform: [{ scale: pressed ? 0.985 : 1 }] }]}
            >
              <View style={[styles.num, { borderColor: alpha(lesson.color, 0.5) }]}>
                <Text style={{ fontSize: 26 }}>{lesson.emoji}</Text>
              </View>
              <View style={{ flex: 1, marginHorizontal: 14 }}>
                <Text style={[styles.meta, { color: lesson.color }]}>
                  {String(i + 1).padStart(2, '0')} · {lesson.phrases.length} {s.phrases}
                </Text>
                <Text style={[styles.title, dirStyle(lang)]}>{t.title}</Text>
                <Text style={[styles.cardSub, dirStyle(lang)]} numberOfLines={2}>
                  {t.subtitle}
                </Text>
                {stars > 0 && (
                  <View style={{ marginTop: 6 }}>
                    <Stars n={stars} />
                  </View>
                )}
              </View>
              <Ionicons name="chevron-forward" size={20} color={C.faint} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: 24, paddingBottom: 6 },
  brand: { color: C.gold, fontFamily: F.bodyBlack, letterSpacing: 3, fontSize: 12 },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: R.pill,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  stat: { fontFamily: F.body, color: C.inkSoft, fontSize: 14 },
  statNum: { fontFamily: F.bodyBlack, color: C.ink },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: C.faint },
  hello: { fontFamily: F.display, fontSize: 36, color: C.ink, marginTop: 22 },
  sub: { fontFamily: F.body, fontSize: 16, color: C.inkSoft, marginTop: 4 },
  trial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: alpha(C.gold, 0.35),
    backgroundColor: C.goldSoft,
  },
  trialText: { flex: 1, fontFamily: F.bodyBold, fontSize: 13, color: C.inkSoft },
  trialTime: { fontFamily: F.bodyBlack, color: C.ink },
  trialCta: { fontFamily: F.bodyBlack, fontSize: 13, color: C.gold },
  wotd: {
    margin: 20,
    borderRadius: R.lg,
    backgroundColor: C.raised,
    borderWidth: 1,
    borderColor: alpha(C.gold, 0.35),
    padding: 22,
    overflow: 'hidden',
  },
  wotdLabel: { color: C.gold, fontFamily: F.bodyBlack, fontSize: 11, letterSpacing: 2.5 },
  wotdWo: { color: C.ink, fontFamily: F.display, fontSize: 34, marginTop: 10, marginRight: 70 },
  wotdT: { color: C.inkSoft, fontFamily: F.body, fontSize: 16, marginTop: 4, marginRight: 70 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: R.lg,
    borderWidth: 1,
    borderColor: C.line,
    padding: 14,
    marginBottom: 12,
  },
  num: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  meta: { fontFamily: F.bodyBold, fontSize: 11, letterSpacing: 1 },
  title: { fontFamily: F.display, fontSize: 20, color: C.ink, marginTop: 3 },
  cardSub: { fontFamily: F.body, fontSize: 14, color: C.inkSoft, marginTop: 2, lineHeight: 19 },
});
