# Wonderxchange FC — Football Management System

V1, Phase 1: player database, public player registration, attendance and punctuality.
Next.js + Supabase + Vercel (all free tiers).

> USE IT FIRST. IMPROVE IT LATER.

**Live:** https://wonderxchange-fc.vercel.app · **Player registration:** https://wonderxchange-fc.vercel.app/register

Hosting: Vercel project `wonderxchange-fc` (deploys automatically on every push to `main`). Database: Supabase project `wonderxchange-fc` (eu-west-1).

## What's in Phase 1

| Page | Who | What |
|---|---|---|
| `/register` | Anyone with the link | Player fills in their details. Appears as **New** for the Technical Director to activate. |
| `/login` | Staff | Email + password. |
| `/sessions` | Staff | Start a session (date, start time, training/match) and see recent sessions. |
| `/sessions/[id]` | Staff | Tap ✓ / ⏱ / ✗ per player, optional arrival time and reason, **Mark rest present**, Save. |
| `/players` | Staff | Squad list with attendance % and punctuality %, sortable by lowest; new registrations; registration link. |
| `/players/[id]` | Staff | Profile, stats, attendance history. |

**Roles:** Technical Director (everything), Head Coach (view players, take attendance), CEO (view only).

**Stats:** attendance % = (on time + late) ÷ sessions recorded; punctuality % = on time ÷ (on time + late).
Only sessions where the player was marked count, so new players are not penalised for sessions before they joined.

## One-time setup

### 1. Supabase (database + logins)
1. Create a new project at supabase.com (free).
2. **SQL Editor → New query** → paste all of `supabase/schema.sql` → **Run**.
3. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up"
   (staff logins are created by you, not by the public).
4. **Authentication → Users → Add user → Create new user**: your email + password, tick "Auto confirm".
5. Back in **SQL Editor**, make yourself Technical Director:
   ```sql
   update profiles set role = 'director', full_name = 'Your Name' where email = 'you@example.com';
   ```
   Later, for the coach and CEO: create their user the same way, then
   ```sql
   update profiles set role = 'coach', full_name = 'Coach Name' where email = 'coach@example.com';
   update profiles set role = 'ceo',   full_name = 'CEO Name'   where email = 'ceo@example.com';
   ```
6. **Project Settings → API keys**: copy the **Project URL** and the **publishable** (or legacy **anon**) key.

### 2. Vercel (hosting)
1. vercel.com → **Add New → Project** → import this GitHub repo.
2. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = publishable/anon key
3. Deploy. Every push to `main` redeploys automatically.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in the two values
npm run dev
```

## Next phases (not built yet, on purpose)
- **Phase 2:** quick observations (technical / tactical / physical / mentality / discipline / culture) and player development (strengths, areas to improve, max 3 priorities, dated reviews).
- **Phase 3:** monthly coach report, monthly Technical Director → CEO report (pre-filled with stats), CEO dashboard.
