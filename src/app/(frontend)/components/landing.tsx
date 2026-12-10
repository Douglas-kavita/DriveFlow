import Link from 'next/link'
import { SiteShell } from './site'

const steps = [
  ['Register', 'Create your student account and choose your branch.'],
  ['Book a lesson', 'Request a theory, computer or practical lesson. The school confirms it.'],
  ['Learn and be assessed', 'Your instructor or teacher records each of the 20 passport stages.'],
  ['Final sign-off', 'See your competency sign-off in your student passport.'],
]
const roles = [
  ['Students', 'Request lessons, follow your passport progress, and see your fee balance, payments and documents.'],
  ['Instructors and teachers', 'See your schedule and students, and record assessments.'],
  ['Reception', 'Add students, book lessons, record payments and review documents.'],
  ['Management', 'Approve schedules, manage the fleet and expenses, and read reports.'],
]

export function Landing() {
  return (
    <SiteShell>
      <section className="bg-[#1b1f24] px-5 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">Your driving lessons, records and fees in one place</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-300">DriveFlow replaces paper files and allocation books at Patterns Driving School.</p>
          <div className="mt-8 flex flex-wrap gap-3 font-bold">
            <Link href="/register" className="rounded-md bg-[#f4c20d] px-6 py-3 text-[#1b1f24]">Register as a student</Link>
            <Link href="/login" className="rounded-md border border-white/40 px-6 py-3">Sign in</Link>
          </div>
        </div>
        <div aria-hidden className="mx-auto mt-16 max-w-6xl border-t-4 border-dashed border-[#f4c20d]" />
      </section>
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
        <h2 className="text-3xl font-extrabold">How it works</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t-4 border-[#f4c20d] pt-4">
              <h3 className="text-lg font-bold">{i + 1}. {t}</h3>
              <p className="mt-2 text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>
      <section id="roles" className="scroll-mt-20 bg-slate-100 px-5 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold">Who it is for</h2>
          <dl className="mt-6 divide-y divide-slate-300">
            {roles.map(([t, d]) => (
              <div key={t} className="grid gap-2 py-5 sm:grid-cols-[16rem_1fr]">
                <dt className="font-bold">{t}</dt><dd className="text-slate-600">{d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-slate-600">Staff accounts are created by the school. Registration is for students.</p>
        </div>
      </section>
      <section id="privacy" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
        <h2 className="text-3xl font-extrabold">Your data</h2>
        <p className="mt-4 max-w-2xl text-slate-600">We collect your name, email, phone number and training choices to run your lessons. Students can see only their own records. Authorised school staff can see the records they need. Ask the school office to correct or delete your details.</p>
      </section>
    </SiteShell>
  )
}
