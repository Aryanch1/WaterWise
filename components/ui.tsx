import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { DropletMark } from '@/lib/icons';
import { palette, radii, shadows, type } from '@/lib/theme';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard white plate on Android. */
export function GlassCard({ children, style, tint = 'light' }: { children: React.ReactNode; style?: ViewStyle; tint?: 'light' | 'dark' }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={tint === 'dark' ? 40 : 18} tint={tint} style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={[palette.aqua, palette.teal]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.12, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); onPress(); }}
        accessibilityRole="button" style={[styles.chip, selected ? styles.chipSelected : styles.chipPlain]}>
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
/** Droplet refresh motif: the droplet stretches and fills while refreshing; on web a header droplet button triggers the same animation. */
export function DropletRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const stretch = useSharedValue(0);
  useEffect(() => {
    if (active) { stretch.value = withRepeat(withTiming(1, { duration: 700 }), -1, true); }
    else { stretch.value = withSpring(0, { damping: 12, stiffness: 220 }); }
  }, [active, stretch]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 + stretch.value * 0.16 }, { scaleX: 1 - stretch.value * 0.07 }] }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh today">
      <Animated.View style={[styles.refreshWrap, animated]}>
        <DropletMark size={38} fill={active ? 1 : 0.62} />
      </Animated.View>
    </Pressable>
  );
}
/**
 * Big animated water level: a circle of pale mist with an aqua fill that
 * springs to today's percent, topped by a wave that bobs gently. The
 * percent number sits in the middle in Outfit 800.
 */
export function WaveProgress({ percent, size = 216 }: { percent: number; size?: number }) {
  const fillH = useSharedValue(0);
  const bob = useSharedValue(0);
  useEffect(() => { fillH.value = withSpring((Math.min(100, Math.max(0, percent)) / 100) * size, { damping: 16, stiffness: 90 }); }, [percent, size, fillH]);
  useEffect(() => { bob.value = withRepeat(withTiming(1, { duration: 1600 }), -1, true); }, [bob]);
  const fillStyle = useAnimatedStyle(() => ({ height: fillH.value }));
  const waveStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -3 + bob.value * 6 }] }));
  return (
    <View style={[styles.waveOuter, { width: size, height: size, borderRadius: size / 2 }]} accessibilityLabel={`Today you are at ${percent} percent of your goal`}>
      <Animated.View style={[styles.waveFill, fillStyle]}>
        <Animated.View style={[styles.waveTop, waveStyle]}>
          <Svg width={size} height={18} viewBox={`0 0 ${size} 18`} preserveAspectRatio="none">
            <Path d={`M0 12 Q ${size / 4} 2 ${size / 2} 10 T ${size} 10 L ${size} 18 L 0 18 Z`} fill={palette.aqua} />
          </Svg>
        </Animated.View>
        <LinearGradient colors={[palette.aqua, palette.teal]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <View style={styles.waveCenter}>
        <Text style={[styles.wavePercent, { color: percent >= 45 ? '#FFFFFF' : palette.teal }]}>{percent}%</Text>
        <Text style={[styles.waveCaption, { color: percent >= 45 ? '#E6F7FA' : palette.inkSoft }]}>of today&apos;s goal</Text>
      </View>
    </View>
  );
}
/** Round droplet quick-add button: a filled circle in the drink colour with the amount, label underneath. */
export function DropletButton({ label, sub, color, onPress }: { label: string; sub: string; color: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[animated, { alignItems: 'center', width: 76 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.92, { damping: 12, stiffness: 320 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 9, stiffness: 240 }); }}
        accessibilityRole="button" accessibilityLabel={`Add ${sub} of ${label}`}
        style={[styles.dropletBtn, { backgroundColor: color }]}>
        <Text style={styles.dropletBtnText}>{sub}</Text>
      </Pressable>
      <Text style={styles.dropletLabel}>{label}</Text>
    </Animated.View>
  );
}
export function BouncingDots() {
  const d1 = useSharedValue(0); const d2 = useSharedValue(0); const d3 = useSharedValue(0);
  useEffect(() => {
    d1.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
    d2.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
    d3.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
  }, [d1, d2, d3]);
  const s1 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d1.value }] }));
  const s2 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d2.value }] }));
  const s3 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d3.value }] }));
  return (
    <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', paddingVertical: 14 }}>
      {[s1, s2, s3].map((s, i) => (<Animated.View key={i} style={[s, { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.aqua }]} />))}
    </View>
  );
}
/** Simple inner-screen header with a back button and title. */
export function HubHeader({ title }: { title: string; current?: string }) {
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.tealSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 18, color: palette.teal, fontWeight: '800' }}>{'<'}</Text>
      </Pressable>
      <Text style={{ ...type.title, color: palette.ink }}>{title}</Text>
    </View>
  );
}
/** TOP SEGMENTED navigation: Today | Coach | History in one pill control, with the wordmark above and a settings gear. Deliberately NOT a bottom tab bar and NOT an icon rail. */
const SEGMENTS = [
  { label: 'Today', path: '/' },
  { label: 'Coach', path: '/coach' },
  { label: 'History', path: '/history' },
] as const;
export function TopNav() {
  const router = useRouter(); const pathname = usePathname();
  return (
    <View style={styles.topNav}>
      <View style={styles.brandRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <DropletMark size={30} fill={0.62} />
          <Text style={styles.wordmark}>WaterWise</Text>
        </View>
        <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/settings' as never); }} accessibilityRole="button" accessibilityLabel="Settings"
          style={[styles.gearBtn, pathname === '/settings' && styles.gearBtnActive]}>
          <Text style={[styles.gearGlyph, pathname === '/settings' && styles.gearGlyphActive]}>⚙</Text>
        </Pressable>
      </View>
      <View style={styles.segmentWrap}>
        {SEGMENTS.map((s) => {
          const activeSeg = pathname === s.path;
          return (
            <Pressable key={s.path} onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(s.path as never); }} accessibilityRole="button"
              style={[styles.segment, activeSeg && styles.segmentActive]}>
              <Text style={[styles.segmentText, activeSeg && styles.segmentTextActive]}>{s.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
export function TabBar() { return <TopNav />; }
export function DemoBadge() { return <Badge label="DEMO" tone="demo" />; }
export function LiveBadge() { return <Badge label="LIVE AI" tone="live" />; }
/** Shell with the top segmented control: header fixed on top, screen content fills the rest. */
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return <View style={{ flex: 1, backgroundColor: palette.ground }}><TopNav />{children}</View>;
}
const styles = StyleSheet.create({
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' },
  glassInner: { padding: 18 },
  primaryButton: { borderRadius: radii.pill, paddingVertical: 15, paddingHorizontal: 26, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  ghostButton: { borderRadius: radii.pill, paddingVertical: 13, paddingHorizontal: 22, alignItems: 'center', backgroundColor: palette.tealSoft },
  ghostButtonText: { color: palette.teal, fontSize: 15, fontWeight: '700' },
  chip: { borderRadius: radii.pill, paddingVertical: 9, paddingHorizontal: 16, marginRight: 8, marginBottom: 8 },
  chipSelected: { backgroundColor: palette.teal },
  chipPlain: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line },
  chipText: { fontSize: 13, fontWeight: '700' },
  chipTextSelected: { color: '#FFFFFF' },
  chipTextPlain: { color: palette.inkSoft },
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 7, textTransform: 'uppercase' },
  fieldInput: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, color: palette.ink },
  sectionTitle: { ...type.subtitle, color: palette.ink, marginTop: 22, marginBottom: 10 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10 },
  badgeDemo: { backgroundColor: palette.warnSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', color: palette.ink, letterSpacing: 0.6 },
  refreshWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.aquaSoft, alignItems: 'center', justifyContent: 'center' },
  waveOuter: { backgroundColor: palette.aquaSoft, overflow: 'hidden', alignSelf: 'center', borderWidth: 3, borderColor: palette.tealSoft },
  waveFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  waveTop: { position: 'absolute', top: -14, left: 0, right: 0, zIndex: 2 },
  waveCenter: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  wavePercent: { fontFamily: 'Outfit_800ExtraBold', fontSize: 54, lineHeight: 60 },
  waveCaption: { ...type.caption, textTransform: 'uppercase' },
  dropletBtn: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', ...shadows.float },
  dropletBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  dropletLabel: { ...type.caption, color: palette.inkSoft, marginTop: 6, textAlign: 'center' },
  topNav: { paddingTop: 14, paddingHorizontal: 18, paddingBottom: 10, backgroundColor: palette.ground },
  brandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  wordmark: { fontFamily: 'Outfit_800ExtraBold', fontSize: 21, color: palette.tealDeep },
  gearBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.tealSoft, alignItems: 'center', justifyContent: 'center' },
  gearBtnActive: { backgroundColor: palette.teal },
  gearGlyph: { fontSize: 19, color: palette.teal },
  gearGlyphActive: { color: '#FFFFFF' },
  segmentWrap: { flexDirection: 'row', backgroundColor: palette.tealSoft, borderRadius: radii.pill, padding: 4 },
  segment: { flex: 1, borderRadius: radii.pill, paddingVertical: 10, alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  segmentActive: { backgroundColor: palette.teal, ...shadows.float },
  segmentText: { fontSize: 14, fontWeight: '700', color: palette.tealDeep },
  segmentTextActive: { color: '#FFFFFF' },
});
