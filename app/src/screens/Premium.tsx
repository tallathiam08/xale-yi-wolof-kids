import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_NAME } from '../config';
import { useAuth } from '../auth';
import { dirStyle, loc } from '../content';
import { useStore } from '../store';
import { useSub } from '../subscription';
import { alpha, C, F, R } from '../theme';
import { Button, Diamond, Ornament } from '../ui';

/**
 * L'écran d'abonnement.
 * - close fourni : ouvert depuis « Moi », on peut le fermer.
 * - close absent : l'essai est fini, l'écran bloque l'appli jusqu'au paiement.
 */
export default function Premium({ close }: { close?: () => void }) {
  const { s, lang } = useStore();
  const { signOut, demo } = useAuth();
  const sub = useSub();
  const ins = useSafeAreaInsets();
  const [err, setErr] = useState(false);
  const ended = !close;

  const buy = async () => {
    setErr(false);
    const ok = await sub.purchase();
    if (ok) close?.();
    else setErr(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: ins.top + 16 }}>
        {close ? (
          <Pressable onPress={close} hitSlop={12} style={styles.close} accessibilityLabel={s.cancel}>
            <Ionicons name="close" size={22} color={C.ink} />
          </Pressable>
        ) : (
          <Text style={styles.brand}>{APP_NAME.toUpperCase()}</Text>
        )}
        <View style={{ alignItems: 'flex-start', marginTop: 24 }}>
          <Diamond />
        </View>
        <Text style={[styles.title, dirStyle(lang)]}>{ended ? s.trialEndedTitle : s.premium}</Text>
        <Text style={[styles.text, dirStyle(lang)]}>{ended ? s.trialEndedText : s.premiumText}</Text>
        <View style={{ marginVertical: 22, gap: 12 }}>
          {loc(lang).perks.map((p) => (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="checkmark" size={20} color={C.gold} />
              <Text style={[styles.perk, dirStyle(lang)]}>{p}</Text>
            </View>
          ))}
        </View>
        <View style={styles.plan}>
          <Text style={styles.planName}>✦ {s.premium}</Text>
          <Text style={styles.planPrice}>
            {sub.price}
            <Text style={styles.planPer}> {s.premiumMonth}</Text>
          </Text>
          <Text style={[styles.planNote, dirStyle(lang)]}>{s.cancelAnytime}</Text>
        </View>
      </ScrollView>
      <Ornament opacity={0.45} />
      <View style={{ padding: 24, paddingBottom: ins.bottom + 18, gap: 4 }}>
        {sub.status === 'premium' ? (
          <Button label={s.premiumActive} icon="checkmark-circle" kind="soft" onPress={() => close?.()} />
        ) : sub.canBuy ? (
          <Button label={sub.busy ? '…' : `${s.subscribe} · ${sub.price}`} onPress={buy} disabled={sub.busy} />
        ) : (
          <Text style={[styles.info, dirStyle(lang)]}>{s.subscribeInApp}</Text>
        )}
        {err && <Text style={styles.err}>{s.purchaseError}</Text>}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18, marginTop: 8 }}>
          <Pressable onPress={() => sub.restore()} hitSlop={8}>
            <Text style={styles.link}>{s.restore}</Text>
          </Pressable>
          {ended && (
            <Pressable onPress={() => signOut()} hitSlop={8}>
              <Text style={styles.link}>{s.signOut}</Text>
            </Pressable>
          )}
        </View>
        {demo && <Text style={styles.demo}>{s.demoNote}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  close: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  brand: { color: C.gold, fontFamily: F.bodyBlack, letterSpacing: 3, fontSize: 12, marginTop: 10 },
  title: { fontFamily: F.display, fontSize: 34, color: C.gold, marginTop: 14, lineHeight: 40 },
  text: { fontFamily: F.body, fontSize: 16, color: C.inkSoft, marginTop: 8, lineHeight: 24 },
  perk: { fontFamily: F.bodyBold, fontSize: 15, color: C.ink, flex: 1 },
  plan: {
    borderWidth: 1,
    borderColor: C.gold,
    backgroundColor: alpha(C.gold, 0.08),
    borderRadius: R.lg,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  planName: { fontFamily: F.bodyBlack, fontSize: 12, letterSpacing: 2, color: C.gold },
  planPrice: { fontFamily: F.display, fontSize: 40, color: C.ink },
  planPer: { fontFamily: F.body, fontSize: 16, color: C.inkSoft },
  planNote: { fontFamily: F.body, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  info: { fontFamily: F.bodyBold, fontSize: 15, color: C.ink, textAlign: 'center', paddingVertical: 12 },
  err: { fontFamily: F.bodyBold, fontSize: 14, color: C.danger, textAlign: 'center', marginTop: 8 },
  link: { fontFamily: F.bodyBold, fontSize: 14, color: C.inkSoft, textDecorationLine: 'underline' },
  demo: { color: C.terracotta, fontFamily: F.bodyBold, fontSize: 12, textAlign: 'center', marginTop: 10 },
});
