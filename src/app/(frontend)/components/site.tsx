import Link from 'next/link'

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1b1f24]" style={{ fontFamily: 'Overpass, sans-serif' }}>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
          <Link href="/" className="mr-auto text-xl font-extrabold">DriveFlow</Link>
          <a href="/#how" className="hidden sm:block">How it works</a>
          <a href="/#roles" className="hidden sm:block">Who it is for</a>
          <a href="/#privacy" className="hidden sm:block">Your data</a>
          <Link href="/login" className="font-bold">Sign in</Link>
          <Link href="/register" className="rounded-md bg-[#f4c20d] px-4 py-2 font-bold">Register</Link>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-[#1b1f24] px-5 py-8 text-sm text-slate-300">
        <p className="mx-auto max-w-6xl">DriveFlow, the student and school system of Patterns Driving School, Nairobi.</p>
      </footer>
    </div>
  )
}
