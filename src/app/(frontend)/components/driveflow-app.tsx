'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { QuickForm, type QuickData } from './quick-form'
import {
  createAssessmentAction,
  decideBookingAction,
  logoutAction,
  type ActionState,
} from '../actions'

type ID = string | number
type Relation =
  | ID
  | { id: ID; name?: string; description?: string; order?: number; registration?: string }
type UserView = {
  id: ID
  name: string
  email?: string
  role: string
  phone?: string
  createdAt?: string
  branch?: Relation
  school?: Relation
}
type Stage = {
  id: ID
  order: number
  description: string
  category: string
  responsibleRole: string
}
type Assessment = {
  id: ID
  student: Relation
  stage: Relation
  assessor: Relation
  assessorRole: string
  assessedAt: string
  result: string
  completionStatus: string
  notes?: string
}
type Booking = {
  id: ID
  student: Relation
  lessonType: string
  startsAt: string
  endsAt: string
  location: string
  instructor?: Relation
  vehicle?: Relation
  status: string
  allocationStatus: string
  decisionReason?: string
  unallocatedReason?: string
  emergencyChange?: boolean
}
type Vehicle = {
  id: ID
  registration: string
  makeModel: string
  transmission: string
  status: string
  mileage: number
  insuranceExpiry: string
  inspectionExpiry: string
  nextServiceMileage?: number
}
type Payment = {
  id: ID
  receiptNumber: string
  student: Relation
  amount: number
  method: string
  paidAt: string
  status: string
}
type Profile = {
  id: ID
  user: Relation
  admissionNumber: string
  idNumber?: string
  pdlNumber?: string
  classLabel?: string
  createdAt?: string
  programme: string
  transmission?: string
  pdlStatus: string
  activationStatus: string
  feeBalance: number
  onboardingComplete: boolean
}
type DocumentView = {
  id: ID
  title: string
  documentType: string
  reviewStatus: string
  expiryDate?: string
}
type NotificationView = { id: ID; title: string; message: string; type: string; readAt?: string }
type Expense = {
  id: ID
  description: string
  category: string
  amount: number
  expenseDate: string
}

export type DriveFlowData = {
  user: UserView
  users: UserView[]
  profiles: Profile[]
  stages: Stage[]
  assessments: Assessment[]
  bookings: Booking[]
  vehicles: Vehicle[]
  payments: Payment[]
  documents: DocumentView[]
  notifications: NotificationView[]
  expenses: Expense[]
}

const iconPaths: Record<string, string> = {
  dashboard: 'M4 13h6V4H4v9Zm10 7h6v-9h-6v9ZM4 20h6v-3H4v3Zm10-13h6V4h-6v3Z',
  passport: 'M6 3h9a3 3 0 0 1 3 3v15H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 5h6M8 12h6M8 16h4',
  calendar: 'M6 3v3m12-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  payments: 'M4 6h16v12H4V6Zm0 4h16M8 15h3',
  fleet: 'M3 15V8l3-4h12l3 4v7M5 15v3m14-3v3M3 11h18M7 14h.01M17 14h.01',
  documents: 'M14 2H6a2 2 0 0 0-2 2v16h16V8l-6-6Zm0 0v6h6M8 13h8M8 17h6',
  reports: 'M4 20V10m6 10V4m6 16v-7m5 7H2',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4',
  search: 'm21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
}

function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24">
      <path
        d={iconPaths[name]}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  )
}

const relationName = (value?: Relation, fallback = 'Not assigned') =>
  typeof value === 'object' && value
    ? (value.name ?? value.description ?? value.registration ?? fallback)
    : fallback
const relationID = (value?: Relation) => (typeof value === 'object' && value ? value.id : value)
const currency = (value: number) => `KSh ${value.toLocaleString('en-KE')}`
const shortDate = (value: string) =>
  new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(value),
  )
const dateTime = (value: string) =>
  new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
const initialAction: ActionState = { ok: false, message: '' }

function Badge({ value }: { value: string }) {
  const normalized = value.toLowerCase()
  const tone =
    normalized.includes('approved') ||
    normalized.includes('complete') ||
    normalized.includes('active') ||
    normalized.includes('competent') ||
    normalized.includes('verified') ||
    normalized.includes('available')
      ? 'bg-green-50 text-green-700 ring-green-600/15'
      : normalized.includes('reject') ||
          normalized.includes('overdue') ||
          normalized.includes('expired') ||
          normalized.includes('maintenance') ||
          normalized.includes('not-yet')
        ? 'bg-red-50 text-red-700 ring-red-600/15'
        : normalized.includes('pending') ||
            normalized.includes('practice') ||
            normalized.includes('unallocated')
          ? 'bg-amber-50 text-amber-700 ring-amber-600/15'
          : 'bg-violet-50 text-violet-700 ring-violet-600/15'
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${tone}`}
    >
      {value.replaceAll('-', ' ')}
    </span>
  )
}

function Metric({
  label,
  value,
  note,
  tone = 'blue',
}: {
  label: string
  value: string
  note: string
  tone?: 'blue' | 'green' | 'amber' | 'red'
}) {
  const bars = {
    blue: 'bg-violet-600',
    green: 'bg-green-600',
    amber: 'bg-amber-600',
    red: 'bg-red-600',
  }
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <span className={`absolute inset-y-5 left-0 w-1 rounded-r-full ${bars[tone]}`} />
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">{value}</p>
      <p className="mt-2 text-xs font-medium text-slate-400">{note}</p>
    </div>
  )
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="grid min-h-48 place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
      <div>
        <span className="mx-auto grid size-11 place-items-center rounded-full bg-white text-slate-400 shadow-sm">
          <Icon name="documents" />
        </span>
        <p className="mt-4 font-semibold text-slate-800">{title}</p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>
      </div>
    </div>
  )
}

function AssessmentForm({ data }: { data: DriveFlowData }) {
  const [state, action, pending] = useActionState(createAssessmentAction, initialAction)
  const router = useRouter()
  useEffect(() => {
    if (state.ok) router.refresh()
  }, [router, state.ok])
  const students = data.users.filter((user) => user.role === 'student')
  return (
    <form action={action} className="rounded-2xl border border-violet-100 bg-violet-50/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-[#1D1440]">Confirm a completed lesson</p>
          <p className="mt-1 text-sm text-slate-500">
            Saved with your authenticated identity and shown on the passport immediately.
          </p>
        </div>
        <Badge value={data.user.role} />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <select
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          name="student"
          required
        >
          <option value="">Select student</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name}
            </option>
          ))}
        </select>
        <select
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          name="stage"
          required
        >
          <option value="">Select passport stage</option>
          {data.stages
            .filter(
              (stage) =>
                stage.responsibleRole === 'both' || stage.responsibleRole === data.user.role,
            )
            .map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.order}. {stage.description}
              </option>
            ))}
        </select>
        <select
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          name="result"
          required
        >
          <option value="competent">Competent</option>
          <option value="needs-practice">Needs practice</option>
          <option value="not-yet-competent">Not yet competent</option>
        </select>
      </div>
      <textarea
        className="mt-3 min-h-24 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
        name="notes"
        placeholder="Assessment notes and next steps"
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        {state.message ? (
          <p className={`text-sm font-medium ${state.ok ? 'text-green-700' : 'text-red-700'}`}>
            {state.message}
          </p>
        ) : (
          <span />
        )}
        <button
          className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          disabled={pending}
          type="submit"
        >
          {pending ? 'Saving…' : 'Save assessment'}
        </button>
      </div>
    </form>
  )
}

function BookingDecision({ booking }: { booking: Booking }) {
  const [state, action, pending] = useActionState(decideBookingAction, initialAction)
  const router = useRouter()
  useEffect(() => {
    if (state.ok) router.refresh()
  }, [router, state.ok])
  return (
    <form
      action={action}
      className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 md:grid-cols-[auto_1fr_auto]"
    >
      <input name="booking" type="hidden" value={booking.id} />
      <select
        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        name="decision"
      >
        <option value="approved">Approve</option>
        <option value="rejected">Reject</option>
        <option value="overridden">Override</option>
      </select>
      <input
        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
        name="reason"
        placeholder="Required decision reason"
      />
      <button
        className="rounded-lg bg-[#1D1440] px-4 text-sm font-semibold text-white disabled:opacity-50"
        disabled={pending}
        type="submit"
      >
        {pending ? 'Saving…' : 'Apply'}
      </button>
      {state.message && (
        <p
          className={`text-xs font-medium md:col-span-3 ${state.ok ? 'text-green-700' : 'text-red-700'}`}
        >
          {state.message}
        </p>
      )}
    </form>
  )
}

const PAYBILLS = ['748756', '674658']

function StudentPassport({ data, profile, latest }: { data: DriveFlowData; profile?: Profile; latest: Map<ID, Assessment> }) {
  const u = data.user
  const balance = profile?.feeBalance ?? 0
  const balanceAt = (iso: string) =>
    data.payments.filter((p) => p.status === 'completed' && new Date(p.paidAt) > new Date(iso)).reduce((n, p) => n + p.amount, balance)
  const done = data.stages.filter((s) => latest.get(s.id)?.completionStatus === 'completed').length
  const facts: [string, string][] = [
    ['Student ID', profile?.admissionNumber ?? '—'],
    ['ID No', profile?.idNumber || '—'],
    ['PDL No', profile?.pdlNumber || 'Not yet issued'],
    ['Tel No', u.phone || '—'],
    ['Branch', relationName(u.branch, '—')],
    ['Registered', profile?.createdAt ? shortDate(profile.createdAt) : '—'],
  ]
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-[#1D1440] to-violet-700 p-5 text-white sm:p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/15 text-2xl font-bold">{u.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-200">Student passport · {profile?.classLabel ?? 'Class BC Combined'}</p>
            <h2 className="truncate text-2xl font-bold sm:text-3xl">{u.name}</h2>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          {facts.map(([k, v]) => <div key={k} className="rounded-xl bg-white/10 p-3"><dt className="text-xs text-violet-200">{k}</dt><dd className="mt-0.5 break-words font-semibold">{v}</dd></div>)}
        </dl>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-end justify-between gap-3 p-5">
          <div><h3 className="text-xl font-bold text-[#1D1440]">My lessons</h3><p className="text-sm text-slate-500">{done} of {data.stages.length} completed</p></div>
          <p className="text-sm">Fee balance <b className="ml-1 text-lg text-[#1D1440]">{currency(balance)}</b></p>
        </div>
        <div className="mx-5 mb-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-violet-600" style={{ width: `${data.stages.length ? (done / data.stages.length) * 100 : 0}%` }} /></div>
        <div className="hidden grid-cols-[2.5rem_1fr_7rem_8rem_10rem] gap-3 border-y bg-slate-50 px-5 py-2 text-xs font-bold uppercase text-slate-500 sm:grid"><span>No</span><span>Lesson</span><span>Date</span><span>Fee balance</span><span>Signed by</span></div>
        <ol>
          {data.stages.map((stage) => {
            const a = latest.get(stage.id)
            return (
              <li key={stage.id} className="grid grid-cols-[2.5rem_1fr] gap-x-3 gap-y-1 border-b px-5 py-3 text-sm last:border-0 sm:grid-cols-[2.5rem_1fr_7rem_8rem_10rem]">
                <span className={`grid size-8 place-items-center rounded-lg text-xs font-bold ${a?.completionStatus === 'completed' ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{stage.order}</span>
                <span className="self-center font-semibold text-[#1D1440]">{stage.description}</span>
                <span className="col-start-2 text-slate-500 sm:col-start-auto sm:self-center">{a ? shortDate(a.assessedAt) : <span className="text-slate-400">Not yet</span>}</span>
                <span className="col-start-2 text-slate-500 sm:col-start-auto sm:self-center">{a ? currency(balanceAt(a.assessedAt)) : '—'}</span>
                <span className="col-start-2 text-slate-500 sm:col-start-auto sm:self-center">{a?.completionStatus === 'completed' ? <b className="font-semibold text-green-700">✓ {relationName(a.assessor)}{a.assessorRole === 'receptionist' ? ' (Office)' : ''}</b> : a ? 'In progress' : '—'}</span>
              </li>
            )
          })}
        </ol>
      </section>
      <section className="rounded-2xl border border-violet-100 bg-violet-50 p-5 text-sm leading-6 text-violet-900">
        <p className="font-bold">Fees and PDL</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Fees must be cleared within 7 days of enrolment.</li>
          <li>A penalty of KSh 3,000 applies if training goes beyond 3 months.</li>
          <li>Every student must take the theory assessment test, which is submitted to the government testing unit.</li>
          <li>Your PDL is approved once the entire fee is cleared.</li>
          <li>Pay by M-Pesa only (no cash): Paybill {PAYBILLS.join(' or ')}.</li>
        </ul>
      </section>
    </div>
  )
}

export function DriveFlowApp({ data }: { data: DriveFlowData }) {
  const [section, setSection] = useState(data.user.role === 'student' ? 'passport' : 'dashboard')
  const [query, setQuery] = useState('')
  const role = data.user.role
  const profile =
    data.profiles.find((item) => relationID(item.user) === data.user.id) ?? data.profiles[0]
  const latestByStage = useMemo(() => {
    const map = new Map<ID, Assessment>()
    for (const assessment of [...data.assessments].sort(
      (a, b) => +new Date(a.assessedAt) - +new Date(b.assessedAt),
    ))
      map.set(relationID(assessment.stage) ?? '', assessment)
    return map
  }, [data.assessments])
  const completed = data.stages.filter(
    (stage) => latestByStage.get(stage.id)?.completionStatus === 'completed',
  ).length
  const progress = data.stages.length ? Math.round((completed / data.stages.length) * 100) : 0
  const attended = data.bookings.filter((booking) => booking.status === 'attended').length
  const filteredBookings = data.bookings.filter((booking) =>
    `${relationName(booking.student)} ${booking.lessonType} ${booking.location}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )

  const allNav = [
    ['dashboard', 'Dashboard', 'dashboard'],
    ['passport', 'Student passport', 'passport'],
    ['schedule', 'Bookings & schedule', 'calendar'],
    ['students', 'Students', 'users'],
    ['payments', 'Payments', 'payments'],
    ['fleet', 'Fleet', 'fleet'],
    ['documents', 'Documents', 'documents'],
    ['reports', 'Reports', 'reports'],
  ]
  const allowed =
    role === 'student'
      ? ['dashboard', 'passport', 'schedule', 'payments', 'documents']
      : role === 'instructor' || role === 'teacher'
        ? ['dashboard', 'passport', 'schedule', 'students', 'documents']
        : role === 'receptionist'
          ? ['dashboard', 'passport', 'schedule', 'students', 'payments', 'documents']
          : allNav.map(([id]) => id)
  const nav = allNav.filter(([id]) => allowed.includes(id))

  const quick: QuickData = {
    role,
    students: data.users.filter((u) => u.role === 'student').map((u) => [String(u.id), u.name] as [string, string]),
    staff: data.users.filter((u) => u.role === 'instructor').map((u) => [String(u.id), u.name] as [string, string]),
    vehicles: data.vehicles.filter((v) => !['maintenance', 'inactive'].includes(v.status)).map((v) => [String(v.id), `${v.registration} · ${v.makeModel}`] as [string, string]),
    documents: data.documents.filter((d) => d.reviewStatus === 'pending').map((d) => [String(d.id), d.title] as [string, string]),
  }

  const exportCSV = () => {
    const rows = [
      ['Receipt', 'Student', 'Amount', 'Method', 'Date', 'Status'],
      ...data.payments.map((payment) => [
        payment.receiptNumber,
        relationName(payment.student),
        payment.amount,
        payment.method,
        payment.paidAt,
        payment.status,
      ]),
    ]
    const blob = new Blob(
      [
        rows
          .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
          .join('\n'),
      ],
      { type: 'text/csv' },
    )
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'driveflow-payments.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="min-h-screen bg-[#F4F2FD] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#1D1440] text-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <span className="grid size-10 place-items-center rounded-xl bg-violet-600 font-bold">
            DF
          </span>
          <div>
            <strong className="block text-lg">DriveFlow</strong>
            <span className="text-xs text-slate-400">Sample Driving School</span>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {nav.map(([id, label, icon]) => (
            <button
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${section === id ? 'bg-violet-600 text-white shadow-lg shadow-violet-950/25' : 'text-slate-300 hover:bg-white/8 hover:text-white'}`}
              key={id}
              onClick={() => setSection(id)}
              type="button"
            >
              <Icon name={icon} />
              {label}
            </button>
          ))}
        </nav>
        <div className="m-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-wider text-slate-400">Signed in as</p>
          <p className="mt-2 font-semibold">{data.user.name}</p>
          <p className="text-sm capitalize text-violet-300">{role}</p>
          <form action={logoutAction}>
            <button
              className="mt-4 text-sm font-semibold text-slate-300 hover:text-white"
              type="submit"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-violet-600">
              Sample Driving School
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#1D1440]">
              {allNav.find(([id]) => id === section)?.[1]}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <label className="relative hidden sm:block">
              <Icon className="absolute left-3 top-2.5 size-5 text-slate-400" name="search" />
              <input
                className="h-10 w-60 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-violet-500"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search records"
                value={query}
              />
            </label>
            <button
              aria-label="Notifications"
              className="relative grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600"
              type="button"
            >
              <Icon name="bell" />
              {data.notifications.filter((item) => !item.readAt).length > 0 && (
                <span className="absolute right-2 top-2 size-2 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>
            <span className="grid size-10 place-items-center rounded-xl bg-[#1D1440] text-sm font-bold text-white">
              {data.user.name
                .split(' ')
                .map((part) => part[0])
                .slice(0, 2)
                .join('')}
            </span>
          </div>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          {nav.map(([id, label]) => (
            <button
              className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold ${section === id ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              key={id}
              onClick={() => setSection(id)}
              type="button"
            >
              {label}
            </button>
          ))}
        </nav>

        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {section === 'dashboard' && (
            <div className="space-y-6">
              {data.notifications.length > 0 && (
                <details className="rounded-xl border border-slate-200 bg-white p-4">
                  <summary className="font-semibold">Notifications ({data.notifications.length})</summary>
                  {data.notifications.slice(0, 10).map((n, i) => (
                    <p key={i} className="mt-2 break-words text-sm"><b>{n.title}</b>: {n.message}</p>
                  ))}
                </details>
              )}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-sm font-medium text-violet-600">{new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Nairobi' })}</p>
                  <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#1D1440]">
                    Welcome, {data.user.name.split(' ')[0]}
                  </h2>
                  <p className="mt-2 text-slate-500">
                    {role === 'student'
                      ? 'Your learning, bookings and fee position in one place.'
                      : 'Here is today’s operational picture for your branch.'}
                  </p>
                </div>
                <Badge value={`${role} workspace`} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {role === 'student' ? (
                  <>
                    <Metric
                      label="Passport progress"
                      value={`${progress}%`}
                      note={`${completed} of ${data.stages.length} lessons completed`}
                      tone="green"
                    />
                    <Metric
                      label="Attendance"
                      value={`${attended}/${data.bookings.length}`}
                      note="Attendance is separate from competence"
                    />
                    <Metric
                      label="Fee balance"
                      value={currency(profile?.feeBalance ?? 0)}
                      note="After verified payments"
                      tone="amber"
                    />
                    <Metric
                      label="Next lessons"
                      value={String(
                        data.bookings.filter((item) => new Date(item.startsAt) > new Date()).length,
                      )}
                      note="Confirmed and requested bookings"
                    />
                  </>
                ) : (
                  <>
                    <Metric
                      label="Active students"
                      value={String(data.users.filter((item) => item.role === 'student').length)}
                      note="Nairobi Central branch"
                    />
                    <Metric
                      label="Tomorrow’s lessons"
                      value={String(data.bookings.length)}
                      note={`${data.bookings.filter((item) => item.allocationStatus === 'unallocated').length} need allocation`}
                      tone="amber"
                    />
                    <Metric
                      label="Available vehicles"
                      value={`${data.vehicles.filter((item) => item.status === 'available').length}/${data.vehicles.length}`}
                      note="Maintenance vehicles excluded"
                      tone="green"
                    />
                    <Metric
                      label="Fees recorded"
                      value={currency(data.payments.reduce((sum, item) => sum + item.amount, 0))}
                      note="Current seeded period"
                    />
                  </>
                )}
              </div>
              <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-[#1D1440]">Upcoming schedule</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Consolidated lessons and allocation state
                      </p>
                    </div>
                    <button
                      className="text-sm font-semibold text-violet-600"
                      onClick={() => setSection('schedule')}
                      type="button"
                    >
                      View schedule
                    </button>
                  </div>
                  <div className="mt-5 divide-y divide-slate-100">
                    {data.bookings.map((booking) => (
                      <div
                        className="grid gap-3 py-4 sm:grid-cols-[90px_1fr_auto] sm:items-center"
                        key={booking.id}
                      >
                        <div>
                          <p className="font-semibold text-[#1D1440]">
                            {new Intl.DateTimeFormat('en-KE', {
                              hour: 'numeric',
                              minute: '2-digit',
                            }).format(new Date(booking.startsAt))}
                          </p>
                          <p className="text-xs text-slate-400">
                            {shortDate(booking.startsAt).split(',')[0]}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold capitalize text-slate-800">
                            {booking.lessonType} lesson
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {relationName(booking.student)} · {booking.location}
                          </p>
                        </div>
                        <Badge value={booking.allocationStatus} />
                      </div>
                    ))}
                  </div>
                </section>
                <section className="rounded-2xl bg-[#1D1440] p-6 text-white shadow-xl shadow-slate-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-violet-300">Passport progress</p>
                      <p className="mt-2 text-4xl font-semibold">{progress}%</p>
                    </div>
                    <div className="grid size-20 place-items-center rounded-full border-[7px] border-violet-500 border-r-white/15 text-sm font-bold">
                      {completed}/20
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-6 text-slate-300">
                    Competence comes only from an authenticated assessment. Attending a lesson does
                    not complete a passport stage.
                  </p>
                  <button
                    className="mt-6 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1D1440]"
                    onClick={() => setSection('passport')}
                    type="button"
                  >
                    Open digital passport
                  </button>
                </section>
              </div>
            </div>
          )}

          {section === 'passport' && role === 'student' && <StudentPassport data={data} profile={profile} latest={latestByStage} />}
          {section === 'passport' && role !== 'student' && (
            <div className="space-y-6">
              <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
                <div>
                  <span className="text-sm font-semibold text-violet-600">
                    Digital Student Passport
                  </span>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">
                    {data.stages.length}-lesson driving journey
                  </h2>
                  <p className="mt-2 max-w-2xl text-slate-500">
                    Lesson names follow the school’s paper card. Results show assessed
                    competence, not attendance.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-slate-700">
                      {completed} stages completed
                    </span>
                    <span className="font-bold text-violet-600">{progress}%</span>
                  </div>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
              {(role === 'instructor' || role === 'receptionist') && <AssessmentForm data={data} />}
              <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
                <div className="grid gap-3 md:grid-cols-2">
                  {data.stages.map((stage) => {
                    const assessment = latestByStage.get(stage.id)
                    return (
                      <article
                        className={`rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${assessment?.completionStatus === 'completed' ? 'border-green-200' : 'border-slate-200'}`}
                        key={stage.id}
                      >
                        <div className="flex items-start gap-4">
                          <span
                            className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold ${assessment?.completionStatus === 'completed' ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {stage.order}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <p className="font-semibold text-[#1D1440]">{stage.description}</p>
                              {assessment ? (
                                <Badge value={assessment.result} />
                              ) : (
                                <Badge value="pending" />
                              )}
                            </div>
                            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                              {stage.category.replaceAll('-', ' ')} · {stage.responsibleRole}
                            </p>
                            {assessment && (
                              <div className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                                <p>
                                  {shortDate(assessment.assessedAt)} ·{' '}
                                  {relationName(assessment.assessor)} ({assessment.assessorRole})
                                </p>
                                {assessment.notes && (
                                  <p className="mt-1 line-clamp-2">{assessment.notes}</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
                <aside className="space-y-4">
<div className="rounded-2xl border border-violet-100 bg-violet-50 p-5">
                    <p className="font-semibold text-violet-900">Assessment history is permanent</p>
                    <p className="mt-2 text-sm leading-6 text-violet-800/70">
                      Corrections create a new attributed assessment; previous records remain
                      available for audit.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          )}

          {section === 'schedule' && <QuickForm data={quick} kind="booking" />}
          {section === 'schedule' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="text-sm font-semibold text-violet-600">Smart scheduling</span>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">
                    Next-day consolidation
                  </h2>
                  <p className="mt-2 text-slate-500">
                    Qualification, working hours, location, transmission, vehicle and capacity
                    checks.
                  </p>
                </div>
                <button
                  className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white"
                  type="button"
                >
                  New booking
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Metric
                  label="Allocated"
                  value={String(
                    data.bookings.filter((item) =>
                      ['approved', 'proposed'].includes(item.allocationStatus),
                    ).length,
                  )}
                  note="Ready or awaiting approval"
                  tone="green"
                />
                <Metric
                  label="Unallocated"
                  value={String(
                    data.bookings.filter((item) => item.allocationStatus === 'unallocated').length,
                  )}
                  note="Reason required for every record"
                  tone="amber"
                />
                <Metric
                  label="Emergency changes"
                  value={String(data.bookings.filter((item) => item.emergencyChange).length)}
                  note="Same-day exceptions"
                  tone="red"
                />
              </div>
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                  <h3 className="font-semibold text-[#1D1440]">Booking register</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {filteredBookings.map((booking) => (
                    <div className="p-5" key={booking.id}>
                      <div className="grid gap-4 lg:grid-cols-[150px_1fr_1fr_auto] lg:items-center">
                        <div>
                          <p className="font-semibold text-[#1D1440]">
                            {dateTime(booking.startsAt)}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {booking.emergencyChange ? 'Emergency change' : 'Standard booking'}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold capitalize">
                            {booking.lessonType} · {relationName(booking.student)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {booking.location} · {relationName(booking.instructor)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            {booking.decisionReason ||
                              booking.unallocatedReason ||
                              'Awaiting allocation explanation'}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {relationName(
                              booking.vehicle,
                              booking.lessonType === 'computer'
                                ? 'Classroom allocation'
                                : 'Vehicle pending',
                            )}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Badge value={booking.status} />
                          <Badge value={booking.allocationStatus} />
                        </div>
                      </div>
                      {role === 'management' && <BookingDecision booking={booking} />}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {section === 'students' && <QuickForm data={quick} kind="student" />}
          {section === 'students' && (
            <div className="space-y-6">
              <div>
                <span className="text-sm font-semibold text-violet-600">Student administration</span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">
                  Registration & onboarding
                </h2>
                <p className="mt-2 text-slate-500">
                  Programme selection supports computer only, driving only, or both.
                </p>
              </div>
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="grid grid-cols-[1.2fr_.8fr_.8fr_.8fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <span>Student</span>
                  <span>Programme</span>
                  <span>PDL</span>
                  <span>Activation</span>
                </div>
                {data.profiles.map((item) => {
                  const student = data.users.find((user) => user.id === relationID(item.user))
                  return (
                    <div
                      className="grid grid-cols-[1.2fr_.8fr_.8fr_.8fr] gap-4 border-b border-slate-100 px-5 py-4 text-sm last:border-0"
                      key={item.id}
                    >
                      <div>
                        <p className="font-semibold text-[#1D1440]">
                          {student?.name ?? relationName(item.user)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">{item.admissionNumber}</p>
                      </div>
                      <p className="capitalize text-slate-600">
                        {item.programme.replace('both', 'Computer & driving')}
                      </p>
                      <Badge value={item.pdlStatus} />
                      <Badge value={item.activationStatus} />
                    </div>
                  )
                })}
              </section>
            </div>
          )}

          {section === 'payments' && <QuickForm data={quick} kind="payment" />}
          {section === 'payments' && (
            <div className="space-y-6">
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-sm font-semibold text-violet-600">Finance</span>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">
                    Payments & receipts
                  </h2>
                  <p className="mt-2 text-slate-500">
                    Verified payment history and current student balance.
                  </p>
                </div>
                <button
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
                  onClick={exportCSV}
                  type="button"
                >
                  Export CSV
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Metric
                  label="Total recorded"
                  value={currency(data.payments.reduce((sum, item) => sum + item.amount, 0))}
                  note={`${data.payments.length} verified receipts`}
                  tone="green"
                />
                <Metric
                  label="Outstanding balance"
                  value={currency(profile?.feeBalance ?? 0)}
                  note="Student account balance"
                  tone="amber"
                />
                <Metric
                  label="Reversals"
                  value={String(data.payments.filter((item) => item.status === 'reversed').length)}
                  note="Preserved in payment history"
                />
              </div>
              <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Receipt</th>
                      <th className="px-5 py-4">Student</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Method</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.payments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="px-5 py-4 font-semibold text-violet-600">
                          {payment.receiptNumber}
                        </td>
                        <td className="px-5 py-4">{relationName(payment.student)}</td>
                        <td className="px-5 py-4 text-slate-500">{shortDate(payment.paidAt)}</td>
                        <td className="px-5 py-4 capitalize">{payment.method}</td>
                        <td className="px-5 py-4 font-semibold">{currency(payment.amount)}</td>
                        <td className="px-5 py-4">
                          <Badge value={payment.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>
          )}

          {section === 'fleet' && <QuickForm data={quick} kind="vehicle" />}
          {section === 'fleet' && <QuickForm data={quick} kind="expense" />}
          {section === 'fleet' && (
            <div className="space-y-6">
              <div>
                <span className="text-sm font-semibold text-violet-600">Fleet readiness</span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">
                  Vehicles & compliance
                </h2>
                <p className="mt-2 text-slate-500">
                  Maintenance vehicles are blocked at the scheduling boundary.
                </p>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {data.vehicles.map((vehicle) => (
                  <article
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    key={vehicle.id}
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-[#1D1440]">
                        <Icon name="fleet" />
                      </span>
                      <Badge value={vehicle.status} />
                    </div>
                    <p className="mt-5 text-xl font-semibold text-[#1D1440]">
                      {vehicle.registration}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {vehicle.makeModel} ·{' '}
                      <span className="capitalize">{vehicle.transmission}</span>
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">Mileage</p>
                        <p className="mt-1 font-semibold">{vehicle.mileage.toLocaleString()} km</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Next service</p>
                        <p className="mt-1 font-semibold">
                          {vehicle.nextServiceMileage?.toLocaleString() ?? '—'} km
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Insurance</p>
                        <p className="mt-1 font-semibold">{shortDate(vehicle.insuranceExpiry)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Inspection</p>
                        <p className="mt-1 font-semibold">{shortDate(vehicle.inspectionExpiry)}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {section === 'documents' && <QuickForm data={quick} kind="document" />}
          {section === 'documents' && (
            <div className="space-y-6">
              <div>
                <span className="text-sm font-semibold text-violet-600">Protected documents</span>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">
                  Compliance review
                </h2>
                <p className="mt-2 text-slate-500">
                  Private uploads, authorised access, review decisions and expiry tracking.
                </p>
              </div>
              {data.documents.length ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.documents.map((document) => (
                    <article
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                      key={document.id}
                    >
                      <div className="flex justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#1D1440]">{document.title}</p>
                          <p className="mt-1 text-sm capitalize text-slate-500">
                            {document.documentType.replaceAll('-', ' ')}
                          </p>
                        </div>
                        <Badge value={document.reviewStatus} />
                      </div>
                      {document.expiryDate && (
                        <p className="mt-4 text-sm text-slate-500">
                          Expires {shortDate(document.expiryDate)}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No authorised documents to show"
                  message="Upload a PDL or staff credential. Only the owner and authorised branch reviewers can access the file."
                />
              )}
            </div>
          )}

          {section === 'reports' && (
            <div className="space-y-6">
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-sm font-semibold text-violet-600">Management reporting</span>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1D1440]">
                    Branch performance
                  </h2>
                  <p className="mt-2 text-slate-500">
                    Progress, utilisation, attendance, fees and operational expenses.
                  </p>
                </div>
                <button
                  className="rounded-xl bg-[#1D1440] px-4 py-2.5 text-sm font-semibold text-white"
                  onClick={exportCSV}
                  type="button"
                >
                  Export report
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Metric
                  label="Student progress"
                  value={`${progress}%`}
                  note="Average passport completion"
                  tone="green"
                />
                <Metric
                  label="Instructor utilisation"
                  value="72%"
                  note="Allocated teaching hours"
                />
                <Metric label="Vehicle utilisation" value="67%" note="Available fleet scheduled" />
                <Metric
                  label="Operational expense"
                  value={currency(data.expenses.reduce((sum, item) => sum + item.amount, 0))}
                  note="Selected reporting period"
                  tone="amber"
                />
              </div>
              <div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-[#1D1440]">Weekly branch activity</h3>
                  <div className="mt-8 flex h-64 items-end justify-between gap-3">
                    {[42, 66, 58, 84, 72, 48, 35].map((height, index) => (
                      <div className="flex h-full flex-1 flex-col justify-end gap-2" key={index}>
                        <div
                          className="rounded-t-lg bg-violet-600/90 transition hover:bg-violet-700"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-center text-xs font-medium text-slate-400">
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-[#1D1440]">Expense breakdown</h3>
                  <div className="mt-5 space-y-4">
                    {data.expenses.map((expense) => (
                      <div key={expense.id}>
                        <div className="flex justify-between text-sm">
                          <span className="font-medium capitalize text-slate-600">
                            {expense.category}
                          </span>
                          <span className="font-semibold text-[#1D1440]">
                            {currency(expense.amount)}
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-amber-500"
                            style={{ width: `${Math.min(100, expense.amount / 80)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
