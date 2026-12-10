/** WaterWise types: drink log entries, a personal goal profile, past days, streaks and history. */
export type DrinkType = 'Water' | 'Tea' | 'Coffee' | 'Juice' | 'Milk' | 'Sparkling water' | 'Sports drink' | 'Other';
export const DRINK_TYPES: DrinkType[] = ['Water', 'Tea', 'Coffee', 'Juice', 'Milk', 'Sparkling water', 'Sports drink', 'Other'];
export const DRINK_COLORS: Record<DrinkType, string> = {
  Water: '#22B8CF',
  Tea: '#7A9E43',
  Coffee: '#8A5A33',
  Juice: '#E8873A',
  Milk: '#B8A88F',
  'Sparkling water': '#3FA7D6',
  'Sports drink': '#C44536',
  Other: '#546A7B',
};
/** How much of each drink counts toward hydration, as a simple plain guide. */
export const HYDRATION_FACTOR: Record<DrinkType, number> = {
  Water: 1,
  'Sparkling water': 1,
  Tea: 0.95,
  Juice: 0.9,
  Milk: 0.9,
  'Sports drink': 0.95,
  Coffee: 0.8,
  Other: 0.85,
};
export type Activity = 'Light' | 'Moderate' | 'Active';
export const ACTIVITIES: Activity[] = ['Light', 'Moderate', 'Active'];
export type Weather = 'Cool' | 'Mild' | 'Hot';
export const WEATHERS: Weather[] = ['Cool', 'Mild', 'Hot'];
export interface GoalProfile { weightKg: number; activity: Activity; weather: Weather; }
export interface DrinkEntry { id: string; type: DrinkType; amountMl: number; at: number; isDemo: boolean; }
export interface PastDay { id: string; dateLabel: string; intakeMl: number; goalMl: number; isDemo: boolean; }
export interface HistoryEntry { id: string; at: number; title: string; refId: string | null; drinkType: DrinkType | null; amountMl: number | null; }
export interface CoachResult { tip: string; source: 'live' | 'demo'; }
export interface UserProfile { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export const DISCLAIMER = 'General wellness information only, not medical advice. If you have a health condition, are pregnant, or take medicine that affects fluids, ask your doctor how much you should drink.';
export const DEMO_NOTE = 'Demo drinks, demo past days and a demo goal profile are shown so you can see how WaterWise works. They are labelled DEMO and can be cleared in Settings.';
/**
 * Personal daily goal: a common plain guide of about 35 ml per kilogram
 * of body weight, plus more for activity and hot weather. A guide only,
 * never a medical rule.
 */
export function computeGoal(profile: GoalProfile): number {
  const base = Math.round((profile.weightKg || 70) * 35);
  const activityBonus = profile.activity === 'Active' ? 750 : profile.activity === 'Moderate' ? 400 : 0;
  const weatherBonus = profile.weather === 'Hot' ? 500 : profile.weather === 'Mild' ? 150 : 0;
  return Math.max(1200, Math.min(4500, base + activityBonus + weatherBonus));
}
export function hydrationMl(entries: DrinkEntry[]): number {
  return Math.round(entries.reduce((sum, e) => sum + e.amountMl * (HYDRATION_FACTOR[e.type] ?? 1), 0));
}
export function rawMl(entries: DrinkEntry[]): number {
  return entries.reduce((sum, e) => sum + e.amountMl, 0);
}
export function percentOf(intakeMl: number, goalMl: number): number {
  if (goalMl <= 0) return 0;
  return Math.min(100, Math.round((intakeMl / goalMl) * 100));
}
/** Streak: past days at or above goal, counted back from the most recent day, plus today when today is met. */
export function streakDays(pastDays: PastDay[], todayPercent: number): number {
  let streak = todayPercent >= 100 ? 1 : 0;
  for (const day of pastDays) {
    if (percentOf(day.intakeMl, day.goalMl) >= 100) streak += 1;
    else break;
  }
  return streak;
}
export function timeLabel(at: number): string {
  const d = new Date(at);
  const h24 = d.getHours();
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m} ${h24 >= 12 ? 'PM' : 'AM'}`;
}
