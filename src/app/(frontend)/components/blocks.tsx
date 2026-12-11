import Link from 'next/link'

export type Card = [string, string, string?]
export type Block = { title: string; intro?: string; cards?: Card[]; tone?: 'dark' | 'soft' | 'lime'; link?: [string, string] }

export function Hero({ title, accent, intro, children }: { title: string; accent?: string; intro: string; children?: React.ReactNode }) {
  return (
    <section className="bg-[#f4f2fd] px-5 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">{title} {accent && <span className="block text-[#5b2fd6]">{accent}</span>}</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">{intro}</p>
        {children}
      </div>
    </section>
  )
}

export function Section({ title, intro, cards = [], tone, link }: Block) {
  const bg = tone === 'dark' ? 'bg-[#1d1440] text-white' : tone === 'soft' ? 'bg-[#f4f2fd]' : tone === 'lime' ? 'bg-[#f3f8dc]' : ''
  return (
    <section className={`px-5 py-12 ${bg}`}>
      <div className="mx-auto max-w-6xl">
        <h2 className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
        {intro && <p className="mt-2 max-w-3xl opacity-80">{intro}</p>}
        {cards.length > 0 && (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
            {cards.map(([t, d, note]) => (
              <article key={t} className="rounded-xl border border-violet-200 bg-white p-5 text-[#1d1440]">
                <h3 className="font-bold">{t}</h3>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{d}</p>
                {note && <p className="mt-3 rounded-md bg-[#f3f8dc] p-2 text-xs">{note}</p>}
              </article>
            ))}
          </div>
        )}
        {link && <Link href={link[0]} className={`mt-6 inline-block font-bold ${tone === 'dark' ? 'text-[#dcf77a]' : 'text-[#5b2fd6]'}`}>{link[1]} →</Link>}
      </div>
    </section>
  )
}
