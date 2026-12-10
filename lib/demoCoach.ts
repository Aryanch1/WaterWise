import type { CoachResult, DrinkType } from './types';
/**
 * WaterWise on-device demo coach. Mirrors the Python backend in
 * api/coach.py so the app works fully offline. The tips are honest,
 * rule based and labelled DEMO: they look at today's intake against
 * the goal, the time of day, and what was last drunk, and give one
 * short plain tip. General wellness information only, not medical
 * advice.
 */
export interface CoachInput {
  intakeMl: number;
  goalMl: number;
  hour: number;
  drinks: DrinkType[];
}
export function buildDemoTip(input: CoachInput): CoachResult {
  const intake = Math.max(0, Math.round(input.intakeMl || 0));
  const goal = Math.max(500, Math.round(input.goalMl || 2450));
  const hour = Math.min(23, Math.max(0, Math.round(input.hour || 12)));
  const remaining = Math.max(0, goal - intake);
  const percent = Math.round((intake / goal) * 100);
  const drinks = input.drinks ?? [];
  const coffeeCount = drinks.filter((d) => d === 'Coffee').length;
  const last = drinks.length ? drinks[drinks.length - 1] : null;
  let tip: string;
  if (intake >= goal) {
    tip = `Goal reached — you are at ${percent} percent with ${intake} ml today. Keep a bottle nearby and sip when you feel like it; there is no need to force more.`;
  } else if (hour < 10 && percent < 25) {
    tip = `A gentle start helps: drink a full glass of water (about 250 ml) now, before the morning gets busy. You have ${remaining} ml to go today.`;
  } else if (coffeeCount >= 3) {
    tip = `That is a lot of coffee today. Make your next drink a glass of water instead — coffee counts a little less toward hydration, and water will carry you to your remaining ${remaining} ml.`;
  } else if (hour >= 17 && percent < 60) {
    tip = `The day is moving on and you are at ${percent} percent. Drink a glass now and one with your evening meal, and you will close most of the ${remaining} ml gap without rushing.`;
  } else if (percent < 40) {
    tip = `You are at ${percent} percent with ${remaining} ml to go. Small and often works best: a glass now, then a few sips every hour.`;
  } else if (last === 'Juice' || last === 'Sports drink') {
    tip = `Sweet drinks are fine now and then, but plain water is the easiest way to cover the last ${remaining} ml. Try a glass of water next.`;
  } else {
    tip = `Steady progress — ${percent} percent done and ${remaining} ml to go. Keep your bottle in sight and take a few sips each time you see it.`;
  }
  return { tip, source: 'demo' };
}
