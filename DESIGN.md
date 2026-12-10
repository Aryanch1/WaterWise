# WaterWise — Design

## Identity: "clear spring"

Fresh spring water in a clear glass: deep teal and bright aqua on pale mist, with a wave that literally fills as you drink.

- **Layout structure:** a single flowing column under a top header; the home screen is a hydration dashboard (typographic headline, big wave circle, quick-add droplets, vertical drink stream), not a checklist or a feed of cards with spines.
- **Navigation pattern:** TOP SEGMENTED CONTROL — one pill control (Today | Coach | History) under the wordmark row, plus a settings gear at the top right. No bottom bar of any kind, no icon rail.
- **Hero treatment:** a data hero — a big circular water level with an animated aqua wave fill and the percent in Outfit 800 in the middle. No photo hero, no segmented bar, no progress ring drawn as a stroke.
- **Card shapes:** mist-white cards at 28px radius with soft teal shadows; the drink log is a vertical stream timeline (coloured dot per drink on a soft line, time under the name); quick-add drinks are round 64px droplet buttons in each drink's colour.
- **Detail treatment:** the Add a drink flow is a full screen with drink chips, a big amount stepper and preset chips, ending in an in-place confirmation. No overlapping sheet.
- **Display font:** Outfit 700/800 via @expo-google-fonts/outfit — a new family (ReadyKit used Rubik, the app before used Fredoka).
- **Palette:** deep teal #0E6E6B (primary), bright aqua #22B8CF (accent and water), pale mist #F2FAF9 (ground), ink #123332. Drink colours: Water #22B8CF, Tea #7A9E43, Coffee #8A5A33, Juice #E8873A, Milk #B8A88F, Sparkling water #3FA7D6, Sports drink #C44536, Other #546A7B.
- **Refresh motif:** a droplet that stretches and fills — the header droplet button elongates and fills with aqua while refreshing; native pull-to-refresh uses the aqua tint.

## Tokens

- Spacing: 8pt grid (4/8/16/24/32/48). Radii: cards 28, sheets 36, inputs 22, pills fully round, droplet buttons fully round at 64px.
- Type: Outfit 800 display (36 compact / 50 wide), Outfit 700 titles, system body with 700 strong weight, 11px tracked labels.
- Buttons: primary = aqua-to-teal gradient pill with glow shadow and a spring press to 0.95 plus a light haptic; secondary = frosted teal-soft pill; chips pop (scale bounce) on selection; droplet buttons compress to 0.92 with overshoot; loading = three bouncing aqua dots.
- Glass: two-layer frosted glass (outer view carries background and shadow, inner overflow-hidden view clips the expo-blur layer) for the coach tip and settings cards.
- Motion: Reanimated springs for presses and entrances, the wave fill springs to the new percent whenever a drink is added or removed, the wave top bobs in a gentle loop, the refresh droplet stretches and fills.

## Full screen inventory

1. **Splash** — mist ground, teal droplet mark (app.json splash).
2. **Welcome** — droplet mark, big Outfit headline, intro, the four standard options (Continue with Google / Create account with name + email + password + confirm / Log in with Forgot password / Continue without an account, per-visit guest), disclaimer at the foot.
3. **Today (home)** — segmented control + gear, typographic headline, droplet refresh, animated wave circle with percent, goal line (weight, activity, weather), streak line, DEMO badge when demo data is present, quick-add droplet buttons with an in-place "Added" note, Add a different drink CTA, reminders strip, drink stream timeline with in-place remove, coach preview card (two-pane at 840px and up), empty state, disclaimer.
4. **Add a drink** — drink type chips, amount stepper plus preset chips, Add button, in-place confirmation with the new totals and See today / Add another. Selections start fresh every visit.
5. **Coach** — today's numbers as context, Ask the coach with bouncing dots while working, tip card in two-layer glass with LIVE AI / DEMO badge, empty state before the first ask, disclaimer.
6. **History** — streak headline, past days with percent bars and DEMO labels, drink history with one-tap reuse and an in-place reuse note, route to Settings for clearing.
7. **Settings** — profile card (avatar, email, sign-in method, display name, picture change, password reset, sign out) or guest card routing to Welcome; goal editor (weight, activity, weather chips with the computed goal shown at the top of the card); reminders switch; demo data clear; history with one-tap reuse and clear history; help and about with disclaimer.
8. **Help** — disclaimer first, then plain Q&A cards (goal maths, DEMO vs LIVE AI, drink factors, privacy, fresh-start rule), back to Settings.

## Transition plan

- Segment switches use the stack slide_from_right animation; the active segment cross-fades its teal fill.
- Adding a drink springs the wave fill to the new percent and appends the drink at the end of the stream; the quick-add note appears in place under the droplets.
- Removing a stream drink swaps the row in place to a "Removed" line while the wave springs back down.
- The coach tip fades and rises as one glass card; the Ask button swaps to bouncing dots while it works (no frozen screen).
- The droplet refresh stretches and fills in a loop while a refresh runs, then settles with a spring.

## Responsive plan

Breakpoints via useWindowDimensions and theme tokens: under 600 (phones 5 to 7 inch) single column, pad 18; 600 to 840 wider content cap 620, pad 24; 840 to 1280 two-pane (stream left, coach right), content cap 980, pad 30; 1280 and up centred shell, cap 1080, pad 36. Tap targets stay at least 44px, no horizontal scrolling, layouts reflow on resize, rotation and unfold. Widths to verify on the live build: 360, 390, 430, 600, 840, 1024, 1440 CSS px (local export verified in this build; live check is a publish step).

## Per-screen quality + distinctness (honest self-scores, vs the previous apps)

Previous app (ReadyKit): marine + sky on warm sand, Rubik, LEFT ICON RAIL, segmented readiness bar hero, spine cards, lantern refresh. The app before (NeighborNote pattern in the series): bottom tab bar template family.

| Screen | Quality /10 | Distinctness /10 | Why |
|---|---|---|---|
| Welcome | 8 | 9 | Droplet mark and mist ground replace the lantern and sand; same proven account flow. |
| Today home | 9 | 10 | Top segmented control, wave circle hero, droplet quick-add and a drink stream — no rail, no segmented bar, no spine cards. |
| Add a drink | 9 | 9 | Stepper-first drink flow has no analogue in ReadyKit's household form. |
| Coach | 8 | 9 | A single-tip glass card screen; ReadyKit folded its generator into a build form instead. |
| History | 9 | 10 | Streak plus past-day bars plus reuse list is a new pattern in the series. |
| Settings | 8 | 8 | Same account machinery (by design), re-skinned to teal/mist/Outfit with a goal editor and reminders switch. |
| Help | 8 | 8 | Same Q&A card pattern, new content and skin. |

No screen could be mistaken for the previous app: different font, palette, navigation chrome, hero, card language and refresh motif.
