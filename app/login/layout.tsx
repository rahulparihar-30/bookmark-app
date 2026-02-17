import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Login - Access Your Bookmarks',
    description: 'Sign in to Smart Bookmark to manage your links securely. Supports Google OAuth for fast entry.',
}

export default function LoginLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return <>{children}</>
}
