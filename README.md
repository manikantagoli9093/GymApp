# Pulse — Personal Gym & Fitness Tracker

Pulse is a mobile-first React, TypeScript and Vite fitness tracker designed for a focused iPhone gym workflow. It has a complete Push/Pull/Legs A/B programme, running and yoga trackers, set-by-set logging, previous-session reference, workout history, charts, an admin area, backups, and PWA offline support.

## Run it locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints. On first launch, create three different 4–12 digit passcodes. The app then asks for Passcode 1 and Passcode 2 in sequence; Admin is protected by its own passcode. Five incorrect attempts trigger a 30-second lockout.

```bash
npm run build
```

Build verification is included in the project script.

## Offline-first behavior

Workout plans, settings, current sessions and history persist in the browser’s local store immediately, so recordings work while offline. The supplied service worker caches the app shell. Export a JSON backup from **Admin → Data** before clearing browser data or changing devices.

## Connect Supabase for production sync

1. Create a Supabase project and install the CLI.
2. Link this folder to it: `supabase link --project-ref YOUR_PROJECT_REF`.
3. Apply the secure schema: `supabase db push`.
4. Deploy the passcode verification function: `supabase functions deploy verify-passcode --no-verify-jwt`.
5. Copy `.env.example` to `.env.local` and supply:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

6. Enable your chosen owner authentication method in Supabase Auth (email/password or magic link). Use the owner’s authenticated identity for all sync calls.

The migration enables RLS on every application table. `app_passcodes` has no browser policy at all, so its hashes can be read only by server-side code. Workout sessions retain a JSON template snapshot, ensuring template edits never alter history.

## Install on an iPhone

Deploy the built app over HTTPS (Vercel, Netlify, or Supabase hosting), open it in Safari, tap **Share**, and choose **Add to Home Screen**. The manifest uses standalone display and safe-area-aware layout.

## Key folders

- `src/data/programme.ts` — the exact structured workout programme.
- `src/pages` — focused route pages rather than one large dashboard.
- `src/context/AppContext.tsx` — offline store and session handling.
- `supabase/migrations` — normalized PostgreSQL schema, indexes, triggers and RLS.
- `supabase/functions` — server-side passcode verification.
