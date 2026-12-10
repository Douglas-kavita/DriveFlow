'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  createBookingAction,
  createStudentAction,
  createVehicleAction,
  recordExpenseAction,
  recordPaymentAction,
  reviewDocumentAction,
  type ActionState,
} from '../actions'

type Opt = [string, string]
type Field = {
  name: string
  label: string
  type?: 'text' | 'number' | 'datetime-local' | 'date' | 'password' | 'email' | 'select'
  options?: Opt[]
  optional?: boolean
}
export type QuickData = {
  role: string
  students: Opt[]
  staff: Opt[]
  vehicles: Opt[]
  documents: Opt[]
}

const idle: ActionState = { ok: false, message: '' }
const input =
  'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

export function QuickForm({ kind, data }: { kind: string; data: QuickData }) {
  const cfg: Record<string, { title: string; cta: string; act: typeof createBookingAction; fields: Field[]; roles: string[] }> = {
    booking: {
      title: data.role === 'student' ? 'Request a lesson' : 'New booking',
      cta: data.role === 'student' ? 'Request lesson' : 'Create booking',
      act: createBookingAction,
      roles: ['management', 'receptionist', 'student'],
      fields: [
        ...(data.role === 'student' ? [] : [{ name: 'student', label: 'Student', type: 'select' as const, options: data.students }]),
        { name: 'lessonType', label: 'Lesson type', type: 'select', options: [['practical', 'Practical'], ['theory', 'Theory'], ['computer', 'Computer']] },
        { name: 'startsAt', label: 'Starts', type: 'datetime-local' },
        { name: 'endsAt', label: 'Ends', type: 'datetime-local' },
        { name: 'location', label: 'Location' },
        ...(data.role === 'student'
          ? []
          : [
              { name: 'instructor', label: 'Instructor', type: 'select' as const, options: data.staff, optional: true },
              { name: 'vehicle', label: 'Vehicle', type: 'select' as const, options: data.vehicles, optional: true },
            ]),
      ],
    },
    payment: {
      title: 'Record a payment', cta: 'Record payment', act: recordPaymentAction, roles: ['management', 'receptionist'],
      fields: [
        { name: 'student', label: 'Student', type: 'select', options: data.students },
        { name: 'amount', label: 'Amount (KSh)', type: 'number' },
        { name: 'method', label: 'Method', type: 'select', options: [['mpesa', 'M-Pesa'], ['cash', 'Cash'], ['bank', 'Bank'], ['card', 'Card']] },
        { name: 'reference', label: 'Reference (e.g. M-Pesa code)', optional: true },
      ],
    },
    student: {
      title: 'Add a student', cta: 'Add student', act: createStudentAction, roles: ['management', 'receptionist'],
      fields: [
        { name: 'name', label: 'Full name' },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'password', label: 'Temporary password (8+ chars)', type: 'password' },
        { name: 'phone', label: 'Phone', optional: true },
        { name: 'programme', label: 'Programme', type: 'select', options: [['both', 'Computer and driving'], ['driving', 'Driving only'], ['computer', 'Computer only']] },
        { name: 'licenceClass', label: 'Licence class', type: 'select', options: [['b1', 'B1 manual'], ['b2', 'B2 automatic']], optional: true },
        { name: 'feeBalance', label: 'Fee balance (KSh)', type: 'number', optional: true },
      ],
    },
    vehicle: {
      title: 'Add a vehicle', cta: 'Add vehicle', act: createVehicleAction, roles: ['management'],
      fields: [
        { name: 'registration', label: 'Registration' },
        { name: 'makeModel', label: 'Make and model' },
        { name: 'transmission', label: 'Transmission', type: 'select', options: [['manual', 'Manual'], ['automatic', 'Automatic']] },
        { name: 'mileage', label: 'Mileage (km)', type: 'number' },
        { name: 'insuranceExpiry', label: 'Insurance expiry', type: 'date' },
        { name: 'inspectionExpiry', label: 'Inspection expiry', type: 'date' },
      ],
    },
    expense: {
      title: 'Record an expense', cta: 'Record expense', act: recordExpenseAction, roles: ['management', 'receptionist'],
      fields: [
        { name: 'description', label: 'Description' },
        { name: 'category', label: 'Category', type: 'select', options: [['fuel', 'Fuel'], ['maintenance', 'Maintenance'], ['insurance', 'Insurance'], ['inspection', 'Inspection'], ['other', 'Other']] },
        { name: 'amount', label: 'Amount (KSh)', type: 'number' },
        { name: 'vehicle', label: 'Vehicle', type: 'select', options: data.vehicles, optional: true },
      ],
    },
    document: {
      title: 'Review a document', cta: 'Save review', act: reviewDocumentAction, roles: ['management', 'receptionist'],
      fields: [
        { name: 'document', label: 'Document', type: 'select', options: data.documents },
        { name: 'decision', label: 'Decision', type: 'select', options: [['approved', 'Approve'], ['rejected', 'Reject']] },
        { name: 'reason', label: 'Reason (required when rejecting)', optional: true },
      ],
    },
  }
  const c = cfg[kind]
  const [state, action, pending] = useActionState(c.act, idle)
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const ref = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state.ok) {
      ref.current?.reset()
      router.refresh()
    }
  }, [router, state])
  if (!c.roles.includes(data.role)) return null

  return (
    <div className="mb-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
      <button className="flex w-full items-center justify-between text-left font-semibold text-[#10243A]" onClick={() => setOpen(!open)} type="button">
        {c.title}
        <span className="text-sm font-medium text-blue-600">{open ? 'Hide' : 'Open form'}</span>
      </button>
      <form action={action} className={`${open ? 'mt-4 grid' : 'hidden'} gap-4 sm:grid-cols-2`} ref={ref}>
        {c.fields.map((f) => (
          <label className="block text-sm font-medium text-slate-700" key={f.name}>
            {f.label}
            {f.type === 'select' ? (
              <select className={`${input} mt-1`} defaultValue="" name={f.name} required={!f.optional}>
                <option value="">{f.optional ? 'None' : 'Select…'}</option>
                {f.options?.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            ) : (
              <input className={`${input} mt-1`} min={f.type === 'number' ? 0 : undefined} name={f.name} required={!f.optional} type={f.type ?? 'text'} />
            )}
          </label>
        ))}
        <div className="flex items-center gap-4 sm:col-span-2">
          <button className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white disabled:opacity-50" disabled={pending} type="submit">
            {pending ? 'Saving…' : c.cta}
          </button>
          {state.message && (
            <p className={`text-sm font-medium ${state.ok ? 'text-green-700' : 'text-red-700'}`} role="status">{state.message}</p>
          )}
        </div>
      </form>
    </div>
  )
}
