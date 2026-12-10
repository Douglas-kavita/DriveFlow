'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { loginAction, type ActionState } from '../actions'

const initialState: ActionState = { ok: false, message: '' }

export function LoginPanel() {
  const [state, action, pending] = useActionState(loginAction, initialState)
  const router = useRouter()

  useEffect(() => {
    if (state.ok) router.refresh()
  }, [router, state.ok])

  return (
    <main className="grid min-h-screen bg-slate-100 lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-[#10243A] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 size-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-950/40">
            <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24">
              <path
                d="M4 16V9l3-4h10l3 4v7M6 16v2m12-2v2M4 12h16M7 9h10"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
              <circle cx="7" cy="14.5" fill="currentColor" r="1" />
              <circle cx="17" cy="14.5" fill="currentColor" r="1" />
            </svg>
          </span>
          <div>
            <strong className="block text-xl">DriveFlow</strong>
            <span className="text-sm text-slate-300">Patterns Driving School</span>
          </div>
        </div>
        <div className="relative max-w-xl">
          <span className="mb-5 inline-flex rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-sm font-semibold text-blue-100">
            One school. One operational view.
          </span>
          <h1 className="text-5xl font-semibold leading-tight tracking-tight">
            Training operations that move with your students.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
            Manage learning, scheduling, compliance, payments and fleet readiness from a secure
            role-based workspace.
          </p>
        </div>
        <div className="relative grid grid-cols-3 gap-4">
          {['20-stage passport', 'Branch isolation', 'Live assessments'].map((item) => (
            <div
              className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm font-medium text-slate-200"
              key={item}
            >
              {item}
            </div>
          ))}
        </div>
      </section>
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-[#10243A] text-white">
              DF
            </span>
            <strong className="text-xl text-[#10243A]">DriveFlow</strong>
          </div>
          <span className="text-sm font-semibold uppercase tracking-[.18em] text-blue-600">
            Secure workspace
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#10243A]">
            Welcome back
          </h2>
          <p className="mt-2 text-slate-500">Sign in with your Patterns account.</p>
          <form action={action} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Email address</span>
              <input
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                defaultValue="student@patterns.test"
                name="email"
                type="email"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Password</span>
              <input
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                defaultValue="Patterns2026!"
                name="password"
                type="password"
              />
            </label>
            {state.message && (
              <p
                className={`rounded-xl px-4 py-3 text-sm font-medium ${state.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}
                role="status"
              >
                {state.message}
              </p>
            )}
            <button
              className="h-12 w-full rounded-xl bg-blue-600 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? 'Signing in…' : 'Sign in to DriveFlow'}
            </button>
          </form>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            <strong className="text-slate-800">Seeded role accounts</strong>
            <p className="mt-2 leading-6">
              Use manager, reception, instructor, teacher or student{' '}
              <span className="font-medium">@patterns.test</span>. All use the displayed password.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
