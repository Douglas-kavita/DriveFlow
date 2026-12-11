import Image from 'next/image'
import Link from 'next/link'
import { SiteShell } from './site'
import { Hero, Section } from './blocks'

const roles = [
  {
    title: 'Administrators',
    image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85',
    alt: 'School administrator coordinating work with a team',
    intro: 'Keep the school organised from one place.',
    points: ['Register students and manage digital profiles', 'Allocate instructors and schedule lessons', 'Track attendance, tickets and fee balances'],
  },
  {
    title: 'Instructors',
    image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=85',
    alt: 'A car being driven on a road',
    intro: 'Know who you are teaching and what comes next.',
    points: ['See assigned students and lesson times', 'Check your daily schedule', 'Record lesson activity and assessments'],
  },
  {
    title: 'Students',
    image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=900&q=85',
    alt: 'A modern car ready for a driving lesson',
    intro: 'Stay informed throughout your driving journey.',
    points: ['Access your digital student passport', 'Check your instructor and lesson schedule', 'View weekly tickets and account balance'],
  },
]

export function Landing() {
  return (
    <SiteShell>
      <Hero
        title="A better way to run your driving school."
        accent="Everything in sync."
        intro="DriveFlow brings students, instructors, lessons and school records together. Less paperwork. Clearer schedules. A smoother experience for everyone."
      >
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/login" className="rounded-xl bg-[#dcf77a] px-6 py-3.5 text-sm font-extrabold text-[#1d1440] shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">Get started <span aria-hidden="true">↗</span></Link>
          <Link href="/how-it-works" className="rounded-xl border border-[#d8d2ef] bg-white px-6 py-3.5 text-sm font-bold text-[#1d1440] transition hover:bg-violet-50">See how it works</Link>
        </div>
        <p className="mt-5 text-sm font-medium text-slate-500">One connected workspace for the whole driving school.</p>
      </Hero>

      <section className="bg-white px-5 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#6544c6]">One platform. Three clear views.</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1d1440] sm:text-4xl">The right tools for every role.</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">Everyone works from connected records, with a simple view of the information they need.</p>
          </div>
          <div className="mt-9 grid gap-6 lg:grid-cols-3">
            {roles.map((role, index) => (
              <article key={role.title} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="relative h-52 overflow-hidden bg-violet-50">
                  <Image src={role.image} alt={role.alt} fill unoptimized sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#1d1440]">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-extrabold text-[#1d1440]">{role.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{role.intro}</p>
                  <ul className="mt-5 space-y-3">
                    {role.points.map((point) => <li key={point} className="flex gap-2 text-sm leading-5 text-slate-600"><span className="font-bold text-[#6946ca]">✓</span><span>{point}</span></li>)}
                  </ul>
                  <Link href="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-[#5b35bb] hover:text-[#1d1440]">Go to sign in <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Section
        tone="soft"
        title="From enrolment to every lesson."
        intro="A simple workflow keeps the important details connected."
        cards={[
          ['01 · Register', 'Create a student profile with contact details, photograph and PDL information.'],
          ['02 · Allocate', 'Match students with instructors and available lesson slots.'],
          ['03 · Track', 'Record attendance, assessments and weekly lesson tickets.'],
          ['04 · Manage', 'Keep payments, balances and branch activity organised.'],
        ]}
        link={['/how-it-works', 'Explore the workflow']}
      />

      <Section
        title="Less paperwork. More clarity."
        intro="Bring the everyday work of a driving school into one organised place."
        cards={[
          ['Student records', 'Find student details, PDL information, lesson history and balances together.'],
          ['Instructor schedules', 'See who is available, who is assigned and what is coming up.'],
          ['Branch coordination', 'Keep each branch organised while giving authorised staff a shared view.'],
          ['Progress and payments', 'Follow learning progress, weekly tickets and account activity.'],
        ]}
        link={['/features', 'See all features']}
      />

      <section className="bg-[#1d1440] px-5 py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[1.2fr_.8fr]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#dcf77a]">DriveFlow</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Make every school day easier to coordinate.</h2>
            <p className="mt-4 max-w-xl leading-7 text-violet-100">Give your team one clear place to manage students, instructors, lessons and records.</p>
            <Link href="/login" className="mt-7 inline-flex rounded-xl bg-[#dcf77a] px-6 py-3.5 text-sm font-extrabold text-[#1d1440] transition hover:-translate-y-0.5">Enter DriveFlow ↗</Link>
          </div>
          <div className="relative h-64 overflow-hidden rounded-2xl border border-white/10">
            <Image src="https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1000&q=85" alt="Driving on an open road" fill unoptimized sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
