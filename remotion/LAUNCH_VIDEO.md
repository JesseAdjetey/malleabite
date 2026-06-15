# Malleabite Launch Video

A ~47-second 1080p launch film for Malleabite, built with Remotion.

## Watch / edit

```bash
cd remotion
npm install        # first time only
npm run dev        # opens Remotion Studio → open the "MalleabiteLaunch" composition
```

## Render

```bash
npm run render:launch     # → out/malleabite-launch.mp4  (H.264, CRF 16)
npm run still:launch      # → out/launch-poster.png      (a poster frame)
```

## What's in it (8 scenes)

| # | Scene | Source of truth |
|---|-------|-----------------|
| 1 | Logo + wordmark intro | Brand mark, "Geist Mono" font, purple palette |
| 2 | Hook — "One workspace for your whole day" | App meta description (verbatim) + the real expansion of the name: *Malleable Integrated Time-management Environment* |
| 3 | Schedule a to-do | **Real screenshot** — the in-app "Schedule Todo" dialog |
| 4 | Modules | **Real screenshots** — Pomodoro, To-Do lists, Countdown |
| 5 | Calendar | **Real screenshots** — week + 3-day views; callouts limited to real features (day/week/3-day/month, drag-drop-resize, recurring, Google Calendar sync) |
| 6 | Cross-platform | **Real screenshot** in a phone frame; iOS / Android / Web·PWA (Capacitor targets) |
| 7 | Pricing | Numbers + feature bullets verbatim from `src/pages/Pricing.tsx` (Free $0 · Pro $9.99 · Teams $7/user) |
| 8 | CTA outro | Brand close + `malleabite.app` |

## Accuracy commitments

- **Every depiction of the product is a real screenshot** (`public/real-*.png`,
  `public/mally-base.png`, `public/sidebar-after.png`). No app UI is fabricated.
- Pricing, feature names, platform support, and copy are taken directly from the
  codebase — nothing invented.
- Colours come from `tailwind.config.ts` (`purple` + `timegeist` palettes) and
  `src/styles/base.css` (dark theme); font is Geist Mono. See `src/launch/theme.ts`.

## Files

```
src/compositions/MalleabiteLaunch.tsx   # master timeline (TransitionSeries)
src/launch/theme.ts                     # brand tokens (sourced from the app)
src/launch/components.tsx               # reusable primitives (logo, aurora, …)
src/launch/scenes.tsx                   # the 8 scenes
public/real-*.png                       # real app screenshots used on screen
capture/                                # optional harness to capture more real
                                        # screens via CDP (see capture-cdp.mjs)
```

> Note: the authed app screens (Analytics, Patterns, Eisenhower, etc.) are behind
> Firebase login. Google blocks OAuth in automation-controlled browsers, so those
> were not auto-captured. To add them, sign in manually then use the CDP harness:
> `capture/launch-chrome-debug.cmd` → sign in → `node capture/capture-cdp.mjs`.
