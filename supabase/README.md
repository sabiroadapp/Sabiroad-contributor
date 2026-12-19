# Supabase

- Two projects: `sabiroad-dev` and `sabiroad-prod`
- Migrations go in `migrations/` as `YYYYMMDDHHMMSS_short_name.sql`
- Edge functions go in `functions/` (sync endpoint, verification job)
- Row-level security on every table, from the first migration

## Data layers (one database)

- Staging: raw submissions, status `unverified`. Contributors can only insert.
- Network: connections with status `unverified`, `verified`, `confirmed`, `stale`. Only the verification job writes here, never the app.
- The main app reads only `verified` and `confirmed` connections through a read-only view.
- Rewards and points use a ledger. Every rate and cap lives in a config table, not in code.
