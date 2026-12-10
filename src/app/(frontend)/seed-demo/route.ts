import config from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const PASSWORD = 'Patterns2026!'
const day = (offset: number, hour: number, minutes = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(hour, minutes, 0, 0)
  return d.toISOString()
}

const STAGES: [string, 'theory' | 'vehicle-controls' | 'road-skills' | 'manoeuvres' | 'assessment', 'instructor' | 'teacher' | 'both'][] = [
  ['Road signs and markings', 'theory', 'teacher'],
  ['Traffic rules and right of way', 'theory', 'teacher'],
  ['Defensive driving principles', 'theory', 'teacher'],
  ['Cockpit drill and seating', 'vehicle-controls', 'instructor'],
  ['Clutch and gear control', 'vehicle-controls', 'instructor'],
  ['Steering control', 'vehicle-controls', 'instructor'],
  ['Moving off and stopping', 'road-skills', 'instructor'],
  ['Changing gears on the move', 'road-skills', 'instructor'],
  ['Junctions and roundabouts', 'road-skills', 'instructor'],
  ['Overtaking and lane discipline', 'road-skills', 'instructor'],
  ['Night and low-visibility driving', 'road-skills', 'instructor'],
  ['Hill starts', 'manoeuvres', 'instructor'],
  ['Reverse parking', 'manoeuvres', 'instructor'],
  ['Parallel parking', 'manoeuvres', 'instructor'],
  ['Three-point turn', 'manoeuvres', 'instructor'],
  ['Emergency stop', 'manoeuvres', 'instructor'],
  ['Highway driving', 'road-skills', 'instructor'],
  ['Mock theory test', 'assessment', 'teacher'],
  ['Mock road test', 'assessment', 'instructor'],
  ['Final competency sign-off', 'assessment', 'both'],
]

export async function GET() {
  if (process.env.ALLOW_SEED !== 'true') return new NextResponse('Not found', { status: 404 })
  const payload = await getPayload({ config })
  const existing = await payload.count({ collection: 'schools', overrideAccess: true })
  if (existing.totalDocs > 0) {
    return NextResponse.json({ ok: true, message: 'Already seeded. Nothing changed.' })
  }

  const school = await payload.create({
    collection: 'schools',
    data: { name: 'Patterns Driving School', code: 'PATTERNS', status: 'active' },
    overrideAccess: true,
  })
  const branch = await payload.create({
    collection: 'branches',
    data: { name: 'Nairobi CBD', code: 'NBO-CBD', school: school.id, address: 'Nairobi CBD', classroomCapacity: 24, status: 'active' },
    overrideAccess: true,
  })

  const stages = []
  for (const [i, [description, category, responsibleRole]] of STAGES.entries()) {
    stages.push(
      await payload.create({
        collection: 'passport-stages',
        data: { order: i + 1, description, category, responsibleRole },
        overrideAccess: true,
      }),
    )
  }

  const base = { school: school.id, branch: branch.id, status: 'active' as const, password: PASSWORD }
  const mk = (name: string, email: string, role: 'management' | 'receptionist' | 'instructor' | 'teacher' | 'student', extra = {}) =>
    payload.create({
      collection: 'users',
      data: { ...base, name, email, role, ...extra },
      overrideAccess: true,
    })
  const manager = await mk('Grace Wanjiru', 'manager@patterns.test', 'management')
  const reception = await mk('Faith Achieng', 'reception@patterns.test', 'receptionist')
  const instructor = await mk('Peter Mwangi', 'instructor@patterns.test', 'instructor', { qualifications: ['practical', 'b1-manual', 'b2-automatic'] })
  const teacher = await mk('Mary Njeri', 'teacher@patterns.test', 'teacher', { qualifications: ['theory'] })
  const student = await mk('Brian Otieno', 'student@patterns.test', 'student')
  const student2 = await mk('Amina Hassan', 'student2@patterns.test', 'student')

  await payload.create({
    collection: 'student-profiles',
    data: { user: student.id, school: school.id, branch: branch.id, admissionNumber: 'PDS-0001', programme: 'both', licenceClass: 'b1', transmission: 'manual', pdlStatus: 'verified', activationStatus: 'active', feeBalance: 12500, onboardingComplete: true },
    overrideAccess: true,
  })
  await payload.create({
    collection: 'student-profiles',
    data: { user: student2.id, school: school.id, branch: branch.id, admissionNumber: 'PDS-0002', programme: 'driving', licenceClass: 'b2', transmission: 'automatic', pdlStatus: 'pending', activationStatus: 'pending', feeBalance: 18000, onboardingComplete: false },
    overrideAccess: true,
  })

  const car = await payload.create({
    collection: 'vehicles',
    data: { registration: 'KDA 123A', makeModel: 'Toyota Axio', school: school.id, branch: branch.id, transmission: 'manual', status: 'available', mileage: 48210, insuranceExpiry: day(120, 0), inspectionExpiry: day(90, 0), lastServiceDate: day(-30, 0), nextServiceMileage: 50000 },
    overrideAccess: true,
  })
  await payload.create({
    collection: 'vehicles',
    data: { registration: 'KDB 456B', makeModel: 'Toyota Vitz (automatic)', school: school.id, branch: branch.id, transmission: 'automatic', status: 'maintenance', mileage: 71500, insuranceExpiry: day(15, 0), inspectionExpiry: day(10, 0), nextServiceMileage: 72000 },
    overrideAccess: true,
  })

  // Passport progress: first 6 stages done for Brian, stage 7 needs practice
  for (const [i, stage] of stages.slice(0, 7).entries()) {
    const role = STAGES[i][2] === 'teacher' ? teacher : instructor
    await payload.create({
      collection: 'assessments',
      data: {
        student: student.id, stage: stage.id, school: school.id, branch: branch.id, assessor: role.id,
        assessorRole: role.role as 'instructor' | 'teacher',
        assessedAt: day(-20 + i, 10),
        result: i === 6 ? 'needs-practice' : 'competent',
        completionStatus: i === 6 ? 'pending' : 'completed',
        notes: i === 6 ? 'Smooth clutch release needed. Repeat next lesson.' : 'Good progress.',
      },
      overrideAccess: true,
    })
  }

  const bookingBase = { school: school.id, branch: branch.id }
  await payload.create({ collection: 'bookings', data: { ...bookingBase, student: student.id, lessonType: 'practical', startsAt: day(-3, 9), endsAt: day(-3, 11), location: 'Nairobi CBD training ground', transmission: 'manual', instructor: instructor.id, vehicle: car.id, status: 'attended', allocationStatus: 'approved', approvedBy: manager.id, attendanceConfirmedAt: day(-3, 11), attendanceConfirmedBy: instructor.id }, overrideAccess: true })
  await payload.create({ collection: 'bookings', data: { ...bookingBase, student: student.id, lessonType: 'practical', startsAt: day(2, 9), endsAt: day(2, 11), location: 'Nairobi CBD training ground', transmission: 'manual', instructor: instructor.id, vehicle: car.id, status: 'confirmed', allocationStatus: 'approved', approvedBy: manager.id }, overrideAccess: true })
  await payload.create({ collection: 'bookings', data: { ...bookingBase, student: student.id, lessonType: 'theory', startsAt: day(3, 14), endsAt: day(3, 16), location: 'Classroom A', status: 'requested', allocationStatus: 'proposed' }, overrideAccess: true })
  await payload.create({ collection: 'bookings', data: { ...bookingBase, student: student2.id, lessonType: 'practical', startsAt: day(4, 10), endsAt: day(4, 12), location: 'Nairobi CBD training ground', transmission: 'automatic', status: 'requested', allocationStatus: 'unallocated', unallocatedReason: 'No automatic vehicle available.' }, overrideAccess: true })

  await payload.create({ collection: 'payments', data: { receiptNumber: 'RCT-0001', student: student.id, ...bookingBase, amount: 15000, method: 'mpesa', reference: 'SJK4L9X2QP', paidAt: day(-25, 12), recordedBy: reception.id, status: 'completed' }, overrideAccess: true })
  await payload.create({ collection: 'payments', data: { receiptNumber: 'RCT-0002', student: student2.id, ...bookingBase, amount: 5000, method: 'cash', paidAt: day(-2, 15), recordedBy: reception.id, status: 'completed' }, overrideAccess: true })

  await payload.create({ collection: 'documents', data: { title: 'Provisional driving licence (PDL)', documentType: 'pdl', owner: student.id, subject: student.id, ...bookingBase, reviewStatus: 'approved', reviewedBy: reception.id, reviewedAt: day(-24, 9) }, overrideAccess: true })
  await payload.create({ collection: 'documents', data: { title: 'National ID', documentType: 'national-id', owner: student2.id, subject: student2.id, ...bookingBase, reviewStatus: 'pending' }, overrideAccess: true })
  await payload.create({ collection: 'documents', data: { title: 'Instructor licence', documentType: 'instructor-licence', owner: instructor.id, subject: instructor.id, ...bookingBase, reviewStatus: 'approved', reviewedBy: manager.id, expiryDate: day(200, 0) }, overrideAccess: true })

  await payload.create({ collection: 'expenses', data: { description: 'Fuel – KDA 123A', category: 'fuel', amount: 6500, expenseDate: day(-5, 8), ...bookingBase, vehicle: car.id, mileage: 48000, litres: 40, recordedBy: reception.id }, overrideAccess: true })

  await payload.create({ collection: 'notifications', data: { recipient: student.id, title: 'Lesson confirmed', message: 'Your practical lesson is confirmed. Arrive 10 minutes early.', type: 'booking' }, overrideAccess: true })

  return NextResponse.json({
    ok: true,
    message: 'Seeded.',
    password: PASSWORD,
    accounts: ['manager', 'reception', 'instructor', 'teacher', 'student', 'student2'].map((n) => `${n}@patterns.test`),
  })
}
