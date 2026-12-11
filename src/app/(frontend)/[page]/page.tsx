import { notFound } from 'next/navigation'
import { SiteShell, NAV } from '../components/site'
import { Hero, Section, type Block } from '../components/blocks'
import { ContactForm } from '../components/auth-forms'

const PAGES: Record<string, { title: string; intro: string; blocks: Block[] }> = {
  'how-it-works': { title: 'One student. Eight connected steps.', intro: 'Follow the school’s workflow from first registration through lessons, weekly tickets and account records. Register → Coordinate → Record → Manage.', blocks: [
    { title: 'Follow Amina’s journey.', intro: 'Illustrative records show what gets added, who uses it and how it connects to the next step.', link: ['/features', 'Explore the product features'], cards: [
      ['1. Student registration', 'Enrolment: an administrator registers the student and adds their contact details, photograph and Personal Driving Licence (PDL) information.', 'Amina Kamau · Registration received'],
      ['2. Digital student profile', 'The student has one central record for their details, instructor assignment, lesson history and relevant school records.', 'Amina Kamau · PDL ending 4028'],
      ['3. Instructor allocation', 'The administrator reviews availability and assigns a suitable instructor, replacing handwritten assignment lists.', 'James Mwangi · Westlands branch'],
      ['4. Lesson scheduling', 'Staff use available slots, student requirements and branch information to coordinate the lesson.', 'Tue 13 May · 10:00 · Westlands'],
      ['5. Attendance and lesson records', 'Attendance and lesson activity are recorded together, giving the school a history of what the student has completed.', 'Lesson 03 · Attended'],
      ['6. Weekly lesson tickets', 'Generate and keep a weekly ticket that reflects planned or recorded lesson activity for the student.', 'Ticket WT-018 · 12–18 May'],
      ['7. Student account management', 'Record payments and update the balance directly on the profile, where authorised staff can review it.', 'Payment KES 5,000 · Balance KES 3,500'],
      ['8. Centralised school management', 'The school reviews student, instructor, branch and lesson activity from the same administrative workspace.', 'Westlands and South B · Shared view']] }] },
  features: { title: 'The tools behind a well-run school.', intro: 'Explore how nine capabilities connect through the same student, instructor, lesson and branch records. Examples are illustrative.', blocks: [
    { title: 'Nine tools that work together.', link: ['/how-it-works', 'Follow the workflow'], cards: [
      ['Digital student management', 'Keep personal details, photo, PDL, instructor, lessons, balance and tickets together.', 'Find a student by name or PDL instead of searching a filing cabinet.'],
      ['Instructor management', 'Maintain instructor profiles, availability, assigned students, schedules and branch assignments.', 'Check who is available before allocating another student.'],
      ['Lesson scheduling', 'Coordinate students, instructors and open lesson slots across branches.', 'Choose a suitable time without calling multiple instructors.'],
      ['Branch management', 'Organise activity by location while keeping a shared view of students, lessons and operations.', 'See which branch owns an enrolment before changing its schedule.'],
      ['Digital attendance', 'Record attendance against the scheduled lesson and keep it in the student’s history.', 'Check whether a lesson happened without comparing registers.'],
      ['Weekly lesson tickets', 'Generate and retain weekly tickets linked to the student and their lesson activity.', 'Find a past ticket without searching a paper stack.'],
      ['Student accounts', 'Maintain payment history and outstanding balances on the student profile.', 'Answer a balance enquiry from the record used to track lessons.'],
      ['Student digital access', 'Give students a view of their own details, instructor, tickets, attendance and balances.', 'Students check their next lesson without a phone call.'],
      ['Administrative dashboard', 'Give staff one place to review the day and move between students, branches, lessons and accounts.', 'Spot upcoming lessons before making a scheduling change.']] }] },
  'who-its-for': { title: 'A clearer day for everyone at your school.', intro: 'Owners, administrators, instructors and students work from connected records, with access suited to each role.', blocks: [
    { title: 'The right information for each person.', intro: 'A shared workflow doesn’t mean everyone needs to see the same records.', link: ['/your-data', 'See how permissions are approached'], cards: [
      ['Driving school owners', 'See how the business is operating across locations.\n✓ Review registrations and branch activity.\n✓ See instructor availability and lesson allocation.\n✓ Track payments, balances and school records.\n✓ Spot duplicated administrative work.', 'Example: compare lesson activity at Westlands and South B before reallocating staff.'],
      ['School administrators', 'Coordinate the work that keeps each day on schedule.\n✓ Register students and update profiles.\n✓ Manage availability, assignments and lessons.\n✓ Record attendance and generate weekly tickets.\n✓ Monitor balances and schedules across branches.', 'Example: register a learner, assign an instructor and book a first lesson.'],
      ['Driving instructors', 'Know who you’re teaching and what’s scheduled.\n✓ See assigned students.\n✓ Review lesson schedules and daily responsibilities.\n✓ Review attendance, lesson records and assigned activity.', 'Example: check the next student and the outcome of their previous lesson.'],
      ['Students and learners', 'Find your details and lesson history without a physical file.\n✓ View personal details, photo, digital passport and PDL number.\n✓ See your instructor and lesson history.\n✓ Access weekly tickets and attendance.\n✓ Check your account balance.', 'Example: look up your weekly ticket and balance in your own profile.']] }] },
  'why-driveflow': { title: 'Spend less time chasing paperwork.', intro: 'See how moving from paper to connected records changes the work your team does every day. Less duplication, better visibility.', blocks: [
    { title: 'What changes when records connect?', intro: 'Compare six familiar pieces of driving-school administration.', cards: [
      ['Student records', 'Traditional: physical files are retrieved and updated by hand.', 'DriveFlow: digital profiles keep PDL details, lessons, tickets and balances together.'],
      ['Instructor allocation', 'Traditional: staff write names on lists and verify availability separately.', 'DriveFlow: staff check availability and record each assignment.'],
      ['Lesson scheduling', 'Traditional: paper schedules are checked and coordinated manually.', 'DriveFlow: a shared schedule connects lessons, instructors, slots and branches.'],
      ['Attendance', 'Traditional: registers are disconnected from lesson records.', 'DriveFlow: attendance is recorded against a lesson and kept in the student’s history.'],
      ['Payments and balances', 'Traditional: balances are reconciled across separate records.', 'DriveFlow: payments and balances stay with the student’s account.'],
      ['Branch coordination', 'Traditional: separate records hide activity across locations.', 'DriveFlow: branch records stay organised in one school-wide view.']] },
    { tone: 'lime', title: 'An organised school is easier to run.', intro: 'Spend less time looking for records and more time coordinating lessons. Give staff clearer visibility and students a more professional experience.', link: ['/features', 'Explore the platform'] }] },
  'your-data': { title: 'School records. Thoughtful access.', intro: 'People should see the records they need for their role, and no more.', blocks: [
    { tone: 'soft', title: 'What each role needs to see', intro: 'Illustrative access scope, not a published permission specification.', cards: [['Administrators', 'School or branch records needed for registration, scheduling, attendance and accounts.'], ['Instructors', 'Assigned students, relevant lesson details and attendance for their duties.'], ['Students', 'Their own profile, lesson history, weekly tickets and account balance.']] },
    { title: 'Six principles that guide the design.', link: ['/contact', 'Ask about your school’s data needs'], cards: [['Student data', 'Records can include contact details, a photograph, PDL information, instructor assignment, lesson history, tickets and account information. Each role sees only what it needs.'], ['School ownership and control', 'Schools decide which staff roles need access and review permissions as responsibilities change.'], ['User permissions', 'Permissions follow the work people do. Students need their own information; instructors need assigned records.'], ['Privacy and confidentiality', 'Sensitive details should not appear in unrelated workflows. Limit disclosure to authorised people.'], ['Data protection', 'Consider protection across collection, access, maintenance and retention. These are design principles, not claims about certifications.'], ['Secure account access', 'Use individual accounts, not shared logins. Review access when someone changes roles or leaves.']] }] },
  about: { title: 'Better operations for driving schools.', intro: 'DriveFlow is a digital management platform designed to replace fragmented school administration with connected, organised records.', blocks: [
    { title: 'Why we’re here', cards: [['Our mission', 'Make daily administration easier. Help schools organise registrations, lessons, instructors and balances so staff spend less time reconciling paperwork.'], ['Our vision', 'Give every school a clearer view. Make modern school management practical for a single location or a growing network, in Kenya and beyond.']] },
    { tone: 'soft', title: 'Why this work matters', intro: 'Driving schools coordinate many people and records. When files, schedules and payments live in different places, even a simple update can take several calls. DriveFlow keeps those records connected while giving each role a view suited to its work.' },
    { tone: 'lime', title: 'Build around real school workflows.', intro: 'The design starts with the work schools already do: registering students, coordinating instructors, recording lessons and keeping accurate balances.', link: ['/contact', 'Contact us'] }] },
  contact: { title: 'Let’s talk about your driving school.', intro: 'Tell us what you’re looking for and how your school operates. Product enquiries and driving-school partnerships are welcome.', blocks: [] },
}

export const dynamicParams = false
export const generateStaticParams = () => NAV.map(([page]) => ({ page }))

export default async function MarketingPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params
  const content = PAGES[page]
  if (!content) notFound()
  return (
    <SiteShell>
      <Hero title={content.title} intro={content.intro} />
      {page === 'contact' && <ContactForm />}
      {content.blocks.map((b) => <Section key={b.title} {...b} />)}
    </SiteShell>
  )
}
