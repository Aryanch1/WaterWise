import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DemoBadge, GhostButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { percentOf } from '@/lib/types';

export default function HistoryScreen() {
  const { pastDays, streak, history, reuseHistory, todayPercent } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const [note, setNote] = useState<string | null>(null);
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>STREAK AND PAST DAYS</Text>
          <Text style={styles.title}>{streak} day streak</Text>
          <Text style={styles.body}>A day counts toward your streak when you reach your goal. Today you are at {todayPercent} percent — finish today and the streak grows.</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Past days</Text>
            {pastDays.length === 0 ? (
              <Text style={styles.body}>No past days yet. Each finished day will appear here with its own bar, so you can see the pattern at a glance.</Text>
            ) : pastDays.map((d) => {
              const pct = percentOf(d.intakeMl, d.goalMl);
              return (
                <View key={d.id} style={styles.dayRow}>
                  <View style={styles.dayHead}>
                    <Text style={styles.dayLabel}>{d.dateLabel} {d.isDemo ? '· DEMO' : ''}</Text>
                    <Text style={styles.dayMeta}>{d.intakeMl} of {d.goalMl} ml · {pct}%</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: pct >= 100 ? palette.teal : palette.aqua }]} />
                  </View>
                </View>
              );
            })}
            {pastDays.some((d) => d.isDemo) ? <View style={{ marginTop: 6 }}><DemoBadge /></View> : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your drink history</Text>
            <Text style={styles.body}>Every drink you log is saved here for one tap reuse. Reuse adds the same drink to today, and says so right here.</Text>
            {note ? <Text style={styles.note}>{note}</Text> : null}
            {history.length === 0 ? (
              <Text style={styles.body}>No drinks logged yet. Add one on Today and it will appear here.</Text>
            ) : history.slice(0, 12).map((h) => (
              <Pressable key={h.id} style={styles.histRow} onPress={() => { reuseHistory(h); setNote(`Reused: ${h.title}. It is now in today's stream.`); }} accessibilityRole="button">
                <Text style={[styles.body, { flex: 1 }]}>{h.title}</Text>
                <Text style={styles.reuse}>Use again</Text>
              </Pressable>
            ))}
            <View style={{ height: 10 }} />
            <GhostButton label="Manage history in Settings" onPress={() => router.push('/settings')} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  kicker: { ...type.label, color: palette.aquaDeep },
  title: { fontFamily: 'Outfit_800ExtraBold', fontSize: 38, lineHeight: 44, color: palette.tealDeep, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 6, lineHeight: 21 },
  card: { backgroundColor: palette.mistCard, borderRadius: 28, padding: 18, marginTop: 16, ...shadows.card },
  cardTitle: { ...type.subtitle, color: palette.ink, marginBottom: 6 },
  dayRow: { marginTop: 12 },
  dayHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  dayLabel: { ...type.bodyStrong, color: palette.ink },
  dayMeta: { ...type.caption, color: palette.inkSoft },
  barTrack: { height: 14, borderRadius: 7, backgroundColor: palette.tealSoft, marginTop: 7, overflow: 'hidden' },
  barFill: { height: 14, borderRadius: 7 },
  note: { ...type.bodyStrong, color: palette.ok, marginTop: 10, lineHeight: 21 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 44 },
  reuse: { ...type.bodyStrong, color: palette.teal },
});
