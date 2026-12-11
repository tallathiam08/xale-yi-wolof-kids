import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRICE_MONTH, PRICE_YEAR } from '../config';
import { useStore } from '../store';
import { C, F, R } from '../theme';
import { Button, WaxBand } from '../ui';

const PERKS: Record<string, string[]> = {
  fr: ['Toutes les leçons, et les nouvelles chaque mois', 'Traducteur illimité', 'Toutes les voix, au ralenti aussi', 'Un seul abonnement pour toute la famille'],
  en: ['All lessons, plus new ones every month', 'Unlimited translator', 'All voices, slow mode too', 'One subscription for the whole family'],
  it: ['Tutte le lezioni, e nuove ogni mese', 'Traduttore illimitato', 'Tutte le voci, anche al rallentatore', 'Un solo abbonamento per tutta la famiglia'],
  es: ['Todas las lecciones, y nuevas cada mes', 'Traductor ilimitado', 'Todas las voces, también despacio', 'Una sola suscripción para toda la familia'],
};

export default function Premium({ close }: { close: () => void }) {
  const { s, lang } = useStore();
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.night }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: ins.top + 16 }}>
        <Pressable onPress={close} hitSlop={12} style={styles.close}>
          <Ionicons name="close" size={24} color="#fff" />
        </Pressable>
        <Text style={{ fontSize: 54, marginTop: 10 }}>✨</Text>
        <Text style={styles.title}>{s.premium}</Text>
        <Text style={styles.text}>{s.premiumText}</Text>
        <View style={{ marginVertical: 22, gap: 12 }}>
          {PERKS[lang ?? 'fr'].map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="checkmark-circle" size={24} color={C.saffron} />
              <Text style={styles.perk}>{p}</Text>
            </View>
          ))}
        </View>
        <View style={styles.plans}>
          <View style={[styles.plan, { borderColor: C.saffron }]}>
            <Text style={styles.planPrice}>{PRICE_YEAR}</Text>
            <Text style={styles.planPer}>{s.premiumYear}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>−33 %</Text>
            </View>
          </View>
          <View style={styles.plan}>
            <Text style={styles.planPrice}>{PRICE_MONTH}</Text>
            <Text style={styles.planPer}>{s.premiumMonth}</Text>
          </View>
        </View>
      </ScrollView>
      <WaxBand height={14} />
      <View style={{ backgroundColor: C.bg, padding: 24, paddingBottom: ins.bottom + 24 }}>
        <Button label={s.premiumSoon} icon="time-outline" onPress={close} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.display, fontSize: 34, color: '#fff', marginTop: 8 },
  text: { fontFamily: F.body, fontSize: 17, color: '#C9CCE0', marginTop: 8, lineHeight: 25 },
  perk: { fontFamily: F.bodyBold, fontSize: 16, color: '#fff', flex: 1 },
  plans: { flexDirection: 'row', gap: 12 },
  plan: { flex: 1, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', borderRadius: R.md, padding: 18, alignItems: 'center' },
  planPrice: { fontFamily: F.display, fontSize: 26, color: '#fff' },
  planPer: { fontFamily: F.body, fontSize: 14, color: '#C9CCE0' },
  badge: { position: 'absolute', top: -12, backgroundColor: C.saffron, borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontFamily: F.bodyBlack, fontSize: 12, color: C.ink },
});
