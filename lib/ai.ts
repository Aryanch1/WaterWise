import { Platform } from 'react-native';
import { API_BASE } from './config';
import { buildDemoTip, type CoachInput } from './demoCoach';
import type { CoachResult } from './types';
/**
 * WaterWise coach client. The Python backend serves POST /api/coach and
 * returns a `source` of "live" or "demo". When it does not answer, the
 * call falls back to the on-device demo coach in lib/demoCoach.ts and is
 * labelled DEMO, so the coach always works and demo output is never
 * shown as live.
 */
function baseUrl(): string { if (API_BASE) return API_BASE; if (Platform.OS === 'web') return ''; return ''; }
export function backendConfigured(): boolean { return baseUrl().length > 0 || Platform.OS === 'web'; }
async function postJson(path: string, body: unknown, timeoutMs = 12000): Promise<unknown | null> {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl()}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
    if (!res.ok) return null; return (await res.json()) as unknown;
  } catch { return null; } finally { clearTimeout(timer); }
}
export async function fetchCoachTip(input: CoachInput): Promise<CoachResult> {
  const data = (await postJson('/api/coach', { intakeMl: input.intakeMl, goalMl: input.goalMl, hour: input.hour, drinks: input.drinks })) as { tip?: string; source?: string } | null;
  if (data && typeof data.tip === 'string' && data.tip.trim().length > 0) {
    return { tip: data.tip, source: data.source === 'live' ? 'live' : 'demo' };
  }
  return buildDemoTip(input);
}
