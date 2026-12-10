import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chip, Field, GhostButton, GlassCard, HubHeader, PrimaryButton, ScreenShell } from '@/components/ui';
import { appName, appVersion, firebaseConfigured } from '@/lib/config';
import { firebaseStatusMessage } from '@/lib/firebase';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { ACTIVITIES, DISCLAIMER, WEATHERS, type Activity, type Weather } from '@/lib/types';

const WEIGHTS = [50, 60, 70, 80, 90, 100];
export default function SettingsScreen() {
  const router = useRouter();
  const { user, guest, updateDisplayName, setAvatarData, sendPasswordReset, signOut, history, clearHistory, clearDemoData, showDemoData, reuseHistory, profile, setProfile, goalMl, remindersOn, setRemindersOn } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [name, setName] = useState(user?.name ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveProfile = async () => {
    setError(null); setMessage(null);
    try {
      if (name.trim() && name.trim() !== user?.name) await updateDisplayName(name.trim());
      setMessage('Saved — your profile above is updated.');
    } catch { setError('Could not save. Try again.'); }
  };
  const pickPhoto = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (result.canceled || !result.assets[0]) return;
    const resized = await ImageManipulator.manipulateAsync(result.assets[0].uri, [{ resize: { width: 256 } }], { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true });
    if (resized.base64) { await setAvatarData(`data:image/jpeg;base64,${resized.base64}`); setMessage('Profile picture updated — see it above.'); }
  };
  const resetPassword = async () => {
    setError(null); setMessage(null);
    try { await sendPasswordReset(); setMessage('Password reset email sent. Check your inbox.'); }
    catch { setError('Could not send the reset email. Try again.'); }
  };

  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <HubHeader title="Settings" current="/settings" />

          {user ? (
            <GlassCard>
              <Text style={type.subtitle}>Your profile</Text>
              {user.photo ? <Image source={{ uri: user.photo }} style={styles.avatar} /> : null}
              <Text style={styles.body}>Signed in as {user.email ?? 'your account'}</Text>
              <Text style={styles.body}>Sign in method: {user.provider === 'google.com' ? 'Google' : user.provider === 'password' ? 'Email and password' : user.provider ?? 'Account'}</Text>
              <Field label="Display name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
              <PrimaryButton label="Save profile" onPress={saveProfile} />
              <View style={styles.gap} />
              <GhostButton label="Change profile picture" onPress={pickPhoto} />
              {user.provider === 'password' ? (<><View style={styles.gap} /><GhostButton label="Send password reset email" onPress={resetPassword} /></>) : null}
              <View style={styles.gap} />
              <GhostButton label="Sign out" onPress={() => { void signOut(); }} />
            </GlassCard>
          ) : (
            <GlassCard>
              <Text style={type.subtitle}>{guest ? 'You are browsing as a guest' : 'Your account'}</Text>
              <Text style={styles.body}>{firebaseConfigured ? 'Sign in to sync your drinks across devices.' : firebaseStatusMessage()}</Text>
              <View style={styles.gap} />
              <PrimaryButton label="Go to sign in" onPress={() => router.replace('/welcome')} />
            </GlassCard>
          )}
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>Your daily goal: {goalMl} ml</Text>
            <Text style={styles.body}>A plain guide of about 35 ml per kilogram of body weight, plus more for activity and hot weather. Changing anything below updates the goal and the wave on Today straight away.</Text>
            <Text style={styles.fieldLabel}>BODY WEIGHT (KG)</Text>
            <View style={styles.chipRow}>{WEIGHTS.map((w) => (<Chip key={w} label={`${w}`} selected={profile.weightKg === w} onPress={() => { setProfile({ ...profile, weightKg: w }); setMessage(`Goal updated — your new goal is shown above and on Today.`); }} />))}</View>
            <Text style={styles.fieldLabel}>ACTIVITY</Text>
            <View style={styles.chipRow}>{ACTIVITIES.map((a) => (<Chip key={a} label={a} selected={profile.activity === a} onPress={() => { setProfile({ ...profile, activity: a as Activity }); setMessage('Goal updated — your new goal is shown above and on Today.'); }} />))}</View>
            <Text style={styles.fieldLabel}>WEATHER TODAY</Text>
            <View style={styles.chipRow}>{WEATHERS.map((w) => (<Chip key={w} label={w} selected={profile.weather === w} onPress={() => { setProfile({ ...profile, weather: w as Weather }); setMessage('Goal updated — your new goal is shown above and on Today.'); }} />))}</View>
            <Text style={styles.body}>{DISCLAIMER}</Text>
          </GlassCard>

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>Gentle reminders</Text>
            <View style={styles.switchRow}>
              <Text style={[styles.body, { flex: 1, marginTop: 0 }]}>Remind me through the day when I am behind my goal</Text>
              <Switch value={remindersOn} onValueChange={(v) => { setRemindersOn(v); setMessage(v ? 'Reminders are on — Today shows the reminder plan.' : 'Reminders are off.'); }} trackColor={{ true: palette.teal, false: palette.muted }} thumbColor="#FFFFFF" />
            </View>
          </GlassCard>

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>Demo data</Text>
            <Text style={styles.body}>The seeded demo day (four drinks at 62 percent of the goal), the demo past days and the demo goal profile are labelled DEMO. Clear them to see only what you add yourself.</Text>
            {showDemoData ? <><View style={styles.gap} /><GhostButton label="Clear demo data" onPress={() => { clearDemoData(); setMessage('Demo data cleared.'); }} /></> : <Text style={styles.body}>Demo data is cleared.</Text>}
          </GlassCard>

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>History</Text>
            {history.length === 0 ? <Text style={styles.body}>No history yet. Drinks you log will appear here for one tap reuse.</Text> : history.map((h) => (
              <Pressable key={h.id} style={styles.histRow} onPress={() => { reuseHistory(h); setMessage('Reused: ' + h.title + ' — find it in today\'s stream.'); }}>
                <Text style={[styles.body, { flex: 1 }]}>{h.title}</Text>
                <Text style={styles.reuse}>Use again</Text>
              </Pressable>
            ))}
            <View style={styles.gap} />
            <GhostButton label="Clear history" onPress={() => { clearHistory(); setMessage('History cleared.'); }} />
          </GlassCard>

          <View style={styles.gap} />
          <GlassCard>
            <Text style={type.subtitle}>Help and about</Text>
            <Text style={styles.body}>{appName} version {appVersion}. A daily hydration companion: log drinks in one tap, follow a personal goal, keep a streak, and get short plain tips from a hydration coach.</Text>
            <Text style={styles.body}>{DISCLAIMER}</Text>
            <View style={styles.gap} />
            <GhostButton label="Help" onPress={() => router.push('/help')} />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  gap: { height: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginTop: 10 },
  message: { ...type.bodyStrong, color: palette.teal, marginTop: 12 },
  error: { ...type.bodyStrong, color: palette.error, marginTop: 12 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 8, marginTop: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, minHeight: 48, marginTop: 8 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 44 },
  reuse: { ...type.bodyStrong, color: palette.teal },
});
