# WaterWise

Small sips. Steady days.

WaterWise is a daily hydration companion. Log each drink in one tap, follow a personal daily goal based on your body weight, activity and the weather, watch a wave fill toward your goal through the day, keep a streak, and get short plain tips from a hydration coach that looks at what you have actually drunk.

Built by Aryanmouli Cherupalli.

> General wellness information only, not medical advice. If you have a health condition, are pregnant, or take medicine that affects fluids, ask your doctor how much you should drink.

## Who it helps

- Anyone who reaches the evening realising they barely drank all day.
- People who work at a desk, train, or spend time outdoors and want a goal that fits their body and their day, not a one-size number.
- Caregivers who want a simple, big-text friendly way to keep a daily drinking rhythm visible.

## Features

- **Today wave** — a big animated water level circle that fills with an aqua wave as you drink, with the percent of your goal in the middle, your totals, your remaining amount and your streak.
- **One tap quick add** — round droplet buttons for the drinks you have most (water 250 ml and 500 ml, tea, coffee, juice) with the confirmation shown right where you tapped, plus a full Add a drink flow with drink types, an amount stepper and presets.
- **Drink stream** — today's drinks as a vertical timeline with a coloured dot per drink, the time, and in-place remove that updates the wave at once.
- **Personal goal** — about 35 ml per kilogram of body weight, plus more for activity and hot weather, set with simple chips in Settings; the goal and the wave update straight away.
- **Hydration coach** — one short plain tip based on today's intake, your goal, the time of day and what you drank last. Labelled LIVE AI when the hosted service answers and DEMO when the on-device demo coach answers.
- **Streak and history** — past days with percent bars, a streak counter for days at goal, and a saved drink history with one tap reuse and a clear history control. Add a drink selections start fresh every visit.
- **Gentle reminders** — a reminder plan you can switch on or off in Settings.
- **Accounts** — Welcome gate with Continue with Google, Create account (name, email, password, confirm password), Log in with Forgot password, or Continue without an account. Signed in users stay signed in; guest mode is per visit only. Profile editor with picture, display name, password reset and sign out.
- **Demo data** — a seeded demo day (four drinks, 1520 ml, at 62 percent of a 2450 ml goal), three demo past days with a 2 day streak, all clearly labelled DEMO and clearable in Settings.

## Live web link

Live link coming soon (Vercel deploy is a publish step). The web build is produced with `npx expo export --platform web` and served from `dist` with clean URLs.

## Design

The design lives in [DESIGN.md](DESIGN.md): the "clear spring" identity (deep teal #0E6E6B + bright aqua #22B8CF on pale mist #F2FAF9, Outfit display type, top segmented navigation, animated wave hero, droplet refresh motif), tokens, the full screen inventory, the transition plan, and per screen quality and distinctness scores.

## How to run

### App (Android / iOS / web)

```bash
npm install
npm run start        # Expo dev server
npm run web          # web in the browser
npm run android      # Android (Expo Go or a dev build)
```

iOS runs via Expo Go or the live web app; there is no App Store publication. Android APK builds use the preview profile in `eas.json` or the GitHub Actions workflow in `.github/workflows/build-apk.yml`.

### Backend (Python, Vercel serverless)

```bash
python3 -m py_compile api/coach.py
GEMINI_API_KEY=<server-side only, set in the Vercel project>
```

The backend serves `POST /api/coach` with `{ "intakeMl": 1520, "goalMl": 2450, "hour": 14, "drinks": ["Water", "Tea"] }` and returns one short tip and a `source` of `live`. Without `GEMINI_API_KEY` it answers 501 and the app uses its on-device demo coach, labelled DEMO. The key is server side only and never appears in app code or this repo.

Firebase accounts are wired in code (platform-split modules, owner-only Firestore rules in `firestore.rules`) but no Firebase project is configured in this build, so the app runs in full local and guest mode with `firebaseConfigured = false` and TODO-WATERWISE placeholders.

## Tech stack

React Native + Expo (SDK 58) + TypeScript, one codebase for Android, iOS and web; expo-router; react-native-reanimated and gesture-handler; react-native-svg for the wave and droplet; expo-blur, expo-linear-gradient, expo-haptics; Python serverless backend calling Google Gemini (gemini-3.5-flash-lite) server-side; Firebase Authentication and Firestore (when a project is configured).

## License

MIT License — Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).

© 2026 Aryanmouli Cherupalli
