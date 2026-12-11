import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRICE_MONTH, PRICE_YEAR } from '../config';
import { dirStyle, loc } from '../content';
import { useStore } from '../store';
import { C, F, R } from '../theme';
import { Button, Diamond, Ornament } from '../ui';


export default function Premium({ close }: { close: () => void }) {
  const { s, lang } = useStore();
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: ins.top + 16 }}>
        <Pressable onPress={close} hitSlop={12} style={styles.close}>
          <Ionicons name="close" size={22} color={C.ink} />
        </Pressable>
        <View style={{ alignItems: 'flex-start', marginTop: 24 }}>
          <Diamond />
        </View>
        <Text style={styles.title}>{s.premium}</Text>
        <Text style={[styles.text, dirStyle(lang)]}>{s.premiumText}</Text>
        <View style={{ marginVertical: 22, gap: 12 }}>
          {loc(lang).perks.map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="checkmark" size={20} color={C.gold} />
              <Text style={[styles.perk, dirStyle(lang)]}>{p}</Text>
            </View>
          ))}
        </View>
        <View style={styles.plans}>
          <View style={[styles.plan, { borderColor: C.gold, backgroundColor: C.goldSoft }]}>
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
      <Ornament opacity={0.45} />
      <View style={{ padding: 24, paddingBottom: ins.bottom + 24 }}>
        <Button label={s.premiumSoon} icon="time-outline" onPress={close} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  close: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: F.display, fontSize: 36, color: C.gold, marginTop: 14 },
  text: { fontFamily: F.body, fontSize: 16, color: C.inkSoft, marginTop: 8, lineHeight: 24 },
  perk: { fontFamily: F.bodyBold, fontSize: 15, color: C.ink, flex: 1 },
  plans: { flexDirection: 'row', gap: 12 },
  plan: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: R.md, padding: 18, alignItems: 'center', backgroundColor: C.card },
  planPrice: { fontFamily: F.display, fontSize: 26, color: C.ink },
  planPer: { fontFamily: F.body, fontSize: 13, color: C.inkSoft },
  badge: { position: 'absolute', top: -11, backgroundColor: C.gold, borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontFamily: F.bodyBlack, fontSize: 11, color: C.onGold },
});
