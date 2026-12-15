# Free Fire Esports Hub — Powered by Dark Xcop

A zero-upfront-cost starter for a Bangladesh + international Free Fire community platform.

## Stack (free tiers)
- Next.js + React + Tailwind CSS
- Supabase Auth + PostgreSQL + Row Level Security
- Vercel Hobby deployment
- Cloudinary optional for media (free tier subject to provider limits)

Free tiers have usage/storage/bandwidth limits and providers can change their terms. A custom domain is optional and usually costs money; the default Vercel subdomain can be used at no cost.

## Current implementation
- Responsive black/purple homepage
- Login and registration forms connected to Supabase Auth
- Player vs Team Owner account selection
- Email confirmation callback
- Protected user dashboard and sign out
- Create/update player card form
- Create team form
- Player and team directory pages reading from Supabase
- Database schema for roster, recruitment, applications, invitations, notifications, tournaments and reports
- Basic Row Level Security policies

Not yet implemented: live chat/realtime messaging, full application/invitation workflows, admin moderation UI, tournament management, ratings/reviews, verified result-based leaderboard, signed image uploads, and advanced search filters. These are planned follow-up phases, not currently live features.

## Run locally
1. Install Node.js 20+.
2. Extract the ZIP and run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Create a Supabase project and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Open Supabase SQL Editor and run `supabase/schema.sql`.
6. In Supabase Auth > URL Configuration, set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL.
7. Run `npm run dev` and open `http://localhost:3000`.

## Deploy free
1. Push the project to a GitHub repository.
2. Import that repository into Vercel and choose the Hobby plan.
3. Add the two public Supabase environment variables in Vercel Project Settings.
4. Add your deployed Vercel URL and `<your-vercel-url>/auth/callback` to Supabase Auth redirect URLs.
5. Redeploy after environment variables are saved.

## Security notes
- Never expose Supabase service-role keys or Cloudinary API secrets in frontend code or chat.
- The signup trigger only accepts `player` and `team_owner`; it does not allow signup metadata to grant admin.
- Review and test RLS policies before public launch. Add carefully controlled admin-only server-side workflows.
- Do not publish personal contact details or Free Fire UID without the player's consent.
- This is a starter implementation. Test all flows and policies before production use.
