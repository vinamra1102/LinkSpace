@AGENTS.md

# LinkSpace — Project Status

## What is this?
A Linktree alternative: users sign up, claim a username, add/reorder links, and share a public profile page at `linkspace-xi.vercel.app/[username]`.

## Stack
- Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS 4
- Firebase: Auth (email + Google), Firestore, no Storage (avatar is a URL input)
- @dnd-kit for drag-and-drop link reordering
- Framer Motion, Lucide React (installed but mostly unused so far)

## Firebase project
- Project ID: `linkspace-45cf0`
- Config in `.env.local` (gitignored)
- Firestore rules in `firestore.rules`, deployed via `firebase deploy --only firestore:rules --project linkspace-45cf0`

## Deployed
- **Production URL**: https://linkspace-xi.vercel.app
- GitHub: https://github.com/vinamra1102/LinkSpace
- Firebase CLI login needed in local terminal for rule deploys

## Architecture
- **Auth**: `lib/auth-context.tsx` (AuthProvider + useAuth), lazy Firebase init in `lib/firebase.ts`
- **Profile**: `lib/profile.ts` (fetch/update profile), `lib/server-utils.ts` (server-side resolve username)
- **Links**: `lib/links.ts` (CRUD + reorder), subcollection `users/{uid}/links/{linkId}`
- **Click tracking**: `app/api/click/[linkId]/route.ts` — atomic `increment()`, 5/min per-IP rate limit, 302 redirect. Uses `linkOwners/{linkId}` mapping.
- **Public profile**: `app/[username]/page.tsx` — Server Component, SSR data fetch, Night theme, OG metadata
- **Dashboard**: `app/dashboard/page.tsx` — AuthGuard, ProfileEditor (URL avatar), LinkList with dnd-kit

## Key files
```
app/
  layout.tsx          — Archivo Black + Inter fonts, AuthProvider wrapper
  page.tsx            — Landing page
  signup/page.tsx     — Email + Google signup
  login/page.tsx      — Email + Google login
  claim-username/page.tsx — Atomic username reservation
  dashboard/page.tsx  — Protected dashboard
  [username]/page.tsx — Public profile (Server Component)
  api/click/[linkId]/route.ts — Click tracking endpoint
components/
  AuthGuard.tsx
  PublicLinkCard.tsx
  dashboard/ProfileEditor.tsx
  dashboard/LinkCard.tsx
  dashboard/LinkList.tsx
  dashboard/Skeleton.tsx
lib/
  firebase.ts         — Lazy-init Firebase (getter functions)
  auth-context.tsx    — Auth state + helpers
  profile.ts          — Profile CRUD
  links.ts            — Link CRUD + reorder
  server-utils.ts     — Server-side username resolution
```

## Brand tokens
```css
--color-primary: #DD0426;    /* Candy Apple Red */
--color-bg: #FFFFFF;         /* White */
--color-dark: #121212;       /* Night */
--color-primary-shade-1: #B8031F;
--color-primary-shade-2: #8F0218;
--color-gray-100: #F2F2F2;
--color-gray-300: #D9D9D9;
--color-gray-600: #4A4A4A;
```

## What's left (from original build prompt)
- Firebase Storage for avatar uploads (currently URL input)
- Lighthouse audit on public profile page
- Full end-to-end test of the signup → profile → links → public page → click flow
- `firebase deploy --only firestore:rules` needs local terminal auth
