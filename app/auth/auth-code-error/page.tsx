export default function AuthCodeError() {
    return (
        <div className="flex h-screen items-center justify-center bg-zinc-950 text-white">
            <div className="text-center">
                <h1 className="text-2xl font-bold">Authentication Error</h1>
                <p className="mt-2 text-zinc-400">There was an error authenticating your request.</p>
                <a href="/login" className="mt-4 text-indigo-400 hover:text-indigo-300">
                    Try again
                </a>
            </div>
        </div>
    )
}
