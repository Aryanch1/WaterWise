import { useWindowDimensions } from 'react-native';
/**
 * WaterWise design tokens.
 * Identity: "clear spring" — deep teal #0E6E6B primary, bright aqua
 * #22B8CF accent, pale mist #F2FAF9 ground, ink #123332. Display face
 * Outfit (700/800) via @expo-google-fonts/outfit — a NEW family,
 * different from the previous apps (ReadyKit used Rubik, the app before
 * used Fredoka). WaterWise uses a TOP SEGMENTED control (Today | Coach |
 * History) with a settings gear — no bottom tab bar, no icon rail. Home
 * leads with a big animated water level wave visual, quick add drinks
 * are round droplet buttons, and the drink log is a vertical stream
 * timeline. Refresh motif: a droplet that stretches and fills.
 */
export const palette = {
  ground: '#F2FAF9', groundDeep: '#DFF3F0',
  teal: '#0E6E6B', tealDeep: '#084F4D', tealSoft: '#D7ECEA',
  aqua: '#22B8CF', aquaDeep: '#1288A0', aquaSoft: '#D9F4F9',
  mist: '#FFFFFF', mistCard: '#FBFEFE',
  ink: '#123332', inkSoft: '#3E5A58', inkLight: '#7E9A97',
  ok: '#1F7A4D', okSoft: '#DFF3E6', warn: '#B45309', warnSoft: '#FDEECB',
  error: '#B42318', errorSoft: '#FDECEA', success: '#1F7A4D', successSoft: '#DFF3E6',
  body: '#3E5A58', muted: '#C4DDDA', line: 'rgba(14, 110, 107, 0.14)',
  surface: '#FFFFFF', glass: 'rgba(255, 255, 255, 0.74)', glassStrong: 'rgba(255, 255, 255, 0.93)',
  sheet: 'rgba(251, 254, 254, 0.97)', aurora: ['#F2FAF9', '#DFF3F0', '#D9F4F9'] as const,
  plum: '#0E6E6B', plumDeep: '#084F4D', plumSoft: '#D7ECEA',
  peach: '#22B8CF', peachDeep: '#1288A0', peachSoft: '#D9F4F9',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 28, sheet: 36, pill: 999, input: 22 } as const;
export const font = { display: 'Outfit_700Bold', displayHeavy: 'Outfit_800ExtraBold', bold: 'Outfit_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 36, lineHeight: 42, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 50, lineHeight: 56, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#0E6E6B', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.09, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#22B8CF', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.32, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#0E6E6B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 1, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 620, pad: 24, columns: 2, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 980, pad: 30, columns: 2, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1080, pad: 36, columns: 3, twoPane: true, display: type.displayWide };
}
