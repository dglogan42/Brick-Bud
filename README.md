# Minifig Tracker

A mobile app for tracking your LEGO® Collectible Minifigures (CMF) collection — mark
figures as owned, keep a wishlist, log what you paid and what they're worth, and see
your completion progress per series and overall.

Built with [Expo](https://expo.dev) + React Native + TypeScript. All data is stored
locally on-device (AsyncStorage) — no account, no backend.

## Features

- **Dashboard** — overall completion %, total owned, wishlist count, collection value,
  total spent, and a shortlist of series you're closest to finishing.
- **Series browser** — all 28 official CMF series (2010–2026, ~418 figures) with
  per-series progress bars.
- **Series detail** — tap a figure to mark it owned or add it to your wishlist; expand
  a figure to record purchase price, estimated value, and free-text notes.
- **Wishlist** — a single cross-series view of every figure you've hearted.

## Getting started

Requires Node 22+.

```bash
npm install
npm start
```

Then, in the Expo CLI output:
- Scan the QR code with the [Expo Go](https://expo.dev/go) app on your phone, or
- Press `a` for an Android emulator, or `i` for an iOS simulator (macOS only)

## Project structure

```
App.tsx                     App entry: providers + navigation root
src/
  data/series.ts            CMF catalog (series + figures)
  types/models.ts            Shared TypeScript types
  store/
    CollectionContext.tsx    AsyncStorage-backed collection state (owned/wishlist/notes)
    stats.ts                 Completion & value calculations
  navigation/                Bottom tabs + stack navigator
  screens/                   Dashboard, Series list/detail, Wishlist
  components/                ProgressBar, StatCard, FigureRow
  theme/theme.ts              Shared colors, spacing, typography
```

## Data source

The CMF catalog was compiled from public LEGO set references (official series
lineups). It aims to be complete through Series 28, but hasn't been cross-checked
figure-by-figure against an official LEGO API — if you spot a missing or misnamed
figure, edit `src/data/series.ts`.

## Notes

- Collection data lives only on your device. Uninstalling the app or clearing its
  storage will erase your progress — there's no sync or backup yet.
- "LEGO" and "Collectible Minifigures" are trademarks of the LEGO Group. This is an
  unofficial, fan-made tracker and isn't affiliated with or endorsed by LEGO.

## License

[MIT](LICENSE)
