# SmartBookmarks 🔖

A real-time bookmark manager built with **Next.js (App Router)**, **Supabase**, and **Tailwind CSS**. Sign in with Google, save bookmarks, and sync them instantly across all your tabs and devices.

## 🔗 Live Demo

> **Vercel URL**: _(Add your deployed URL here)_

---

## ✨ Features

- **Google OAuth** — Sign in with your Google account (no email/password)
- **Add & Delete Bookmarks** — Save any URL with a title, delete when no longer needed
- **Private Bookmarks** — Each user can only see their own bookmarks (enforced via Row Level Security)
- **Real-time Sync** — Open two tabs, add a bookmark in one, and it appears in the other instantly — no page refresh needed
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Dark Theme** — Sleek, modern dark UI with glassmorphism effects

---

## 🛠️ Tech Stack

| Technology | Purpose |
| --- | --- |
| **Next.js 15** (App Router) | Frontend framework with server-side rendering |
| **Supabase** | Auth (Google OAuth), PostgreSQL database, Realtime subscriptions |
| **Tailwind CSS** | Utility-first styling |
| **Vercel** | Deployment platform |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- A [Supabase](https://supabase.com) account
- A [Google Cloud Console](https://console.cloud.google.com) project for OAuth credentials

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-bookmark-app.git
cd smart-bookmark-app
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of [`supabase-setup.sql`](./supabase-setup.sql) — this creates the `bookmarks` table, Row Level Security policies, and enables Realtime
3. Go to **Authentication → Providers → Google** and enable it:
   - Create OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - Set the **Authorized redirect URI** to: `https://<your-supabase-project>.supabase.co/auth/v1/callback`
   - Copy the Client ID and Client Secret into Supabase
4. Go to **Database → Replication** and confirm Realtime is enabled for the `bookmarks` table

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

You can find these values in **Supabase Dashboard → Settings → API**.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Deploy to Vercel

1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com), import your GitHub repo
3. Add the environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in Vercel project settings
4. Deploy!
5. **Important**: After deployment, add your Vercel URL to the Google OAuth **Authorized redirect URIs**:
   - `https://your-app.vercel.app/auth/callback`
   - Also update **Site URL** in Supabase → Authentication → URL Configuration to your Vercel URL

---

## 🐛 Problems Faced & Solutions

### 1. Supabase SSR Cookie Handling

**Problem**: Supabase auth tokens were not persisting across page navigations in Next.js App Router server components.

**Solution**: Used `@supabase/ssr` package which provides `createBrowserClient` and `createServerClient` with proper cookie handling. Implemented middleware (`src/middleware.ts`) to refresh auth tokens on every request, ensuring seamless session management between client and server.

### 2. Real-time Subscriptions Not Working

**Problem**: Initially, real-time updates were not being received for bookmark changes.

**Solution**: Needed to:
1. Enable Realtime on the `bookmarks` table via `ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;`
2. Use the correct channel subscription format with `postgres_changes` event type
3. Filter INSERT events by `user_id` to only receive the current user's bookmarks

### 3. useSearchParams Requires Suspense in Next.js 15

**Problem**: The login page crashed because `useSearchParams()` must be wrapped in a `<Suspense>` boundary in Next.js App Router.

**Solution**: Split the login page into a `LoginContent` component (uses `useSearchParams`) and a `LoginPage` wrapper that provides the `<Suspense>` boundary with a loading fallback.

### 4. Row Level Security (RLS) Blocking Inserts

**Problem**: After enabling RLS, bookmark inserts were being rejected with a permission error.

**Solution**: Created separate RLS policies for SELECT, INSERT, and DELETE operations. The INSERT policy uses `WITH CHECK (auth.uid() = user_id)` to ensure users can only insert bookmarks with their own `user_id`.

### 5. OAuth Redirect URI Mismatch

**Problem**: Google OAuth would fail with a "redirect_uri_mismatch" error after deployment.

**Solution**: Need to register both development and production callback URLs:
- Development: `http://localhost:3000/auth/callback`
- Production: `https://your-app.vercel.app/auth/callback`
- Supabase callback: `https://your-project.supabase.co/auth/v1/callback`

Also set the **Site URL** in Supabase Authentication settings to the production URL.

### 6. Duplicate Bookmarks on Real-time INSERT

**Problem**: When a user adds a bookmark, it appeared twice — once from the local insert response and once from the real-time subscription.

**Solution**: Added a deduplication check in the real-time INSERT handler: `if (prev.some((b) => b.id === newBookmark.id)) return prev;` — skips adding the bookmark if it already exists in state.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── auth/callback/route.ts   # OAuth callback handler
│   ├── dashboard/page.tsx       # Main bookmark dashboard (real-time)
│   ├── login/page.tsx           # Google sign-in page
│   ├── page.tsx                 # Root redirect
│   ├── layout.tsx               # Root layout
│   └── globals.css              # Global styles
├── components/
│   ├── AddBookmarkForm.tsx      # Form to add a new bookmark
│   ├── BookmarkCard.tsx         # Individual bookmark display
│   └── Navbar.tsx               # Navigation bar with auth state
├── lib/
│   ├── supabase.ts              # Browser Supabase client
│   └── supabase-server.ts       # Server Supabase client
└── middleware.ts                # Auth token refresh + route protection
```

---

## 📝 License

MIT
