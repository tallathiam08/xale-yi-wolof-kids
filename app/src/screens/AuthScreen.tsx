import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_NAME } from '../config';
import { useAuth } from '../auth';
import { dirStyle } from '../content';
import { useStore } from '../store';
import { C, F, R } from '../theme';
import { Button, Diamond, Ornament } from '../ui';

export default function AuthScreen() {
  const { s, lang, setLang } = useStore();
  const { signUp, signIn, signInWith, resetPassword, demo } = useAuth();
  const ins = useSafeAreaInsets();
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);

  const run = async (key: string, fn: () => Promise<unknown>) => {
    setMsg(null);
    setBusy(key);
    try {
      await fn();
    } catch {
      setMsg({ text: s.authError });
    } finally {
      setBusy(null);
    }
  };

  const submit = () => {
    const e = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(e)) return setMsg({ text: s.authError });
    if (password.length < 6) return setMsg({ text: s.passwordShort });
    run('email', async () => {
      if (mode === 'signin') return signIn(e, password);
      const r = await signUp(e, password);
      if (r === 'confirm') {
        setMode('signin');
        setMsg({ text: s.checkEmail, ok: true });
      }
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: ins.top + 24, paddingBottom: ins.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => setLang(null)} hitSlop={12} style={styles.back} accessibilityLabel="language">
          <Ionicons name="chevron-back" size={20} color={C.inkSoft} />
          <Text style={styles.backText}>🌍</Text>
        </Pressable>

        <View style={{ alignItems: 'center', gap: 12, marginTop: 8 }}>
          <Text style={styles.brand}>{APP_NAME.toUpperCase()}</Text>
          <Text style={[styles.title, dirStyle(lang)]}>{mode === 'signup' ? s.authTitle : s.signIn}</Text>
          <Diamond />
          <View style={styles.trial}>
            <Ionicons name="gift-outline" size={16} color={C.gold} />
            <Text style={[styles.trialText, dirStyle(lang)]}>{s.authSub}</Text>
          </View>
        </View>

        <View style={{ gap: 12, marginTop: 28 }}>
          <Pressable
            onPress={() => run('apple', () => signInWith('apple'))}
            accessibilityRole="button"
            accessibilityLabel={s.continueApple}
            style={({ pressed }) => [styles.social, styles.apple, pressed && { opacity: 0.85 }]}
          >
            {busy === 'apple' ? <ActivityIndicator color="#000" /> : <Ionicons name="logo-apple" size={21} color="#000" />}
            <Text style={[styles.socialText, { color: '#000' }]}>{s.continueApple}</Text>
          </Pressable>
          <Pressable
            onPress={() => run('google', () => signInWith('google'))}
            accessibilityRole="button"
            accessibilityLabel={s.continueGoogle}
            style={({ pressed }) => [styles.social, styles.google, pressed && { opacity: 0.85 }]}
          >
            {busy === 'google' ? <ActivityIndicator color={C.ink} /> : <Ionicons name="logo-google" size={19} color={C.ink} />}
            <Text style={styles.socialText}>{s.continueGoogle}</Text>
          </Pressable>
        </View>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.or}>{s.or}</Text>
          <View style={styles.orLine} />
        </View>

        <View style={{ gap: 10 }}>
          <View style={styles.field}>
            <Ionicons name="mail-outline" size={18} color={C.faint} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={s.email}
              placeholderTextColor={C.faint}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              style={styles.input}
              selectionColor={C.gold}
            />
          </View>
          <View style={styles.field}>
            <Ionicons name="lock-closed-outline" size={18} color={C.faint} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={s.password}
              placeholderTextColor={C.faint}
              secureTextEntry
              autoCapitalize="none"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              textContentType={mode === 'signup' ? 'newPassword' : 'password'}
              style={styles.input}
              selectionColor={C.gold}
              onSubmitEditing={submit}
            />
          </View>
        </View>

        {msg && <Text style={[styles.msg, { color: msg.ok ? C.good : C.danger }, dirStyle(lang)]}>{msg.text}</Text>}

        <Button
          label={busy === 'email' ? '…' : mode === 'signup' ? s.createAccount : s.signIn}
          onPress={submit}
          disabled={!!busy}
          style={{ marginTop: 16 }}
        />

        <Pressable onPress={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMsg(null); }} style={styles.link}>
          <Text style={styles.linkText}>{mode === 'signup' ? s.haveAccount : s.noAccount}</Text>
        </Pressable>
        {mode === 'signin' && (
          <Pressable
            onPress={() => {
              const e = email.trim().toLowerCase();
              if (!/^\S+@\S+\.\S+$/.test(e)) return setMsg({ text: s.authError });
              run('reset', async () => {
                await resetPassword(e);
                setMsg({ text: s.resetSent, ok: true });
              });
            }}
            style={styles.link}
          >
            <Text style={[styles.linkText, { color: C.inkSoft }]}>{s.forgot}</Text>
          </Pressable>
        )}

        <Text style={[styles.terms, dirStyle(lang)]}>{s.terms}</Text>
        {demo && <Text style={styles.demo}>{s.demoNote}</Text>}
      </ScrollView>
      <Ornament opacity={0.35} />
      <View style={{ height: ins.bottom }} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  backText: { fontSize: 16 },
  brand: { color: C.gold, fontFamily: F.bodyBlack, letterSpacing: 3, fontSize: 12 },
  title: { color: C.ink, fontFamily: F.display, fontSize: 34, textAlign: 'center' },
  trial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.goldSoft,
    borderRadius: R.pill,
    paddingVertical: 8,
    paddingHorizontal: 14,
    maxWidth: '100%',
  },
  trialText: { color: C.gold, fontFamily: F.bodyBold, fontSize: 14, flexShrink: 1 },
  social: { height: 54, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  apple: { backgroundColor: '#FFFFFF' },
  google: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  socialText: { fontFamily: F.bodyBold, fontSize: 16, color: C.ink },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 },
  orLine: { flex: 1, height: 1, backgroundColor: C.line },
  or: { color: C.faint, fontFamily: F.bodyBold, fontSize: 13 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 54,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.card,
    paddingHorizontal: 16,
  },
  input: { flex: 1, height: '100%', color: C.ink, fontFamily: F.bodyBold, fontSize: 16, outlineStyle: 'none' } as object,
  msg: { fontFamily: F.bodyBold, fontSize: 14, marginTop: 12, textAlign: 'center' },
  link: { alignItems: 'center', paddingVertical: 12 },
  linkText: { color: C.gold, fontFamily: F.bodyBold, fontSize: 15 },
  terms: { color: C.faint, fontFamily: F.body, fontSize: 12, textAlign: 'center', marginTop: 10, lineHeight: 17 },
  demo: { color: C.terracotta, fontFamily: F.bodyBold, fontSize: 12, textAlign: 'center', marginTop: 12 },
});
