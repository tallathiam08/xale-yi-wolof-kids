import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { hasVoice, useSpeaker } from './audio/useSpeaker';
import { dirStyle, meaning, Phrase } from './content';
import { useStore } from './store';
import { C, F, R } from './theme';

/** Fin ornement doré inspiré du wax : une ligne et une frise de losanges */
export function Ornament({ width = 600, color = C.gold, opacity = 0.7 }: { width?: number; color?: string; opacity?: number }) {
  const h = 12;
  const step = 16;
  const n = Math.ceil(width / step);
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = i * step + step / 2;
    d += `M${x} 2 L${x + 4} 6 L${x} 10 L${x - 4} 6 Z `;
  }
  return (
    <View style={{ height: h, overflow: 'hidden', opacity }}>
      <Svg width={n * step} height={h}>
        <Line x1={0} y1={6} x2={n * step} y2={6} stroke={color} strokeWidth={0.6} />
        <Path d={d} stroke={color} strokeWidth={1} fill={C.bg} />
      </Svg>
    </View>
  );
}

/** Petit séparateur centré : — ◆ — */
export function Diamond({ color = C.gold }: { color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
      <View style={{ height: 1, width: 36, backgroundColor: color, opacity: 0.5 }} />
      <View style={{ width: 7, height: 7, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
      <View style={{ height: 1, width: 36, backgroundColor: color, opacity: 0.5 }} />
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  icon,
  style,
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'soft' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  disabled?: boolean;
}) {
  const bg = kind === 'primary' ? C.gold : kind === 'soft' ? C.goldSoft : 'transparent';
  const fg = kind === 'primary' ? C.onGold : kind === 'soft' ? C.gold : C.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label || undefined}
      style={({ pressed }) => [
        st.btn,
        { backgroundColor: bg, opacity: disabled ? 0.35 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        kind === 'ghost' && { borderWidth: 1, borderColor: C.line },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={19} color={fg} style={{ marginRight: label ? 8 : 0 }} />}
      {!!label && <Text style={[st.btnText, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}

/** Petit message temporaire en bas de l'écran */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const op = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!msg) return;
    Animated.timing(op, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    const t = setTimeout(() => {
      Animated.timing(op, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setMsg(null));
    }, 1800);
    return () => clearTimeout(t);
  }, [msg]);
  const node = msg ? (
    <Animated.View pointerEvents="none" style={[st.toast, { opacity: op }]}>
      <Text style={st.toastText}>{msg}</Text>
    </Animated.View>
  ) : null;
  return { show: setMsg, node };
}

/** Bouton haut-parleur (et option « lentement ») */
export function Speaker({
  id,
  size = 56,
  withSlow,
  onNoVoice,
  filled,
}: {
  id: string;
  size?: number;
  withSlow?: boolean;
  onNoVoice?: () => void;
  filled?: boolean;
}) {
  const speak = useSpeaker();
  const available = hasVoice(id);
  const go = (slow: boolean) => {
    if (!speak(id, slow)) onNoVoice?.();
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Pressable
        onPress={() => go(false)}
        accessibilityRole="button"
        accessibilityLabel="play"
        style={({ pressed }) => [
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: filled ? C.gold : 'transparent',
            borderWidth: filled ? 0 : 1.2,
            borderColor: C.gold,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: available ? (pressed ? 0.8 : 1) : 0.75,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <Ionicons name="volume-high" size={size * 0.4} color={filled ? C.onGold : C.gold} />
      </Pressable>
      {withSlow && (
        <Pressable
          onPress={() => go(true)}
          accessibilityRole="button"
          accessibilityLabel="slow"
          style={({ pressed }) => [st.slow, { opacity: available ? (pressed ? 0.7 : 1) : 0.6 }]}
        >
          <Text style={{ fontSize: 17 }}>🐢</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Une phrase : wolof en grand, traduction, cœur */
export function PhraseRow({ phrase, onNoVoice }: { phrase: Phrase; onNoVoice?: () => void }) {
  const { lang, isFav, toggleFav } = useStore();
  const fav = isFav(phrase.id);
  return (
    <View style={st.row}>
      <Speaker id={phrase.id} size={42} onNoVoice={onNoVoice} />
      <View style={{ flex: 1, marginHorizontal: 14 }}>
        <Text style={st.rowWo}>{phrase.wo}</Text>
        <Text style={[st.rowT, dirStyle(lang)]}>{meaning(lang, phrase.id)}</Text>
      </View>
      <Pressable hitSlop={12} onPress={() => toggleFav(phrase.id)} accessibilityLabel="favorite">
        <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? C.gold : C.faint} />
      </Pressable>
    </View>
  );
}

export function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {[1, 2, 3].map((i) => (
        <Ionicons key={i} name={i <= n ? 'star' : 'star-outline'} size={size} color={i <= n ? C.gold : C.line} />
      ))}
    </View>
  );
}

export const st = StyleSheet.create({
  btn: {
    height: 56,
    borderRadius: R.pill,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontFamily: F.bodyBlack, fontSize: 16, letterSpacing: 0.3 },
  toast: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    backgroundColor: C.raised,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: R.pill,
    maxWidth: '86%',
  },
  toastText: { color: C.ink, fontFamily: F.bodyBold, fontSize: 15, textAlign: 'center' },
  slow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    padding: 14,
    marginBottom: 10,
  },
  rowWo: { fontFamily: F.display, fontSize: 20, color: C.ink },
  rowT: { fontFamily: F.body, fontSize: 15, color: C.inkSoft, marginTop: 3 },
});
