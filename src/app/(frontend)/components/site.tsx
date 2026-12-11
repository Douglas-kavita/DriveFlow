import Link from 'next/link'

export const NAV = [['how-it-works', 'How It Works'], ['features', 'Features'], ['who-its-for', "Who It's For"], ['why-driveflow', 'Why DriveFlow'], ['your-data', 'Your Data'], ['about', 'About'], ['contact', 'Contact']]

const primaryLinks = NAV.slice(0, 4)
const lime = 'rounded-xl bg-[#dcf77a] px-4 py-2.5 font-extrabold text-[#1d1440] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md'

export function SiteShell({ children, cta = true }: { children: React.ReactNode; cta?: boolean }) {
  const links = NAV.map(([h, t]) => <Link key={h} href={`/${h}`} className="rounded-lg px-2 py-2 transition hover:bg-violet-50 hover:text-[#5b35bb]">{t}</Link>)
  const desktopLinks = primaryLinks.map(([h, t]) => <Link key={h} href={`/${h}`} className="rounded-lg px-2 py-2 transition hover:bg-violet-50 hover:text-[#5b35bb]">{t}</Link>)
  return (
    <div className="min-h-screen bg-white text-[#1d1440]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="sticky top-0 z-30 border-b border-violet-100/80 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3.5">
          <Link href="/" aria-label="DriveFlow home" className="mr-auto inline-flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-[#1d1440] text-sm text-[#dcf77a]">◈</span>
            <span>DriveFlow</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-2 text-sm font-semibold text-slate-600 lg:flex">{desktopLinks}</nav>
          <Link href="/login" className={lime}>Sign in <span aria-hidden="true">↗</span></Link>
          <details className="relative lg:hidden">
            <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-xl border border-slate-200 text-lg font-bold text-[#1d1440]" aria-label="Open navigation">☰</summary>
            <nav aria-label="Mobile navigation" className="absolute right-0 top-12 z-40 flex w-64 flex-col rounded-2xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700 shadow-xl">{links}<Link href="/login" className="mt-2 rounded-lg bg-[#f3f8dc] px-3 py-2.5 font-extrabold text-[#1d1440]">Sign in ↗</Link></nav>
          </details>
        </div>
      </header>
      <main>{children}</main>
      {cta && (
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[#1d1440] p-7 text-white shadow-xl shadow-violet-950/10 sm:p-10">
            <div className="max-w-2xl"><h2 className="text-2xl font-extrabold sm:text-3xl">Bring your driving school into sync.</h2><p className="mt-3 leading-6 text-violet-200">A clearer way to organise students, instructors and daily operations.</p></div>
            <Link href="/login" className={lime}>Get started ↗</Link>
          </div>
        </div>
      )}
      <footer className="bg-[#160f33] px-5 py-10 text-sm text-violet-100">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-8">
          <div><Link href="/" className="inline-flex items-center gap-2 text-lg font-extrabold text-white"><span className="grid size-8 place-items-center rounded-lg bg-white/10 text-[#dcf77a]">◈</span>DriveFlow</Link><p className="mt-3 max-w-xs leading-6 text-violet-200">One connected workspace for driving schools.</p></div>
          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-8 gap-y-2">{links}<Link href="/login" className="rounded-lg px-2 py-2 font-bold text-[#dcf77a]">Sign in</Link></nav>
        </div>
        <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 pt-5 text-xs text-violet-300">DriveFlow · Driving school management</div>
      </footer>
    </div>
  )
}
