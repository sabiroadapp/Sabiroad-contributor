# SabiRoad

Move like a local. SabiRoad builds a verified map of informal public transport (keke, okada, bus, taxi), starting in Abuja. Commuters and drivers record real trips, the system verifies them automatically, and verified routes feed the main SabiRoad app.

Owned by SABIROAD MOBILITY TECHNOLOGIES LIMITED. All rights reserved. Do not copy or share outside the team.

## Structure

| Folder | What lives here |
|---|---|
| `apps/mobile` | Contributor app (Expo, React Native), offline first, Android APK for the pilot |
| `apps/admin` | Admin page: review queue, payout list, reward settings, later financials and logs |
| `supabase` | Database migrations, edge functions and security rules |
| `docs` | Product rules, decisions and brand files |

The website lives in a separate repo, `website`.

## How we work

- One database, one Supabase project per environment: `sabiroad-dev` for testing, `sabiroad-prod` for real contributors. Never test on prod.
- Do not push straight to `main` without telling the team. Work in a branch and open a pull request.
- Never commit secrets. Copy `.env.example` to `.env` locally and keep `.env` out of Git.
- Product rules are in `docs/product-rules.md`. Change the rule there first, then the code.

## Status

Planning. Co-founders have approved incentivised crowdsourcing as the data collection plan. The points system maths (David) and the database schema are next.
"# Sabiroad-contributor" 
