import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, HubHeader, PrimaryButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DRINK_TYPES, type DrinkType } from '@/lib/types';

const AMOUNTS = [100, 150, 200, 250, 330, 500, 750];
export default function AddDrinkScreen() {
  const { addDrink, intakeMl, goalMl } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  // Selections start fresh every visit: nothing here is read from a saved draft.
  const [drinkType, setDrinkType] = useState<DrinkType>('Water');
  const [amount, setAmount] = useState(250);
  const [added, setAdded] = useState<string | null>(null);
  const add = () => {
    addDrink(drinkType, amount);
    setAdded(`Added ${amount} ml of ${drinkType.toLowerCase()}. Today is now ${intakeMl + amount} ml of your ${goalMl} ml goal — see the new drink at the end of your stream on Today.`);
  };
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <HubHeader title="Add a drink" />
          <Text style={styles.kicker}>WHAT DID YOU DRINK?</Text>
          <Text style={styles.title}>One more drink</Text>
          <Text style={styles.body}>Pick the drink and the amount. It lands in today&apos;s stream straight away, with the confirmation right here on this screen.</Text>
          <View style={{ height: 14 }} />
          <Text style={styles.fieldLabel}>DRINK</Text>
          <View style={styles.chipRow}>{DRINK_TYPES.map((t) => (<Chip key={t} label={t} selected={drinkType === t} onPress={() => { setDrinkType(t); setAdded(null); }} />))}</View>
          <Text style={styles.fieldLabel}>AMOUNT (ML)</Text>
          <View style={styles.stepperRow}>
            <Pressable onPress={() => { setAmount((a) => Math.max(50, a - 50)); setAdded(null); }} accessibilityRole="button" accessibilityLabel="Less" style={styles.stepBtn}><Text style={styles.stepGlyph}>−</Text></Pressable>
            <Text style={styles.amountText}>{amount} ml</Text>
            <Pressable onPress={() => { setAmount((a) => Math.min(1500, a + 50)); setAdded(null); }} accessibilityRole="button" accessibilityLabel="More" style={styles.stepBtn}><Text style={styles.stepGlyph}>+</Text></Pressable>
          </View>
          <View style={styles.chipRow}>{AMOUNTS.map((n) => (<Chip key={n} label={`${n}`} selected={amount === n} onPress={() => { setAmount(n); setAdded(null); }} />))}</View>
          <View style={{ height: 8 }} />
          {added ? (
            <>
              <Text style={styles.added}>{added}</Text>
              <View style={{ marginTop: 12 }}><PrimaryButton label="See today" onPress={() => router.push('/')} /></View>
              <View style={{ marginTop: 10 }}><PrimaryButton label="Add another" onPress={() => setAdded(null)} /></View>
            </>
          ) : (
            <PrimaryButton label={`Add ${amount} ml of ${drinkType.toLowerCase()}`} onPress={add} />
          )}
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
  body: { ...type.body, color: palette.body, marginTop: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 8, marginTop: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderRadius: 22, padding: 10, marginBottom: 12 },
  stepBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.tealSoft, alignItems: 'center', justifyContent: 'center' },
  stepGlyph: { fontSize: 24, fontWeight: '800', color: palette.teal },
  amountText: { fontFamily: 'Outfit_800ExtraBold', fontSize: 28, color: palette.ink },
  added: { ...type.bodyStrong, color: palette.ok, lineHeight: 22 },
});
