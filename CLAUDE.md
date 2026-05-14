# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # install dependencies (required before first run)
npm start            # start Expo dev server (scan QR with Expo Go)
npm run android      # start with Android target
npm run ios          # start with iOS target
npm run typecheck    # tsc --noEmit
npm run lint         # eslint .
```

**Assets required before `npm start`:** `assets/icon.png`, `assets/splash.png`, `assets/adaptive-icon.png` — create placeholder images or remove the references from `app.json` to unblock the dev server.

## Architecture

### MVP State: Local-only, no backend

The app runs entirely on-device using AsyncStorage. **No Supabase connection is required.** The `hasSupabaseEnv` flag in `lib/supabase.ts` is `false` (no `.env`), so `app/index.tsx` always redirects to `/(tabs)` and auth screens are unreachable. `hooks/useAuth.ts` returns a static local user `{ id: 'local', email: null }` with no-op auth methods.

### Routing (Expo Router v3, file-based)

```
app/
  index.tsx                  → entry redirect (always → /(tabs) in local MVP)
  _layout.tsx                → root Stack, initializes RevenueCat (no-op without API key)
  (tabs)/
    _layout.tsx              → bottom tab bar (4 tabs)
    index.tsx                → Dashboard
    calendar.tsx             → Billing calendar
    analytics.tsx            → Category chart + stats
    settings.tsx             → Account, premium, diagnose link
  (auth)/                    → unreachable in local MVP
  subscription/
    add.tsx                  → modal: preset picker + SubscriptionForm
    [id].tsx                 → detail view (edit/delete)
    diagnose.tsx             → keep/cancel rating flow
```

### Data Layer

All subscription data flows through `hooks/useSubscriptions.ts`:
- Persists a single JSON array to AsyncStorage under key `'subtracker:subscriptions'`
- IDs are generated locally: `` `local-${++idCounter}` ``
- Exposes: `{ subscriptions, loading, error, totals, reload, create, update, remove, sortBy }`
- `totals` counts only `status === 'active' | 'trial'` subscriptions

Billing math helpers (exported from the hook file, used across screens):
- `monthlyAmount(s)` — normalizes any cycle to monthly: weekly × 4.345, quarterly ÷ 3, yearly ÷ 12
- `yearlyAmount(s)` — `monthlyAmount × 12`
- `advanceBillingDate(date, cycle)` — advances a `yyyy-MM-dd` string by one cycle using date-fns

### Freemium / Paywall

- `FREE_TIER_LIMIT = 5` (in `constants/subscriptions.ts`)
- `hooks/usePremium.ts` checks RevenueCat entitlement `'premium'`
- Without a RevenueCat API key, `initRevenueCat` returns early → `premium` stays `false` → paywall modal shows at limit
- **For local MVP testing with no paywall friction:** override `usePremium` to always return `premium: true`

### Design System

All styling uses tokens from `constants/theme.ts` — never hardcode colors, sizes, or shadows. Key tokens: `colors`, `spacing`, `radius`, `typography`, `shadow`. Primary brand color: `#0D9488` (teal).

### Types

Core domain type is `Subscription` in `types/subscription.ts`. `SubscriptionInput` is the create/update payload (optional fields have defaults applied in `useSubscriptions.create`). Categories are a fixed union `CategoryKey` with display metadata in `CATEGORY_MAP`.

### External Services (all bypassed in local MVP)

| Service | Key env vars | Bypass behavior |
|---|---|---|
| Supabase | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `hasSupabaseEnv = false` → app skips auth flow |
| RevenueCat | `EXPO_PUBLIC_REVENUECAT_IOS_KEY`, `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | No-op init, paywall visible but purchases fail silently |

See `.env.example` for all environment variable names.
