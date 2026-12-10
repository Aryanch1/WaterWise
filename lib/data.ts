import type { DrinkEntry, GoalProfile, PastDay } from './types';
/** Seeded demo profile, today's demo drinks and demo past days, clearly labelled DEMO in the app and clearable in Settings. */
export function seedProfile(): GoalProfile {
  return { weightKg: 70, activity: 'Light', weather: 'Cool' };
}
function todayAt(hour: number, minute: number): number {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}
/**
 * Demo today: 500 + 250 + 500 + 270 = 1520 ml logged.
 * The demo goal is 2450 ml (70 kg at 35 ml per kg, Light activity,
 * Cool weather), so 1520 ml is 62 percent of the goal.
 * Demo past days use the same 2450 ml goal: yesterday and 2 days ago
 * met the goal (a 2 day streak), 3 days ago fell short.
 */
export function seedEntries(): DrinkEntry[] {
  return [
    { id: 'demo-1', type: 'Water', amountMl: 500, at: todayAt(7, 30), isDemo: true },
    { id: 'demo-2', type: 'Tea', amountMl: 250, at: todayAt(9, 5), isDemo: true },
    { id: 'demo-3', type: 'Water', amountMl: 500, at: todayAt(11, 20), isDemo: true },
    { id: 'demo-4', type: 'Juice', amountMl: 270, at: todayAt(13, 10), isDemo: true },
  ];
}
export function seedPastDays(): PastDay[] {
  return [
    { id: 'past-1', dateLabel: 'Yesterday', intakeMl: 2500, goalMl: 2450, isDemo: true },
    { id: 'past-2', dateLabel: '2 days ago', intakeMl: 2480, goalMl: 2450, isDemo: true },
    { id: 'past-3', dateLabel: '3 days ago', intakeMl: 1900, goalMl: 2450, isDemo: true },
  ];
}
