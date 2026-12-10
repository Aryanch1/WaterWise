import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { seedEntries, seedPastDays, seedProfile } from './data';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { computeGoal, percentOf, rawMl, streakDays, timeLabel, type DrinkEntry, type DrinkType, type GoalProfile, type HistoryEntry, type PastDay } from './types';

const ENTRIES_KEY = 'waterwise:entries:v1';
const PAST_KEY = 'waterwise:pastdays:v1';
const PROFILE_KEY = 'waterwise:profile:v1';
const HISTORY_KEY = 'waterwise:history:v1';
const REMINDERS_KEY = 'waterwise:reminders:v1';
const SEEDED_KEY = 'waterwise:seeded:v1';
const HISTORY_LIMIT = 40;
export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  entries: DrinkEntry[];
  pastDays: PastDay[];
  profile: GoalProfile;
  goalMl: number;
  intakeMl: number;
  todayPercent: number;
  streak: number;
  remindersOn: boolean;
  history: HistoryEntry[]; showDemoData: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addDrink: (type: DrinkType, amountMl: number) => DrinkEntry;
  removeDrink: (id: string) => void;
  setProfile: (p: GoalProfile) => void;
  setRemindersOn: (on: boolean) => void;
  reuseHistory: (entry: HistoryEntry) => void;
  recordHistory: (title: string, refId: string | null) => void; clearHistory: () => void; clearDemoData: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<DrinkEntry[]>([]);
  const [pastDays, setPastDays] = useState<PastDay[]>([]);
  const [profile, setProfileState] = useState<GoalProfile>(seedProfile());
  const [remindersOn, setRemindersState] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false); const histLoadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [eRaw, pRaw, profRaw, hRaw, rRaw, seeded] = await Promise.all([AsyncStorage.getItem(ENTRIES_KEY), AsyncStorage.getItem(PAST_KEY), AsyncStorage.getItem(PROFILE_KEY), AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(REMINDERS_KEY), AsyncStorage.getItem(SEEDED_KEY)]);
    const e = loadJson<DrinkEntry[]>(eRaw);
    if (e && e.length > 0) setEntries(e); else if (!seeded) { setEntries(seedEntries()); await AsyncStorage.setItem(SEEDED_KEY, '1'); }
    const p = loadJson<PastDay[]>(pRaw);
    if (p && p.length > 0) setPastDays(p); else if (!seeded) setPastDays(seedPastDays());
    const prof = loadJson<GoalProfile>(profRaw); if (prof) setProfileState(prof);
    if (rRaw != null) setRemindersState(rRaw === '1');
    loadedRef.current = true; setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []); histLoadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries)).catch(() => undefined); }, [entries]);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(PAST_KEY, JSON.stringify(pastDays)).catch(() => undefined); }, [pastDays]);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile)).catch(() => undefined); }, [profile]);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(REMINDERS_KEY, remindersOn ? '1' : '0').catch(() => undefined); }, [remindersOn]);
  useEffect(() => { if (!histLoadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const goalMl = useMemo(() => computeGoal(profile), [profile]);
  const intakeMl = useMemo(() => rawMl(entries), [entries]);
  const todayPercent = useMemo(() => percentOf(intakeMl, goalMl), [intakeMl, goalMl]);
  const streak = useMemo(() => streakDays(pastDays, todayPercent), [pastDays, todayPercent]);
  const showDemoData = useMemo(() => entries.some((e) => e.isDemo) || pastDays.some((d) => d.isDemo), [entries, pastDays]);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, refId: string | null) => { setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, refId, drinkType: null, amountMl: null }, ...prev].slice(0, HISTORY_LIMIT)); }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const addDrink = useCallback((type: DrinkType, amountMl: number): DrinkEntry => {
    const entry: DrinkEntry = { id: uid('drink'), type, amountMl: Math.max(10, Math.min(2000, Math.round(amountMl))), at: Date.now(), isDemo: false };
    setEntries((prev) => [...prev, entry]);
    setHistory((prev) => [{ id: uid('h'), at: entry.at, title: `Drank ${entry.amountMl} ml of ${type.toLowerCase()} at ${timeLabel(entry.at)}`, refId: entry.id, drinkType: type, amountMl: entry.amountMl }, ...prev].slice(0, HISTORY_LIMIT));
    return entry;
  }, []);
  const removeDrink = useCallback((id: string) => { setEntries((prev) => prev.filter((e) => e.id !== id)); }, []);
  const setProfile = useCallback((p: GoalProfile) => { setProfileState(p); }, []);
  const setRemindersOn = useCallback((on: boolean) => { setRemindersState(on); }, []);
  const reuseHistory = useCallback((entry: HistoryEntry) => {
    if (entry.drinkType && entry.amountMl) addDrink(entry.drinkType, entry.amountMl);
  }, [addDrink]);
  const clearDemoData = useCallback(() => { setEntries((prev) => prev.filter((e) => !e.isDemo)); setPastDays((prev) => prev.filter((d) => !d.isDemo)); }, []);
  const value: AppState = { entries, pastDays, profile, goalMl, intakeMl, todayPercent, streak, remindersOn, history, showDemoData, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addDrink, removeDrink, setProfile, setRemindersOn, reuseHistory, recordHistory, clearHistory, clearDemoData };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
