import Link from 'next/link'
import { SiteShell } from './site'
import { Hero, Section } from './blocks'

function Preview() {
  return (
    <figure className="mt-10 rounded-2xl bg-gradient-to-br from-[#1d1440] to-[#5b2fd6] p-4 sm:p-8">
      <figcaption className="mb-3 text-xs font-bold text-white">Product concept, illustrative records</figcaption>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <div className="rounded-xl bg-white p-5">
          <p className="text-xs">Westlands Driving School · All branches</p>
          <h3 className="text-xl font-bold">Operations overview</h3>
          <div className="my-4 grid grid-cols-3 gap-2">{[['128', 'Active students'], ['24', 'Lessons today'], ['12', 'Instructors']].map(([n, l]) => <p key={l} className="rounded-lg bg-[#f4f2fd] p-3 text-xs"><b className="block text-xl">{n}</b>{l}</p>)}</div>
          {['08:30 Amina Kamau · Completed', '10:00 Brian Otieno · Scheduled', '11:30 Neema Wanjiku · Scheduled', '14:00 Daniel Kiptoo · Scheduled'].map((r) => <p key={r} className="border-t py-2 text-sm">{r}</p>)}
        </div>
        <div className="self-center rounded-xl bg-white p-5 text-sm">
          <p className="text-xs text-[#5b2fd6]">Student profile</p><b className="text-lg">Amina Kamau</b><p>PDL •••• 4028</p>
          <p className="mt-3">Assigned instructor<br /><b>James Mwangi</b></p>
          <p className="mt-3 rounded-md bg-[#f3f8dc] p-2">Weekly lesson ticket<br />12–18 May · 2 lessons</p>
          <p className="mt-3 font-bold">Balance · KES 3,500</p>
        </div>
      </div>
    </figure>
  )
}

export function Landing() {
  return (
    <SiteShell>
      <Hero title="Your Driving School." accent="Finally in Sync." intro="Manage students, instructors, lessons and school operations from one connected platform. DriveFlow brings your driving school into the digital age.">
        <div className="mt-6 flex flex-wrap gap-3 font-bold">
          <Link href="/login" className="rounded-md bg-[#dcf77a] px-5 py-3">Get Started ↗</Link>
          <Link href="/how-it-works" className="rounded-md border border-violet-300 bg-white px-5 py-3">Explore How It Works →</Link>
        </div>
        <p className="mt-4 text-xs font-bold">Built for driving schools, not generic CRMs</p>
        <Preview />
      </Hero>
      <Section title="Still running your driving school on paperwork?" intro="When lessons, records and balances live in different places, coordinating the day takes longer than it should." link={['/why-driveflow', 'Compare paper and digital workflows']} cards={[['Student files', 'Staff have to pull a physical file to look up a PDL number or find a student’s latest lesson record.'], ['Schedules and tickets', 'Instructor assignments, attendance and weekly tickets are easy to lose track of when they’re kept on different sheets.'], ['Payments and branches', 'Separate records make it harder to reconcile balances or see what is happening across locations.']]} />
      <Section tone="dark" title="One platform. Your entire driving school." intro="A student profile links the information each role needs, from the first registration to the most recent lesson and payment record." link={['/features', 'Explore Features']} cards={[['01 Student profile', ''], ['02 Instructor assignment', ''], ['03 Lesson and attendance', ''], ['04 Ticket and balance', '']]} />
      <Section tone="soft" title="The tools to run the day." intro="Each tool works with the same student and lesson records, so staff don’t have to keep separate copies." link={['/features', 'See all nine features']} cards={[['Digital student profiles', 'Keep PDL details, instructor assignments, records and balances in one place.'], ['Instructor management', 'Organise availability and see assigned students and lessons.'], ['Lesson scheduling', 'Coordinate open slots, students, instructors and locations.'], ['Branch visibility', 'Keep each location organised with a shared view across branches.'], ['Attendance and tickets', 'Keep lesson activity and weekly tickets together.'], ['Student accounts', 'Record payments and see the balance on each student profile.']]} />
      <Section title="From registration to a complete record." intro="Follow one student through the school, with every step linked to the same record." link={['/how-it-works', 'See the full eight-step journey']} cards={[['Register and create a profile', 'Add contact information, a photograph and PDL details.'], ['Assign and schedule', 'Choose an instructor and book suitable lesson slots.'], ['Record attendance and tickets', 'Update lesson history and generate a weekly ticket.'], ['Manage accounts and branches', 'Keep balances and school activity in view.']]} />
      <Section tone="soft" title="Four roles. One shared workflow." intro="Information is organised around the people who need it." link={['/who-its-for', 'Find the right view for your role']} cards={[['Owners', 'See how the school and its branches are operating.'], ['Administrators', 'Register students and coordinate the daily schedule.'], ['Instructors', 'See assigned students and track lesson activity.'], ['Students', 'Find their own tickets, records and balances.']]} />
      <Section tone="lime" title="The right records, for the right people." intro="DriveFlow is designed around role-based access and responsible handling of student and school records." link={['/your-data', 'Read our data principles']} />
    </SiteShell>
  )
}
