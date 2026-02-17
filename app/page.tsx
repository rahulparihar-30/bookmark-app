import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BookmarkManager from '@/components/BookmarkManager'
import Header from '@/components/Header'

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return redirect('/login')
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Header user={user} />
      <main className="mx-auto max-w-4xl p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Your Bookmarks
          </h1>
          <p className="mt-2 text-zinc-400">
            Manage your personal links. Real-time synced across devices.
          </p>
        </div>
        <BookmarkManager user={user} />
      </main>
    </div>
  )
}
