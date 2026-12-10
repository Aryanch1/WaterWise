import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { DemoBadge, DropletButton, DropletRefresh, GhostButton, PrimaryButton, ScreenShell, WaveProgress } from '@/components/ui';
import { buildDemoTip } from '@/lib/demoCoach';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { DRINK_COLORS, DISCLAIMER, timeLabel, type DrinkEntry, type DrinkType } from '@/lib/types';

const QUICK: { type: DrinkType; amount: number }[] = [
  { type: 'Water', amount: 250 },
  { type: 'Water', amount: 500 },
  { type: 'Tea', amount: 250 },
  { type: 'Coffee', amount: 240 },
  { type: 'Juice', amount: 250 },
];

function StreamRow({ entry, last }: { entry: DrinkEntry; last: boolean }) {
  const { removeDrink } = useApp();
  const [removed, setRemoved] = useState(false);
  if (removed) {
    return (
      <View style={styles.streamRow}>
        <View style={styles.streamDotWrap}><View style={[styles.streamDot, { backgroundColor: palette.muted }]} />{!last ? <View style={styles.streamLine} /> : null}</View>
        <Text style={styles.streamRemoved}>Removed {entry.amountMl} ml of {entry.type.toLowerCase()} — your total above already updated.</Text>
      </View>
    );
  }
  return (
    <View style={styles.streamRow}>
      <View style={styles.streamDotWrap}><View style={[styles.streamDot, { backgroundColor: DRINK_COLORS[entry.type] }]} />{!last ? <View style={styles.streamLine} /> : null}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.streamName}>{entry.type} · {entry.amountMl} ml {entry.isDemo ? '  DEMO' : ''}</Text>
        <Text style={styles.streamMeta}>{timeLabel(entry.at)}</Text>
      </View>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); removeDrink(entry.id); setRemoved(true); }} accessibilityRole="button" accessibilityLabel={`Remove ${entry.amountMl} ml of ${entry.type}`} style={styles.removeBtn}>
        <Text style={styles.removeText}>Remove</Text>
      </Pressable>
    </View>
  );
}

export default function TodayScreen() {
  const { entries, intakeMl, goalMl, todayPercent, streak, profile, remindersOn, showDemoData, addDrink } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth, twoPane } = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const onRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const remaining = Math.max(0, goalMl - intakeMl);
  const tip = buildDemoTip({ intakeMl, goalMl, hour: new Date().getHours(), drinks: entries.map((e) => e.type) });
  const quickAdd = (type: DrinkType, amount: number) => {
    addDrink(type, amount);
    setJustAdded(`Added ${amount} ml of ${type.toLowerCase()} — watch the wave above rise and find it at the end of your stream below.`);
  };
  const stream = (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle}>Today&apos;s stream</Text>
        <Text style={styles.cardCount}>{entries.length} drinks</Text>
      </View>
      {entries.length === 0 ? (
        <Text style={styles.body}>Nothing logged yet today. Tap a droplet above to add your first drink — it will appear here as a stream through your day.</Text>
      ) : entries.map((e, i) => (<StreamRow key={e.id} entry={e} last={i === entries.length - 1} />))}
    </View>
  );
  const coachCard = (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle}>Coach says</Text>
        <DemoBadge />
      </View>
      <Text style={styles.body}>{tip.tip}</Text>
      <View style={{ height: 12 }} />
      <GhostButton label="Open the coach" onPress={() => router.push('/coach')} />
      <Text style={styles.finePrint}>{DISCLAIMER}</Text>
    </View>
  );
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.aqua} />}
          contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>WATERWISE · TODAY</Text>
              <Text style={styles.heroTitle}>Drink steady.</Text>
              <Text style={styles.heroSub}>{intakeMl} ml of {goalMl} ml · {remaining} ml to go</Text>
              <Text style={styles.heroSub}>Streak: {streak} {streak === 1 ? 'day' : 'days'} at goal</Text>
              {showDemoData ? <View style={{ marginTop: 8 }}><DemoBadge /></View> : null}
            </View>
            <DropletRefresh active={refreshing} onPress={onRefresh} />
          </View>

          <View style={{ marginTop: 10 }}>
            <WaveProgress percent={todayPercent} />
          </View>

          <Text style={styles.goalLine}>Goal for {profile.weightKg} kg · {profile.activity} activity · {profile.weather} weather — change it in Settings.</Text>

          <Text style={styles.sectionLabel}>QUICK ADD — ONE TAP</Text>
          <View style={styles.quickRow}>
            {QUICK.map((q) => (
              <DropletButton key={`${q.type}-${q.amount}`} label={q.type} sub={`${q.amount}`} color={DRINK_COLORS[q.type]} onPress={() => quickAdd(q.type, q.amount)} />
            ))}
          </View>
          {justAdded ? <Text style={styles.addedNote}>{justAdded}</Text> : null}
          <View style={{ height: 10 }} />
          <PrimaryButton label="Add a different drink" onPress={() => router.push('/add')} />

          <View style={styles.reminderStrip}>
            <Text style={styles.reminderText}>{remindersOn ? 'Gentle reminders are on: a nudge mid morning, mid afternoon and early evening when you are behind.' : 'Gentle reminders are off. Turn them on in Settings if a nudge would help.'}</Text>
          </View>

          {twoPane ? (
            <View style={styles.twoPane}>
              <View style={styles.pane}>{stream}</View>
              <View style={styles.pane}>{coachCard}</View>
            </View>
          ) : (<>{stream}{coachCard}</>)}

          <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 8, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  heroRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  kicker: { ...type.label, color: palette.aquaDeep },
  heroTitle: { fontFamily: 'Outfit_800ExtraBold', fontSize: 38, lineHeight: 44, color: palette.tealDeep, marginTop: 6 },
  heroSub: { ...type.body, color: palette.body, marginTop: 4 },
  goalLine: { ...type.caption, color: palette.inkSoft, textAlign: 'center', marginTop: 12, lineHeight: 18 },
  sectionLabel: { ...type.label, color: palette.inkSoft, marginTop: 20, marginBottom: 10 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  addedNote: { ...type.bodyStrong, color: palette.ok, marginTop: 12, lineHeight: 21 },
  reminderStrip: { marginTop: 16, backgroundColor: palette.teal, borderRadius: 20, padding: 16 },
  reminderText: { ...type.body, color: '#FFFFFF', lineHeight: 21 },
  twoPane: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  pane: { flex: 1 },
  card: { backgroundColor: palette.mistCard, borderRadius: 28, padding: 18, marginTop: 16, ...shadows.card },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { ...type.subtitle, color: palette.ink },
  cardCount: { ...type.caption, color: palette.aquaDeep },
  body: { ...type.body, color: palette.body, marginTop: 4, lineHeight: 21 },
  finePrint: { ...type.caption, color: palette.inkLight, marginTop: 12, lineHeight: 17 },
  streamRow: { flexDirection: 'row', gap: 12, paddingVertical: 6, minHeight: 52 },
  streamDotWrap: { alignItems: 'center', width: 18 },
  streamDot: { width: 14, height: 14, borderRadius: 7, marginTop: 5 },
  streamLine: { flex: 1, width: 3, borderRadius: 2, backgroundColor: palette.tealSoft, marginTop: 4 },
  streamName: { ...type.bodyStrong, color: palette.ink },
  streamMeta: { ...type.caption, color: palette.inkSoft, marginTop: 2 },
  streamRemoved: { ...type.body, color: palette.inkLight, flex: 1 },
  removeBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  removeText: { ...type.bodyStrong, color: palette.error },
  disclaimer: { ...type.caption, color: palette.inkLight, marginTop: 18, lineHeight: 18 },
});
