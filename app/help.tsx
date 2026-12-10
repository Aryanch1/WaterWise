import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GhostButton, GlassCard, HubHeader, ScreenShell } from '@/components/ui';
import { palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const QA = [
  { q: 'How does WaterWise work?', a: 'Log each drink with a one tap droplet button on Today, or use Add a drink for any type and amount. The wave fills toward your personal daily goal, your drinks appear as a stream through the day, and the History screen keeps your streak and past days.' },
  { q: 'How is my goal worked out?', a: 'From a plain guide of about 35 ml per kilogram of body weight, plus a little more for an active day and for hot weather. Set your weight, activity and weather in Settings and the goal updates at once. It is a guide for everyday life, not a medical rule.' },
  { q: 'What do DEMO and LIVE AI mean?', a: DEMO_NOTE + ' Coach tips are labelled DEMO when they come from the on-device demo coach, and LIVE AI when the hosted service answers. Both look at the same numbers: what you drank, your goal, and the time of day.' },
  { q: 'Do all drinks count the same?', a: 'Water counts in full. Tea, juice, milk and sports drinks count almost in full, and coffee counts a little less, because of its caffeine. The coach keeps its tips plain and never shames a drink — it just suggests water next when that helps.' },
  { q: 'Is this medical advice?', a: DISCLAIMER },
  { q: 'Who can see my drinks?', a: 'Your drinks stay on your device in this build. When accounts are set up, your data lives under your own account only, and nobody else can read it.' },
  { q: 'Do my Add a drink choices carry over?', a: 'No. The Add a drink form starts fresh every visit, while your history of logged drinks is saved and shown in History and Settings, where you can reuse or clear it at any time.' },
];
export default function HelpScreen() {
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  return (<ScreenShell><SafeAreaView style={styles.safe} edges={['top']}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}><HubHeader title="Help" current="/settings" /><Text style={styles.body}>{DISCLAIMER}</Text><View style={{ height: 12 }} />{QA.map((item) => (<View key={item.q} style={{ marginBottom: 12 }}><GlassCard><Text style={type.subtitle}>{item.q}</Text><Text style={styles.body}>{item.a}</Text></GlassCard></View>))}<GhostButton label="Back to Settings" onPress={() => router.replace('/settings')} /></ScrollView></SafeAreaView></ScreenShell>);
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  body: { ...type.body, color: palette.body, marginTop: 6 },
});
