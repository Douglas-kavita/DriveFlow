'use server'

import config from '@payload-config'
import { getPayload } from 'payload'
import { driveFlowAuth } from '@/lib/app-auth'

export type ActionState = { ok: boolean; message: string }

const text = (formData: FormData, name: string, max = 500) => {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = text(formData, 'email', 160).toLowerCase()
  const password = text(formData, 'password', 200)
  if (!email || !password) return { ok: false, message: 'Enter both email and password.' }
  try {
    await driveFlowAuth.login(email, password)
    return { ok: true, message: 'Signed in.' }
  } catch {
    return { ok: false, message: 'The email or password is incorrect.' }
  }
}

export async function registerAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const name = text(formData, 'name', 120)
  const email = text(formData, 'email', 160).toLowerCase()
  const password = text(formData, 'password', 100)
  const phone = text(formData, 'phone', 30)
  const programme = text(formData, 'programme')
  const branchID = text(formData, 'branch', 40)
  if (!name || !phone || !branchID || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || !['computer', 'driving', 'both'].includes(programme))
    return { ok: false, message: 'Fill in every field. The password needs at least 8 characters.' }
  const payload = await getPayload({ config })
  let userID: number | string | undefined
  try {
    const branch = await payload.findByID({ collection: 'branches', id: branchID, depth: 0, overrideAccess: true })
    if (branch.status !== 'active') return { ok: false, message: 'Choose an active branch.' }
    const school = typeof branch.school === 'object' ? branch.school.id : branch.school
    const scope = { school, branch: branch.id }
    const user = await payload.create({ collection: 'users', data: { name, email, password, phone, role: 'student', status: 'active', ...scope }, overrideAccess: true })
    userID = user.id
    await payload.create({
      collection: 'student-profiles',
      data: { user: user.id, ...scope, admissionNumber: `PDS-${Date.now().toString(36).toUpperCase()}`, programme: programme as 'computer' | 'driving' | 'both', activationStatus: 'pending', feeBalance: 0 },
      overrideAccess: true,
    })
  } catch {
    if (userID) await payload.delete({ collection: 'users', id: userID, overrideAccess: true })
    return { ok: false, message: 'Registration failed. If you already have an account, sign in instead.' }
  }
  await driveFlowAuth.login(email, password)
  return { ok: true, message: 'Account created.' }
}

export async function contactAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const name = text(formData, 'name', 120)
  const email = text(formData, 'email', 160)
  const message = text(formData, 'message', 1000)
  if (text(formData, 'website')) return { ok: true, message: 'Enquiry sent.' }
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) return { ok: false, message: 'Add your name, a valid email and a message.' }
  const payload = await getPayload({ config })
  const managers = await payload.find({ collection: 'users', where: { role: { equals: 'management' } }, limit: 10, depth: 0, overrideAccess: true })
  if (!managers.docs.length) return { ok: false, message: 'Enquiries can’t be received yet. Please contact the school office.' }
  await Promise.all(managers.docs.map((m) => payload.create({
    collection: 'notifications',
    data: { recipient: m.id, type: 'system', title: `${text(formData, 'topic', 40)}: ${text(formData, 'school', 120)}`, message: `${name} (${email}): ${message}` },
    overrideAccess: true,
  })))
  return { ok: true, message: 'Enquiry sent.' }
}

export async function logoutAction() {
  await driveFlowAuth.logout()
}

export async function createAssessmentAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await driveFlowAuth.currentUser()
  if (!user || !['instructor', 'teacher'].includes(user.role)) {
    return { ok: false, message: 'Only authenticated instructors and teachers can assess stages.' }
  }

  const studentID = text(formData, 'student')
  const stageID = text(formData, 'stage')
  const result = text(formData, 'result')
  const notes = text(formData, 'notes', 1000)
  if (
    !studentID ||
    !stageID ||
    !['competent', 'needs-practice', 'not-yet-competent'].includes(result)
  ) {
    return { ok: false, message: 'Choose a student, stage and valid result.' }
  }

  try {
    const payload = await getPayload({ config })
    const [student, stage] = await Promise.all([
      payload.findByID({ collection: 'users', id: studentID, user, overrideAccess: false }),
      payload.findByID({ collection: 'passport-stages', id: stageID, user, overrideAccess: false }),
    ])
    if (student.role !== 'student')
      return { ok: false, message: 'The selected account is not a student.' }
    if (stage.responsibleRole !== 'both' && stage.responsibleRole !== user.role) {
      return { ok: false, message: `This stage must be assessed by a ${stage.responsibleRole}.` }
    }

    await payload.create({
      collection: 'assessments',
      data: {
        student: student.id,
        stage: stage.id,
        school: typeof user.school === 'object' ? user.school.id : user.school,
        branch: typeof user.branch === 'object' ? user.branch.id : user.branch,
        assessor: user.id,
        assessorRole: user.role as 'instructor' | 'teacher',
        assessedAt: new Date().toISOString(),
        result: result as 'competent' | 'needs-practice' | 'not-yet-competent',
        completionStatus: result === 'not-yet-competent' ? 'pending' : 'completed',
        notes,
      },
      user,
      overrideAccess: false,
    })
    await payload.create({
      collection: 'notifications',
      data: {
        recipient: student.id,
        title: 'Passport updated',
        message: `${stage.description} was assessed as ${result.replaceAll('-', ' ')} by ${user.name}.`,
        type: 'assessment',
      },
      user,
      overrideAccess: false,
    })
    return { ok: true, message: 'Assessment saved. The student passport is now up to date.' }
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Assessment could not be saved.',
    }
  }
}

export async function decideBookingAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await driveFlowAuth.currentUser()
  if (!user || user.role !== 'management')
    return { ok: false, message: 'Management approval is required.' }
  const id = text(formData, 'booking')
  const decision = text(formData, 'decision')
  const reason = text(formData, 'reason', 600)
  if (!id || !['approved', 'rejected', 'overridden'].includes(decision) || reason.length < 5) {
    return { ok: false, message: 'Select a decision and provide a clear reason.' }
  }
  try {
    const payload = await getPayload({ config })
    await payload.update({
      collection: 'bookings',
      id,
      data: {
        allocationStatus: decision as 'approved' | 'rejected' | 'overridden',
        decisionReason: reason,
        approvedBy: user.id,
      },
      user,
      overrideAccess: false,
    })
    return { ok: true, message: `Schedule ${decision}.` }
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Decision could not be saved.',
    }
  }
}

type Role = 'management' | 'receptionist' | 'instructor' | 'teacher' | 'student'
const fail = (message: string): ActionState => ({ ok: false, message })
const rel = (v: unknown) => (typeof v === 'object' && v ? (v as { id: number | string }).id : v)
const iso = (v: string) => {
  const d = new Date(v)
  return Number.isNaN(+d) ? '' : d.toISOString()
}
const amount = (formData: FormData, name: string) => {
  const n = Number(text(formData, name, 20))
  return Number.isFinite(n) && n >= 0 ? n : NaN
}
async function gate(roles: Role[]) {
  const user = await driveFlowAuth.currentUser()
  if (!user || !roles.includes(user.role as Role)) return null
  return user
}
const scope = (user: NonNullable<Awaited<ReturnType<typeof gate>>>) => ({
  school: rel(user.school) as number,
  branch: rel(user.branch) as number,
})
const errMsg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback)

export async function createBookingAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await gate(['management', 'receptionist', 'student'])
  if (!user) return fail('You are not allowed to create bookings.')
  const studentID = user.role === 'student' ? String(user.id) : text(formData, 'student')
  const lessonType = text(formData, 'lessonType')
  const startsAt = iso(text(formData, 'startsAt'))
  const endsAt = iso(text(formData, 'endsAt'))
  const location = text(formData, 'location', 200)
  if (!studentID || !['computer', 'theory', 'practical'].includes(lessonType) || !startsAt || !endsAt || !location)
    return fail('Choose a student, lesson type, start and end time, and a location.')
  const isStaff = user.role !== 'student'
  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'bookings',
      data: {
        student: studentID as unknown as number,
        ...scope(user),
        lessonType: lessonType as 'computer' | 'theory' | 'practical',
        startsAt,
        endsAt,
        location,
        instructor: (isStaff && text(formData, 'instructor') ? text(formData, 'instructor') : undefined) as unknown as number,
        vehicle: (isStaff && text(formData, 'vehicle') ? text(formData, 'vehicle') : undefined) as unknown as number,
        status: isStaff ? 'confirmed' : 'requested',
        allocationStatus: isStaff ? 'proposed' : 'unallocated',
        unallocatedReason: isStaff ? undefined : 'Awaiting allocation by the school.',
      },
      user,
      overrideAccess: !isStaff,
    })
    return { ok: true, message: isStaff ? 'Booking created.' : 'Lesson requested. The school will confirm it.' }
  } catch (e) {
    return fail(errMsg(e, 'Booking could not be saved.'))
  }
}

export async function recordPaymentAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await gate(['management', 'receptionist'])
  if (!user) return fail('Only management or reception can record payments.')
  const studentID = text(formData, 'student')
  const method = text(formData, 'method')
  const value = amount(formData, 'amount')
  if (!studentID || !['cash', 'mpesa', 'bank', 'card'].includes(method) || !(value > 0))
    return fail('Choose a student, method and an amount above zero.')
  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'payments',
      data: {
        receiptNumber: `RCT-${Date.now().toString(36).toUpperCase()}`,
        student: studentID as unknown as number,
        ...scope(user),
        amount: value,
        method: method as 'cash' | 'mpesa' | 'bank' | 'card',
        reference: text(formData, 'reference', 80) || undefined,
        paidAt: new Date().toISOString(),
        recordedBy: user.id as number,
        status: 'completed',
      },
      user,
      overrideAccess: false,
    })
    const profiles = await payload.find({ collection: 'student-profiles', where: { user: { equals: studentID } }, limit: 1, user, overrideAccess: false })
    const profile = profiles.docs[0]
    if (profile) {
      await payload.update({
        collection: 'student-profiles',
        id: profile.id,
        data: { feeBalance: Math.max(0, (profile.feeBalance ?? 0) - value) },
        user,
        overrideAccess: false,
      })
    }
    return { ok: true, message: 'Payment recorded and the fee balance updated.' }
  } catch (e) {
    return fail(errMsg(e, 'Payment could not be saved.'))
  }
}

export async function createStudentAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await gate(['management', 'receptionist'])
  if (!user) return fail('Only management or reception can add students.')
  const name = text(formData, 'name', 120)
  const email = text(formData, 'email', 160).toLowerCase()
  const password = text(formData, 'password', 100)
  const programme = text(formData, 'programme')
  const fee = amount(formData, 'feeBalance')
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || !['computer', 'driving', 'both'].includes(programme))
    return fail('Enter a name, valid email, password of 8+ characters and a programme.')
  try {
    const payload = await getPayload({ config })
    const created = await payload.create({
      collection: 'users',
      data: { name, email, password, role: 'student', status: 'active', phone: text(formData, 'phone', 30) || undefined, ...scope(user) },
      user,
      overrideAccess: false,
    })
    const count = await payload.count({ collection: 'student-profiles', overrideAccess: true })
    await payload.create({
      collection: 'student-profiles',
      data: {
        user: created.id,
        ...scope(user),
        admissionNumber: `PDS-${String(count.totalDocs + 1).padStart(4, '0')}-${Date.now().toString(36).slice(-3).toUpperCase()}`,
        programme: programme as 'computer' | 'driving' | 'both',
        licenceClass: (text(formData, 'licenceClass') || undefined) as 'b1' | 'b2' | undefined,
        activationStatus: 'pending',
        feeBalance: Number.isFinite(fee) ? fee : 0,
      },
      user,
      overrideAccess: false,
    })
    return { ok: true, message: `Student added. They can sign in as ${email}.` }
  } catch (e) {
    return fail(errMsg(e, 'Student could not be added.'))
  }
}

export async function createVehicleAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await gate(['management'])
  if (!user) return fail('Only management can add vehicles.')
  const registration = text(formData, 'registration', 20).toUpperCase()
  const makeModel = text(formData, 'makeModel', 100)
  const transmission = text(formData, 'transmission')
  const mileage = amount(formData, 'mileage')
  const insuranceExpiry = iso(text(formData, 'insuranceExpiry'))
  const inspectionExpiry = iso(text(formData, 'inspectionExpiry'))
  if (!registration || !makeModel || !['manual', 'automatic'].includes(transmission) || Number.isNaN(mileage) || !insuranceExpiry || !inspectionExpiry)
    return fail('Fill in registration, model, transmission, mileage and both expiry dates.')
  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'vehicles',
      data: { registration, makeModel, transmission: transmission as 'manual' | 'automatic', mileage, insuranceExpiry, inspectionExpiry, status: 'available', ...scope(user) },
      user,
      overrideAccess: false,
    })
    return { ok: true, message: 'Vehicle added to the fleet.' }
  } catch (e) {
    return fail(errMsg(e, 'Vehicle could not be saved.'))
  }
}

export async function recordExpenseAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await gate(['management', 'receptionist'])
  if (!user) return fail('Only management or reception can record expenses.')
  const description = text(formData, 'description', 200)
  const category = text(formData, 'category')
  const value = amount(formData, 'amount')
  if (!description || !['fuel', 'maintenance', 'insurance', 'inspection', 'other'].includes(category) || !(value > 0))
    return fail('Enter a description, category and an amount above zero.')
  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'expenses',
      data: {
        description,
        category: category as 'fuel' | 'maintenance' | 'insurance' | 'inspection' | 'other',
        amount: value,
        expenseDate: new Date().toISOString(),
        vehicle: (text(formData, 'vehicle') || undefined) as unknown as number,
        recordedBy: user.id as number,
        ...scope(user),
      },
      user,
      overrideAccess: false,
    })
    return { ok: true, message: 'Expense recorded.' }
  } catch (e) {
    return fail(errMsg(e, 'Expense could not be saved.'))
  }
}

export async function reviewDocumentAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await gate(['management', 'receptionist'])
  if (!user) return fail('Only management or reception can review documents.')
  const id = text(formData, 'document')
  const decision = text(formData, 'decision')
  const reason = text(formData, 'reason', 500)
  if (!id || !['approved', 'rejected'].includes(decision)) return fail('Choose a document and a decision.')
  if (decision === 'rejected' && reason.length < 5) return fail('Give a reason when rejecting a document.')
  try {
    const payload = await getPayload({ config })
    await payload.update({
      collection: 'documents',
      id,
      data: {
        reviewStatus: decision as 'approved' | 'rejected',
        reviewedBy: user.id as number,
        reviewedAt: new Date().toISOString(),
        rejectionReason: decision === 'rejected' ? reason : undefined,
      },
      user,
      overrideAccess: false,
    })
    return { ok: true, message: `Document ${decision}.` }
  } catch (e) {
    return fail(errMsg(e, 'Review could not be saved.'))
  }
}
