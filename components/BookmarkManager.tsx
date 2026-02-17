'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { Trash2, ExternalLink, Plus, Link as LinkIcon, Edit } from 'lucide-react'


// Type definition
interface Bookmark {
    id: string
    user_id: string | null
    title: string | null
    url: string | null
    created_at: string
}

export default function BookmarkManager({ user }: { user: any }) {
    const supabase = createClient()
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [loading, setLoading] = useState(true)
    const [newBookmark, setNewBookmark] = useState({ title: '', url: '' })
    const [isAdding, setIsAdding] = useState(false)

    // Fetch initial bookmarks
    useEffect(() => {
        const fetchBookmarks = async () => {
            const { data, error } = await supabase
                .from('bookmarks')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching bookmarks:', error)
            } else {
                setBookmarks(data || [])
            }
            setLoading(false)
        }

        fetchBookmarks()

        // Real-time subscription
        const channel = supabase
            .channel('realtime bookmarks')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'bookmarks',
                },
                (payload) => {
                    console.log('Realtime payload received:', payload)
                    if (payload.eventType === 'INSERT') {
                        setBookmarks((prev) => {
                            if (prev.some((b) => b.id === payload.new.id)) return prev
                            return [payload.new as Bookmark, ...prev]
                        })
                    } else if (payload.eventType === 'DELETE') {
                        console.log('Realtime DELETE received:', payload)
                        setBookmarks((prev) => prev.filter((bookmark) => bookmark.id !== payload.old.id))
                    } else if (payload.eventType === 'UPDATE') {
                        setBookmarks((prev) =>
                            prev.map((bookmark) =>
                                bookmark.id === payload.new.id ? (payload.new as Bookmark) : bookmark
                            )
                        )
                    }
                }
            )
            .subscribe((status) => {
                console.log('Realtime subscription status:', status)
                if (status === 'SUBSCRIBED') {
                    console.log('Successfully subscribed to realtime changes for bookmarks')
                }
                if (status === 'CHANNEL_ERROR') {
                    console.error('Realtime channel error. Check connection or RLS.')
                }
            })

        return () => {
            supabase.removeChannel(channel)
        }
    }, [supabase, user.id])

    // Add bookmark
    const handleAddBookmark = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newBookmark.title || !newBookmark.url) return

        // Simply insert, UI will update via Realtime subscription!
        // Or optimistically update. Realtime is fast enough usually.
        // Wait, let's do optimistic update for instant feedback if connection is slow?
        // Nah, Requirement 4 says "updates in real-time". If I rely on realtime, I prove it works.

        // Ensure URL has protocol
        let url = newBookmark.url
        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url
        }

        console.log('Attempting to add bookmark for user:', user.id)

        const { data, error } = await supabase.from('bookmarks').insert({
            user_id: user.id,
            title: newBookmark.title,
            url: url,
        }).select()

        if (error) {
            console.error('Error adding bookmark detailed:', JSON.stringify(error, null, 2))
            console.error('Error message:', error.message)
            console.error('Error details:', error.details)
            console.error('Error hint:', error.hint)
            alert(`Failed to add bookmark: ${error.message}. Check console for details.`)
        } else {
            console.log('Bookmark added successfully:', data)
            if (data && data.length > 0) {
                setBookmarks((prev) => {
                    if (prev.some((b) => b.id === data[0].id)) return prev
                    return [data[0] as Bookmark, ...prev]
                })
            }
            setNewBookmark({ title: '', url: '' })
            setIsAdding(false)
        }
    }

    // Delete bookmark
    const handleDelete = async (id: string) => {
        // Optimistic update: Remove from UI immediately
        setBookmarks((prev) => prev.filter((b) => b.id !== id))

        const { error } = await supabase.from('bookmarks').delete().eq('id', id)
        if (error) {
            console.error('Error deleting bookmark:', error)
            alert('Failed to delete bookmark')
            // Rollback if needed (optional, but good practice usually involves re-fetching)
        }
    }

    return (
        <div className="space-y-6">
            {/* Add Bookmark Form */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-medium text-zinc-100 flex items-center gap-2">
                    <Plus className="h-5 w-5 text-indigo-400" />
                    Add New Bookmark
                </h3>
                <form onSubmit={handleAddBookmark} className="space-y-4 sm:flex sm:space-x-4 sm:space-y-0">
                    <div className="flex-1">
                        <label htmlFor="title" className="sr-only">
                            Title
                        </label>
                        <input
                            type="text"
                            name="title"
                            id="title"
                            value={newBookmark.title}
                            onChange={(e) => setNewBookmark({ ...newBookmark, title: e.target.value })}
                            className="block w-full rounded-md border-0 bg-zinc-800 py-2.5 text-zinc-100 shadow-sm ring-1 ring-inset ring-zinc-700 placeholder:text-zinc-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6 pl-3"
                            placeholder="Bookmark Title (e.g., My Blog)"
                            required
                        />
                    </div>
                    <div className="flex-1">
                        <label htmlFor="url" className="sr-only">
                            URL
                        </label>
                        <input
                            type="text"
                            name="url"
                            id="url"
                            value={newBookmark.url}
                            onChange={(e) => setNewBookmark({ ...newBookmark, url: e.target.value })}
                            className="block w-full rounded-md border-0 bg-zinc-800 py-2.5 text-zinc-100 shadow-sm ring-1 ring-inset ring-zinc-700 placeholder:text-zinc-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6 pl-3"
                            placeholder="https://example.com"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isAdding}
                        className="flex w-full items-center justify-center rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:w-auto"
                    >
                        Add
                    </button>
                </form>
            </div>

            {/* Bookmarks List */}
            <div>
                {loading ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-32 animate-pulse rounded-xl bg-zinc-900 border border-zinc-800" />
                        ))}
                    </div>
                ) : bookmarks.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-500 mb-4">
                            <LinkIcon className="h-6 w-6" />
                        </div>
                        <h3 className="text-sm font-semibold text-zinc-100">No bookmarks yet</h3>
                        <p className="mt-1 text-sm text-zinc-400">Get started by creating a new bookmark above.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {bookmarks.map((bookmark) => (
                            <div
                                key={bookmark.id}
                                className="group relative flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 hover:bg-zinc-900 hover:border-zinc-700 hover:shadow-lg transition-all duration-200"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 group-hover:text-indigo-400 transition-colors">
                                            <LinkIcon className="h-5 w-5" />
                                        </div>
                                        <button
                                            onClick={() => handleDelete(bookmark.id)}
                                            className="rounded-full p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                                            title="Delete bookmark"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <h3 className="mt-4 text-base font-semibold leading-6 text-zinc-100 truncate pr-2">
                                        {bookmark.title || 'Untitled'}
                                    </h3>
                                    <p className="mt-1 text-sm text-zinc-500 truncate font-mono">
                                        {bookmark.url ? new URL(bookmark.url).hostname : 'No URL'}
                                    </p>
                                </div>
                                <div className="mt-6 flex items-center justify-between">
                                    <span className="text-xs text-zinc-600">
                                        {new Date(bookmark.created_at).toLocaleDateString()}
                                    </span>
                                    {bookmark.url && (
                                        <a
                                            href={bookmark.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1 text-sm font-medium text-indigo-400 hover:text-indigo-300"
                                        >
                                            Visit <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
