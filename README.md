# SmartBookmarks 🔖

A production-ready, real-time bookmark manager built with **Next.js 15 (App Router)**, **Supabase**, and **Tailwind CSS**.

Sign in with Google, securely store personal bookmarks, and sync them instantly across multiple tabs and devices — without refreshing the page.

---

## 🔗 Live Demo

🌍 **Production URL:**  
[https://smart-bookmark-silk.vercel.app/login](https://smart-bookmark-silk.vercel.app/login) (Example URL)

---

## ✨ Core Features

- 🔐 **Google OAuth Authentication** (No email/password)
- ➕ **Add & Delete Bookmarks**
- 🔒 **Private User Data** (Row Level Security enforced)
- ⚡ **Real-Time Synchronization** using Supabase Realtime
- 📱 **Fully Responsive Design**
- 🌙 **Modern Dark UI with Glassmorphism**

---

## 🏗 Architecture Overview

**Frontend:**  
Next.js 15 (App Router, SSR + Client Components)

**Backend Services (Supabase):**
- Google OAuth Authentication
- PostgreSQL Database
- Row Level Security (RLS)
- Real-time subscriptions

**Deployment:**  
Vercel (CI/CD Enabled)

---

## 🛠 Tech Stack

| Technology | Role |
|------------|------|
| **Next.js 15** | Frontend + SSR |
| **Supabase** | Auth, Database, Realtime |
| **PostgreSQL** | Data Storage |
| **Tailwind CSS** | Styling |
| **Vercel** | Deployment |

---

# 🚀 Getting Started

## Prerequisites

- Node.js 18+
- Supabase account
- Google Cloud Console project

---

## 1️⃣ Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/smart-bookmark-app.git
cd smart-bookmark-app
npm install
```

## 2️⃣ Supabase Setup

### Create Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project

### Run SQL Setup
1. Navigate to **SQL Editor**
2. Run contents of `supabase-setup.sql`. This will:
   - Create `bookmarks` table
   - Enable Row Level Security (RLS)
   - Create RLS policies
   - Enable Realtime support

## 3️⃣ Enable Google OAuth

### In Google Cloud Console:
1. Create OAuth Client ID
2. Configure **Authorized JavaScript Origins**:
   - `http://localhost:3000`
   - `https://smart-bookmark-silk.vercel.app`
3. Configure **Authorized Redirect URI**:
   - `https://<your-project-id>.supabase.co/auth/v1/callback`

### In Supabase:
1. Go to **Authentication → Providers → Google**
2. Enable Google
3. Paste **Client ID** & **Client Secret**
4. Save changes

## 4️⃣ Configure Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these values in **Supabase → Settings → API**.

## 5️⃣ Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🌍 Deploy to Vercel

1. Push code to GitHub
2. Import repository into Vercel
3. Add environment variables in Vercel settings
4. Deploy

### After deployment:

1. **Update Google OAuth:** Add production origin `https://smart-bookmark-silk.vercel.app`
2. **Update Supabase:** Go to **Authentication → URL Configuration** and set `Site URL = https://smart-bookmark-silk.vercel.app`

---

## 🐛 Engineering Challenges & Solutions

### 1️⃣ Supabase SSR Cookie Handling
**Problem:** Auth tokens were not persisting across App Router server components.  
**Solution:** Used `@supabase/ssr`, implemented `createBrowserClient` and `createServerClient`, and added `middleware.ts` for token refresh.  
**Result:** Stable authentication across client and server.

### 2️⃣ Realtime Not Triggering
**Problem:** Realtime updates were not firing.  
**Solution:**
1. Ran `ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;`
2. Subscribed using `postgres_changes`.
3. Filtered events by `user_id`.

### 3️⃣ useSearchParams Crash (Next.js 15)
**Problem:** `useSearchParams()` requires a `<Suspense>` boundary in Next.js build.  
**Solution:** Extracted `LoginContent` component and wrapped it inside `<Suspense>` in the parent component.

### 4️⃣ OAuth Redirect Mismatch
**Problem:** `redirect_uri_mismatch` error after deployment.  
**Solution:** Registered all environments (localhost and production) in Google Cloud Console and updated Supabase Site URL.

### 5️⃣ Duplicate Realtime Inserts
**Problem:** Bookmark appeared twice due to local state update + realtime event.  
**Solution:** Added deduplication logic:
```typescript
if (prev.some((b) => b.id === newBookmark.id)) return prev;
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── auth/callback/route.ts  # OAuth callback
│   ├── dashboard/page.tsx      # Protected dashboard
│   ├── login/page.tsx          # Login page
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── components/
│   ├── AddBookmarkForm.tsx
│   ├── BookmarkCard.tsx
│   └── Navbar.tsx
├── lib/
│   ├── supabase.ts             # Client-side Supabase
│   └── supabase-server.ts      # Server-side Supabase
└── middleware.ts               # Auth protection
```