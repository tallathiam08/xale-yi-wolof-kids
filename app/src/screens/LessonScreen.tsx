import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LESSONS } from '../content/lessons';
import { Phrase } from '../content/types';
import { useStore } from '../store';
import { C, F, R, shadow } from '../theme';
import { Button, Speaker, Stars } from '../ui';

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

type Q = { phrase: Phrase; options: Phrase[] };

export default function LessonScreen({ id, close, onNoVoice }: { id: string; close: () => void; onNoVoice: () => void }) {
  const lesson = LESSONS.find((l) => l.id === id)!;
  const { s, lang, isFav, toggleFav, finishLesson } = useStore();
  const l = lang ?? 'fr';
  const ins = useSafeAreaInsets();

  const [phase, setPhase] = useState<'learn' | 'quiz' | 'finish'>('learn');
  const [i, setI] = useState(0);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const quiz: Q[] = useMemo(() => {
    const pool = lesson.phrases;
    return shuffle(pool)
      .slice(0, Math.min(4, pool.length))
      .map((phrase) => ({
        phrase,
        options: shuffle([phrase, ...shuffle(pool.filter((x) => x.id !== phrase.id)).slice(0, 3)]),
      }));
  }, [lesson]);

  const total = lesson.phrases.length + quiz.length;
  const stepDone = phase === 'learn' ? i : phase === 'quiz' ? lesson.phrases.length + qi : total;
  const stars = score >= quiz.length ? 3 : score >= quiz.length - 1 ? 2 : 1;

  const header = (
    <View style={[styles.header, { paddingTop: ins.top + 10 }]}>
      <Pressable onPress={close} hitSlop={12} style={styles.close}>
        <Ionicons name="close" size={24} color={C.ink} />
      </Pressable>
      <View style={styles.barBg}>
        <View style={[styles.bar, { width: `${(stepDone / total) * 100}%`, backgroundColor: lesson.color }]} />
      </View>
      <Text style={styles.headerEmoji}>{lesson.emoji}</Text>
    </View>
  );

  // ——— Fin de leçon ———
  if (phase === 'finish') {
    return (
      <View style={[styles.screen, { paddingTop: ins.top }]}>
        <View style={styles.finish}>
          <Text style={{ fontSize: 72 }}>🎉</Text>
          <Text style={styles.finishTitle}>{s.finishTitle}</Text>
          <Stars n={stars} size={34} />
          <Text style={styles.finishText}>{s.finishText}</Text>
          <Text style={styles.finishScore}>
            {score} / {quiz.length}
          </Text>
        </View>
        <View style={{ padding: 24, paddingBottom: ins.bottom + 24 }}>
          <Button label={s.backHome} icon="home" onPress={close} />
        </View>
      </View>
    );
  }

  // ——— Quiz ———
  if (phase === 'quiz') {
    const q = quiz[qi];
    const answered = picked !== null;
    const next = () => {
      setPicked(null);
      if (qi + 1 < quiz.length) setQi(qi + 1);
      else {
        finishLesson(lesson.id, stars);
        setPhase('finish');
      }
    };
    return (
      <View style={styles.screen}>
        {header}
        <ScrollView contentContainerStyle={{ padding: 24 }}>
          <Text style={styles.kicker}>{s.quizTitle}</Text>
          <Text style={styles.quizQ}>{s.quizQ}</Text>
          <View style={styles.quizWord}>
            <Text style={styles.quizWo}>{q.phrase.wo}</Text>
            <Speaker id={q.phrase.id} size={48} onNoVoice={onNoVoice} />
          </View>
          {q.options.map((o) => {
            const good = o.id === q.phrase.id;
            const mine = picked === o.id;
            const bg = !answered ? '#fff' : good ? C.baobabSoft : mine ? C.dangerSoft : '#fff';
            const border = !answered ? C.line : good ? C.baobab : mine ? C.danger : C.line;
            return (
              <Pressable
                key={o.id}
                disabled={answered}
                onPress={() => {
                  setPicked(o.id);
                  if (good) setScore((x) => x + 1);
                }}
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: bg, borderColor: border, transform: [{ scale: pressed ? 0.98 : 1 }] },
                ]}
              >
                <Text style={styles.optionText}>{o.t[l]}</Text>
                {answered && good && <Ionicons name="checkmark-circle" size={24} color={C.baobab} />}
                {answered && mine && !good && <Ionicons name="close-circle" size={24} color={C.danger} />}
              </Pressable>
            );
          })}
          {answered && (
            <Text style={[styles.feedback, { color: picked === q.phrase.id ? C.baobab : C.danger }]}>
              {picked === q.phrase.id ? s.right : `${s.wrong} ${q.phrase.t[l]}`}
            </Text>
          )}
        </ScrollView>
        <View style={{ padding: 24, paddingBottom: ins.bottom + 24 }}>
          <Button label={s.continue} onPress={next} disabled={!answered} />
        </View>
      </View>
    );
  }

  // ——— Apprendre, une phrase à la fois ———
  const ph = lesson.phrases[i];
  const fav = isFav(ph.id);
  const next = () => {
    if (i + 1 < lesson.phrases.length) setI(i + 1);
    else setPhase('quiz');
  };
  return (
    <View style={styles.screen}>
      {header}
      <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center' }}>
        <Text style={styles.counter}>
          {i + 1} / {lesson.phrases.length}
        </Text>
        <View style={[styles.card, shadow]}>
          <View style={[styles.cardTop, { backgroundColor: lesson.color }]} />
          <Pressable onPress={() => toggleFav(ph.id)} hitSlop={12} style={styles.heart}>
            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={26} color={fav ? C.terracotta : C.inkSoft} />
          </Pressable>
          <Text style={styles.wo}>{ph.wo}</Text>
          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Speaker id={ph.id} size={64} withSlow onNoVoice={onNoVoice} />
          </View>
          <View style={styles.divider} />
          <Text style={styles.label}>{s.meaning}</Text>
          <Text style={styles.meaning}>{ph.t[l]}</Text>
          {ph.note && (
            <View style={styles.note}>
              <Text style={styles.noteLabel}>💡 {s.note}</Text>
              <Text style={styles.noteText}>{ph.note[l]}</Text>
            </View>
          )}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: ins.bottom + 24, flexDirection: 'row', gap: 12 }}>
        {i > 0 && (
          <Button label="" icon="arrow-back" kind="ghost" onPress={() => setI(i - 1)} style={{ width: 64, paddingHorizontal: 0 }} />
        )}
        <Button label={s.next} icon="arrow-forward" onPress={next} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10, gap: 14 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  barBg: { flex: 1, height: 12, borderRadius: 6, backgroundColor: C.line, overflow: 'hidden' },
  bar: { height: 12, borderRadius: 6 },
  headerEmoji: { fontSize: 24 },
  counter: { fontFamily: F.bodyBold, color: C.inkSoft, textAlign: 'center', marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: R.lg, padding: 26, paddingTop: 40, overflow: 'hidden' },
  cardTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 8 },
  heart: { position: 'absolute', top: 22, right: 20 },
  wo: { fontFamily: F.display, fontSize: 38, lineHeight: 46, color: C.ink, textAlign: 'center', marginTop: 10 },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 22 },
  label: { fontFamily: F.bodyBlack, fontSize: 12, letterSpacing: 1.5, color: C.inkSoft, textTransform: 'uppercase' },
  meaning: { fontFamily: F.bodyBold, fontSize: 22, color: C.ink, marginTop: 6, lineHeight: 29 },
  note: { backgroundColor: C.saffronSoft, borderRadius: R.sm, padding: 14, marginTop: 18 },
  noteLabel: { fontFamily: F.bodyBlack, color: C.ink, fontSize: 14 },
  noteText: { fontFamily: F.body, color: C.ink, fontSize: 15, marginTop: 4, lineHeight: 21 },
  kicker: { fontFamily: F.bodyBlack, fontSize: 12, letterSpacing: 2, color: C.terracotta, textTransform: 'uppercase' },
  quizQ: { fontFamily: F.displaySemi, fontSize: 22, color: C.ink, marginTop: 8 },
  quizWord: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.night,
    borderRadius: R.lg,
    padding: 22,
    marginVertical: 20,
  },
  quizWo: { fontFamily: F.display, fontSize: 28, color: '#fff', flex: 1, marginRight: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderRadius: R.md,
    padding: 18,
    marginBottom: 10,
  },
  optionText: { fontFamily: F.bodyBold, fontSize: 17, color: C.ink, flex: 1, marginRight: 8 },
  feedback: { fontFamily: F.bodyBlack, fontSize: 16, marginTop: 8, textAlign: 'center' },
  finish: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 14 },
  finishTitle: { fontFamily: F.display, fontSize: 34, color: C.ink, textAlign: 'center' },
  finishText: { fontFamily: F.body, fontSize: 18, color: C.inkSoft, textAlign: 'center' },
  finishScore: { fontFamily: F.bodyBlack, fontSize: 22, color: C.baobab },
});
