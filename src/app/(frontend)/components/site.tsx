import Link from 'next/link'

export const NAV = [['how-it-works', 'How It Works'], ['features', 'Features'], ['who-its-for', "Who It's For"], ['why-driveflow', 'Why DriveFlow'], ['your-data', 'Your Data'], ['about', 'About'], ['contact', 'Contact']]
const lime = 'rounded-md bg-[#dcf77a] px-4 py-2 font-bold text-[#1d1440]'

export function SiteShell({ children, cta = true }: { children: React.ReactNode; cta?: boolean }) {
  const links = NAV.map(([h, t]) => <Link key={h} href={`/${h}`} className="py-2">{t}</Link>)
  return (
    <div className="min-h-screen bg-white text-[#1d1440]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3 text-sm">
          <Link href="/" className="mr-auto text-lg font-extrabold">◈ DriveFlow</Link>
          <nav className="hidden gap-5 lg:flex">{links}</nav>
          <Link href="/login" className={lime}>Get Started ↗</Link>
          <details className="lg:hidden">
            <summary className="cursor-pointer list-none font-bold">☰ Menu</summary>
            <nav className="absolute inset-x-0 top-full flex flex-col border-b bg-white px-5 py-3 text-base">{links}</nav>
          </details>
        </div>
      </header>
      <main>{children}</main>
      {cta && (
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#1d1440] p-8 text-white">
            <div><h2 className="text-2xl font-extrabold sm:text-3xl">Bring your driving school into the digital age.</h2><p className="mt-2 text-violet-200">Start with a better way to organise the work you do every day.</p></div>
            <Link href="/login" className={lime}>Get Started ↗</Link>
          </div>
        </div>
      )}
      <footer className="bg-[#160f33] px-5 py-10 text-sm text-violet-100">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-8">
          <p><strong className="text-lg">◈ DriveFlow</strong><br />One connected workspace for driving schools.</p>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2">{links}<Link href="/login" className="py-2">Get Started</Link></nav>
        </div>
      </footer>
    </div>
  )
}
