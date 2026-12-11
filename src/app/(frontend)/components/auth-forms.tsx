'use client'

import Link from 'next/link'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { contactAction, loginAction, registerAction, type ActionState } from '../actions'

const initial: ActionState = { ok: false, message: '' }
const input = 'mt-1 h-12 w-full rounded-md border border-slate-300 bg-white px-3'

function Field({ label, name, type = 'text', ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="block font-semibold">{label}<input className={input} name={name} type={type} required {...rest} /></label>
}

export function AuthForm({ mode, branches = [] }: { mode: 'login' | 'register'; branches?: [string, string][] }) {
  const register = mode === 'register'
  const [state, action, pending] = useActionState(register ? registerAction : loginAction, initial)
  const router = useRouter()
  useEffect(() => {
    if (state.ok) { router.push('/'); router.refresh() }
  }, [router, state.ok])

  return (
    <div className="mx-auto max-w-md px-5 py-12">
      <h1 className="text-3xl font-extrabold">{register ? 'Register as a student' : 'Access DriveFlow'}</h1>
      <p className="mt-2 text-slate-600">{register ? 'Create your student account.' : 'Your school workspace. School teams, driving instructors and registered students sign in here. Need an account or a password reset? Contact your school administrator.'}</p>
      <form action={action} className="mt-6 space-y-4">
        {register && <>
          <Field label="Full name" name="name" autoComplete="name" />
          <Field label="Phone number" name="phone" type="tel" autoComplete="tel" />
        </>}
        <Field label="Email address" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" minLength={register ? 8 : undefined} autoComplete={register ? 'new-password' : 'current-password'} />
        {register && <>
          <label className="block font-semibold">Branch
            <select className={input} name="branch" required>{branches.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>
          </label>
          <label className="block font-semibold">Course
            <select className={input} name="programme"><option value="driving">Driving</option><option value="computer">Computer</option><option value="both">Driving and computer</option></select>
          </label>
        </>}
        {state.message && <p role="status" className={state.ok ? 'text-green-700' : 'text-red-700'}>{state.message}</p>}
        {register && !branches.length && <p className="text-red-700">Online registration is not open yet. Contact the school office.</p>}
        <button className="h-12 w-full rounded-md bg-[#dcf77a] font-bold disabled:opacity-60" disabled={pending || (register && !branches.length)}>
          {pending ? 'Please wait…' : register ? 'Register' : 'Sign in'}
        </button>
      </form>
      <p className="mt-5">{register ? 'Already registered? ' : 'New student? '}<Link className="font-bold underline" href={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Register'}</Link></p>
    </div>
  )
}

export function ContactForm() {
  const [state, action, pending] = useActionState(contactAction, initial)
  return (
    <form action={action} className="mx-auto max-w-xl space-y-4 px-5 py-10">
      <h2 className="text-2xl font-extrabold">Send an enquiry</h2>
      <p className="text-sm text-slate-600">Don’t include student or licence details.</p>
      <Field label="Full name" name="name" />
      <Field label="School name" name="school" />
      <Field label="Work email" name="email" type="email" />
      <label className="block font-semibold">Enquiry type<select className={input} name="topic"><option>Product enquiry</option><option>School partnership</option><option>Other</option></select></label>
      <label className="block font-semibold">Message<textarea className={`${input} h-32 py-2`} name="message" required maxLength={1000} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state.message && <p role="status" className={state.ok ? 'text-green-700' : 'text-red-700'}>{state.message}</p>}
      <button className="h-12 w-full rounded-md bg-[#dcf77a] font-bold disabled:opacity-60" disabled={pending || state.ok}>{pending ? 'Sending…' : 'Send enquiry ↗'}</button>
    </form>
  )
}
