# MoviePlayer Implementation Plan

> **IMPORTANT RULES:**
> - DO NOT create extra markdown files unless specifically asked
> - ALL progress updates go in `.kiro/steering/context.md`
> - Update context.md after EVERY operation with date/time

---

## App Identity
- **Name:** KJ's Player
- **Theme:** Netflix-style UI with customizable accent color
- **Default Accent:** #e50914 (Netflix red)
- **Icon Style:** Auto-generated film reel icon matching theme

---

## API Configuration

### TMDB API
- **API Key:** `0fa5a2c4fa55b7798754bfe03ce674eb`
- **Read Access Token:** `eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwZmE1YTJjNGZhNTViNzc5ODc1NGJmZTAzY2U2NzRlYiIsIm5iZiI6MTc2NjAxNTAxNi43ODQ5OTk4LCJzdWIiOiI2OTQzNDAyODUwY2RlYWY3MmJlNmU2ZjIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.llijkbMOo_eCuv77y9SiU9yy3V2WDI2ltQsmYJRzV38`

### Firebase
- **Status:** To be created via CLI or manually

### Vidking API
- **Status:** Need to research embed URL format and postMessage support

---

## Authentication Settings
- **Methods:** Email/Password + Google OAuth
- **Username:** Required during signup, editable in profile/settings
- **Email Verification:** Required for email/password signups

---

## Social Features Configuration

### Groups
- **Max Group Size:** 12 members

### Watch Parties
- **Playback Control:** Anyone can control, but host can lock to host-only
- **Voting Phase Duration:** 60 seconds (default)
- **Host Controls:** Can pause/extend voting time, end voting early

---

## Homepage Content Rows
1. **Recently Watched** - User's recent watch history
2. **My Shows** - Personalized recommendations based on viewing algorithm
3. **Top Shows** - Most watched content (from server/actual site data)
4. **Continue Watching** - Incomplete content
5. **Trending Now** - TMDB trending
6. **Popular Movies/TV** - TMDB popular

---

## Features Included
- [x] My List / Favorites feature
- [x] Customizable accent theme
- [x] Username system with search
- [x] Profile settings page

---

## Technology Stack
- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS (Netflix-style, mobile-first)
- **Backend:** Firebase (Auth + Firestore)
- **PWA:** next-pwa for iOS/Android support
- **APIs:** TMDB, Vidking, Firebase
