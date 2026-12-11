import Image from 'next/image'
import Link from 'next/link'

export type Card = [string, string, string?]
export type Block = { title: string; intro?: string; cards?: Card[]; tone?: 'dark' | 'soft' | 'lime'; link?: [string, string] }

export function Hero({ title, accent, intro, children }: { title: string; accent?: string; intro: string; children?: React.ReactNode }) {
  return (
    <section className="overflow-hidden bg-[#f4f2fd] px-5 py-12 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#6544c6]">DriveFlow · Driving school management</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1d1440] sm:text-5xl lg:text-[3.5rem]">{title} {accent && <span className="mt-2 block text-[#5b2fd6]">{accent}</span>}</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">{intro}</p>
          {children}
        </div>
        <div className="relative min-h-64 overflow-hidden rounded-3xl shadow-xl shadow-violet-950/10 sm:min-h-80 lg:min-h-[390px]">
          <Image src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1400&q=85" alt="A car travelling along a road" fill unoptimized priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#1d1440]/35 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 rounded-2xl border border-white/30 bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6544c6]">One connected platform</p>
            <p className="mt-1 text-sm font-extrabold text-[#1d1440]">Students · Instructors · Schools</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Section({ title, intro, cards = [], tone, link }: Block) {
  const bg = tone === 'dark' ? 'bg-[#1d1440] text-white' : tone === 'soft' ? 'bg-[#f4f2fd]' : tone === 'lime' ? 'bg-[#f3f8dc]' : 'bg-white'
  return (
    <section className={`px-5 py-12 sm:py-16 ${bg}`}>
      <div className="mx-auto max-w-6xl">
        <h2 className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${tone === 'dark' ? 'text-white' : 'text-[#1d1440]'}`}>{title}</h2>
        {intro && <p className="mt-3 max-w-3xl leading-7 opacity-80">{intro}</p>}
        {cards.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
            {cards.map(([t, d, note], index) => (
              <article key={t} className="rounded-2xl border border-slate-200/80 bg-white p-5 text-[#1d1440] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <span className="grid size-9 place-items-center rounded-xl bg-[#f0edfb] text-xs font-extrabold text-[#6544c6]">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-4 font-extrabold">{t}</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{d}</p>
                {note && <p className="mt-3 rounded-xl bg-[#f3f8dc] p-3 text-xs leading-5 text-[#39431d]">{note}</p>}
              </article>
            ))}
          </div>
        )}
        {link && <Link href={link[0]} className={`mt-7 inline-flex items-center gap-2 font-extrabold ${tone === 'dark' ? 'text-[#dcf77a]' : 'text-[#5b35bb]'}`}>{link[1]} <span aria-hidden="true">→</span></Link>}
      </div>
    </section>
  )
}
