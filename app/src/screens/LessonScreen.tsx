import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dirStyle, LESSONS, meaning, note, Phrase } from '../content';
import { useStore } from '../store';
import { alpha, C, F, R } from '../theme';
import { Button, Diamond, Speaker, Stars } from '../ui';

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
          <Text style={{ fontSize: 64 }}>✨</Text>
          <Diamond />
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
            const bg = !answered ? C.card : good ? C.goodSoft : mine ? C.dangerSoft : C.card;
            const border = !answered ? C.line : good ? C.good : mine ? C.danger : C.line;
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
                <Text style={[styles.optionText, dirStyle(lang)]}>{meaning(lang, o.id)}</Text>
                {answered && good && <Ionicons name="checkmark-circle" size={24} color={C.good} />}
                {answered && mine && !good && <Ionicons name="close-circle" size={24} color={C.danger} />}
              </Pressable>
            );
          })}
          {answered && (
            <Text style={[styles.feedback, { color: picked === q.phrase.id ? C.good : C.danger }]}>
              {picked === q.phrase.id ? s.right : `${s.wrong} ${meaning(lang, q.phrase.id)}`}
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
        <View style={[styles.card, { borderColor: alpha(lesson.color, 0.4) }]}>
          <View style={[styles.cardTop, { backgroundColor: lesson.color }]} />
          <Pressable onPress={() => toggleFav(ph.id)} hitSlop={12} style={styles.heart}>
            <Ionicons name={fav ? 'heart' : 'heart-outline'} size={26} color={fav ? C.gold : C.faint} />
          </Pressable>
          <Text style={styles.wo}>{ph.wo}</Text>
          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Speaker id={ph.id} size={64} withSlow filled onNoVoice={onNoVoice} />
          </View>
          <View style={{ marginVertical: 24 }}>
            <Diamond />
          </View>
          <Text style={[styles.label, dirStyle(lang)]}>{s.meaning}</Text>
          <Text style={[styles.meaning, dirStyle(lang)]}>{meaning(lang, ph.id)}</Text>
          {note(lang, ph.id) && (
            <View style={styles.note}>
              <Text style={[styles.noteLabel, dirStyle(lang)]}>✦ {s.note}</Text>
              <Text style={[styles.noteText, dirStyle(lang)]}>{note(lang, ph.id)}</Text>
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
  close: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  barBg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: C.line, overflow: 'hidden' },
  bar: { height: 4, borderRadius: 2 },
  headerEmoji: { fontSize: 22 },
  counter: { fontFamily: F.bodyBold, color: C.faint, textAlign: 'center', marginBottom: 14, letterSpacing: 2, fontSize: 12 },
  card: { backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, padding: 26, paddingTop: 44, overflow: 'hidden' },
  cardTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  heart: { position: 'absolute', top: 20, right: 20 },
  wo: { fontFamily: F.display, fontSize: 40, lineHeight: 48, color: C.ink, textAlign: 'center', marginTop: 6 },
  label: { fontFamily: F.bodyBlack, fontSize: 11, letterSpacing: 2, color: C.gold, textTransform: 'uppercase', textAlign: 'center' },
  meaning: { fontFamily: F.bodyBold, fontSize: 21, color: C.ink, marginTop: 8, lineHeight: 29, textAlign: 'center' },
  note: { backgroundColor: C.goldSoft, borderRadius: R.sm, padding: 14, marginTop: 20 },
  noteLabel: { fontFamily: F.bodyBlack, color: C.gold, fontSize: 13 },
  noteText: { fontFamily: F.body, color: C.ink, fontSize: 15, marginTop: 4, lineHeight: 21 },
  kicker: { fontFamily: F.bodyBlack, fontSize: 11, letterSpacing: 2.5, color: C.gold, textTransform: 'uppercase' },
  quizQ: { fontFamily: F.display, fontSize: 22, color: C.ink, marginTop: 8 },
  quizWord: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.raised,
    borderWidth: 1,
    borderColor: alpha(C.gold, 0.35),
    borderRadius: R.lg,
    padding: 22,
    marginVertical: 20,
  },
  quizWo: { fontFamily: F.display, fontSize: 28, color: C.ink, flex: 1, marginRight: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: R.md,
    padding: 18,
    marginBottom: 10,
  },
  optionText: { fontFamily: F.bodyBold, fontSize: 16, color: C.ink, flex: 1, marginRight: 8 },
  feedback: { fontFamily: F.bodyBlack, fontSize: 16, marginTop: 8, textAlign: 'center' },
  finish: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 16 },
  finishTitle: { fontFamily: F.display, fontSize: 34, color: C.ink, textAlign: 'center' },
  finishText: { fontFamily: F.body, fontSize: 17, color: C.inkSoft, textAlign: 'center' },
  finishScore: { fontFamily: F.display, fontSize: 26, color: C.gold },
});
