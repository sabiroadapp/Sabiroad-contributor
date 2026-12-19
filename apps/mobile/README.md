# Contributor app

Offline-first app where commuters and drivers record routes and earn rewards.

- Stack: Expo with an EAS development build (not Expo Go), expo-location, expo-sqlite, NetInfo, Supabase client
- Android package: `app.sabiroad.contributor` (cannot change after a store release, so confirm before the first build)
- Pilot distribution: APK built with the EAS `preview` profile, hosted on GitHub Releases, linked from the website. No Play Store yet.
- Assets in `assets/` follow Expo names: `icon.png`, `adaptive-icon.png`, `splash.png`, `favicon.png`

## Core behaviour

1. Phone login with OTP, then a consent screen
2. Tracked route: GPS start, typed name and landmark, modes available, mode taken, fare, start journey, foreground GPS every 10 to 30 seconds, end point, submit
3. Manual route: start and end entered without moving, lowest points
4. Everything saves to an on-phone queue first and syncs when internet returns, using a unique `submission_id` so retries never create duplicates
5. Wallet screen shows pending, verified and redeemable points
