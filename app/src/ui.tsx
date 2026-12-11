import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { hasVoice, useSpeaker } from './audio/useSpeaker';
import { Phrase } from './content/types';
import { useStore } from './store';
import { C, F, R, shadow } from './theme';

/** Bande décorative inspirée des tissus wax */
export function WaxBand({ height = 18, color = C.saffron, accent = C.terracotta }: { height?: number; color?: string; accent?: string }) {
  const n = 24;
  const w = height * 2;
  return (
    <View style={{ height, overflow: 'hidden' }}>
      <Svg width={n * w} height={height}>
        <Rect x={0} y={0} width={n * w} height={height} fill={color} />
        {Array.from({ length: n }).map((_, i) => (
          <React.Fragment key={i}>
            <Path d={`M${i * w} ${height} L${i * w + height} 0 L${i * w + w} ${height} Z`} fill={accent} opacity={0.9} />
            <Circle cx={i * w + height} cy={height * 0.7} r={height * 0.14} fill={C.bg} />
          </React.Fragment>
        ))}
      </Svg>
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
  const bg = kind === 'primary' ? C.ink : kind === 'soft' ? C.saffronSoft : 'transparent';
  const fg = kind === 'primary' ? '#fff' : C.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        st.btn,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        kind === 'ghost' && { borderWidth: 1.5, borderColor: C.line },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={20} color={fg} style={{ marginRight: label ? 8 : 0 }} />}
      <Text style={[st.btnText, { color: fg }]}>{label}</Text>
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
  dark,
}: {
  id: string;
  size?: number;
  withSlow?: boolean;
  onNoVoice?: () => void;
  dark?: boolean;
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
        style={({ pressed }) => [
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: dark ? C.saffron : C.ink,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: available ? (pressed ? 0.8 : 1) : 0.55,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <Ionicons name="volume-high" size={size * 0.42} color={dark ? C.ink : '#fff'} />
      </Pressable>
      {withSlow && (
        <Pressable
          onPress={() => go(true)}
          style={({ pressed }) => [st.slow, { opacity: available ? (pressed ? 0.7 : 1) : 0.55 }]}
        >
          <Text style={{ fontSize: 18 }}>🐢</Text>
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
    <View style={[st.row, shadow]}>
      <Speaker id={phrase.id} size={44} onNoVoice={onNoVoice} />
      <View style={{ flex: 1, marginHorizontal: 14 }}>
        <Text style={st.rowWo}>{phrase.wo}</Text>
        <Text style={st.rowT}>{phrase.t[lang ?? 'fr']}</Text>
      </View>
      <Pressable hitSlop={12} onPress={() => toggleFav(phrase.id)}>
        <Ionicons name={fav ? 'heart' : 'heart-outline'} size={24} color={fav ? C.terracotta : C.inkSoft} />
      </Pressable>
    </View>
  );
}

export function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3].map((i) => (
        <Ionicons key={i} name={i <= n ? 'star' : 'star-outline'} size={size} color={i <= n ? C.saffron : C.line} />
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
  btnText: { fontFamily: F.bodyBlack, fontSize: 17, letterSpacing: 0.2 },
  toast: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    backgroundColor: C.ink,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: R.pill,
    maxWidth: '86%',
  },
  toastText: { color: '#fff', fontFamily: F.bodyBold, fontSize: 15, textAlign: 'center' },
  slow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.saffronSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: R.md,
    padding: 14,
    marginBottom: 12,
  },
  rowWo: { fontFamily: F.displaySemi, fontSize: 19, color: C.ink },
  rowT: { fontFamily: F.body, fontSize: 15, color: C.inkSoft, marginTop: 2 },
});
