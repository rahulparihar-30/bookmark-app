# Smart Bookmark App

A simple, secure, and real-time bookmark manager built with **Next.js (App Router)**, **Supabase**, and **Tailwind CSS**.

## Features

- **Google Authentication**: fast and secure sign-up/login.
- **Real-time Updates**: Bookmarks appear instantly across all devices without refreshing.
- **Privacy**: Row Level Security (RLS) ensures users can only access their own data.
- **Responsive Design**: Premium dark-mode interface.

## Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Database & Auth**: Supabase
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Setup Instructions

### 1. Prerequisites

- Node.js installed.
- A Supabase account.

### 2. Supabase Configuration

1. Create a new project in Supabase.
2. Go to the **SQL Editor** and run the contents of `supabase/schema.sql`. This will:
   - Create the `bookmarks` table.
   - Enable Row Level Security (RLS).
   - Set up policies for data privacy.
   - Enable Realtime for the table.
3. Go to **Authentication > Providers** and enable **Google**.
   - You will need to set up Google OAuth credentials in Google Cloud Console if you want it to work on localhost properly, or use Supabase's default testing credentials (which might have limitations).
4. Go to **Project Settings > API** and copy:
   - Project URL
   - `anon` public key

### 3. Local Installation

1. Clone the repo.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser.

## Architectural Decisions & Challenges

### Real-time State Management
**Challenge**: ensuring the bookmark list updates immediately when a user adds or deletes a bookmark, even in other tabs.
**Solution**: Leveraged Supabase's Realtime subscriptions (`postgres_changes`) within the `BookmarkManager` component. This allows the app to listen for `INSERT`, `UPDATE`, and `DELETE` events and update the local state without re-fetching.

### Security
**Challenge**: Preventing users from seeing or modifying each other's bookmarks.
**Solution**: Implemented Row Level Security (RLS) policies in the Postgres database. This enforces security at the database layer, ensuring that `select`, `insert`, `update`, and `delete` operations are strictly scoped to `auth.uid() = user_id`.

### Authentication Flow
**Challenge**: Integrating Server-Side Rendering (SSR) with Authentication.
**Solution**: Used `@supabase/ssr` with Next.js Middleware. The middleware intercepts requests to refresh auth sessions, ensuring that Server Components always have access to a valid user session.
