import type { CollectionConfig, Where } from 'payload'
import {
  appUser,
  assessmentAccess,
  branchScoped,
  documentAccess,
  isManagement,
  isStaff,
  managementOnly,
} from '@/access/driveflow'

export const Assessments: CollectionConfig = {
  slug: 'assessments',
  admin: {
    group: 'Training',
    useAsTitle: 'student',
    defaultColumns: ['student', 'stage', 'result', 'assessedAt', 'assessor'],
  },
  access: {
    create: ({ req }) => {
      const user = appUser(req.user)
      return Boolean(user && ['instructor', 'receptionist'].includes(user.role ?? ''))
    },
    delete: () => false,
    read: assessmentAccess,
    update: () => false,
  },
  fields: [
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true },
    {
      name: 'stage',
      type: 'relationship',
      relationTo: 'passport-stages',
      required: true,
      index: true,
    },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'branch', type: 'relationship', relationTo: 'branches', required: true, index: true },
    { name: 'assessor', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'assessorRole', type: 'select', required: true, options: ['instructor', 'teacher', 'receptionist'] },
    { name: 'assessedAt', type: 'date', required: true },
    {
      name: 'result',
      type: 'select',
      required: true,
      options: ['competent', 'needs-practice', 'not-yet-competent'],
    },
    { name: 'completionStatus', type: 'select', required: true, options: ['pending', 'completed'] },
    { name: 'notes', type: 'textarea' },
    { name: 'supersedes', type: 'relationship', relationTo: 'assessments' },
  ],
  versions: true,
}

export const Documents: CollectionConfig = {
  slug: 'documents',
  admin: {
    group: 'Compliance',
    useAsTitle: 'title',
    defaultColumns: ['title', 'documentType', 'reviewStatus', 'expiryDate'],
  },
  access: {
    create: ({ req }) => Boolean(appUser(req.user)),
    delete: managementOnly,
    read: documentAccess,
    update: ({ req }) => {
      const user = appUser(req.user)
      return Boolean(user && (isManagement(user) || user.role === 'receptionist'))
    },
  },
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'documentType',
      type: 'select',
      required: true,
      options: [
        'pdl',
        'national-id',
        'instructor-licence',
        'teacher-certificate',
        'insurance',
        'inspection',
        'other',
      ],
    },
    { name: 'owner', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'subject', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'branch', type: 'relationship', relationTo: 'branches', required: true, index: true },
    {
      name: 'reviewStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      access: {
        create: ({ req }) => ['management', 'receptionist'].includes(appUser(req.user)?.role ?? ''),
      },
      options: ['pending', 'approved', 'rejected', 'expired'],
    },
    { name: 'reviewedBy', type: 'relationship', relationTo: 'users' },
    { name: 'reviewedAt', type: 'date' },
    { name: 'rejectionReason', type: 'textarea' },
    { name: 'expiryDate', type: 'date' },
  ],
  versions: true,
}

export const Vehicles: CollectionConfig = {
  slug: 'vehicles',
  admin: {
    group: 'Fleet',
    useAsTitle: 'registration',
    defaultColumns: ['registration', 'transmission', 'status', 'mileage'],
  },
  access: {
    create: managementOnly,
    delete: managementOnly,
    read: branchScoped,
    update: branchScoped,
  },
  fields: [
    { name: 'registration', type: 'text', required: true, unique: true, index: true },
    { name: 'makeModel', type: 'text', required: true },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'branch', type: 'relationship', relationTo: 'branches', required: true, index: true },
    { name: 'transmission', type: 'select', required: true, options: ['manual', 'automatic'] },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'available',
      options: ['available', 'scheduled', 'maintenance', 'inactive'],
    },
    { name: 'mileage', type: 'number', required: true, min: 0 },
    { name: 'insuranceExpiry', type: 'date', required: true },
    { name: 'inspectionExpiry', type: 'date', required: true },
    { name: 'lastServiceDate', type: 'date' },
    { name: 'nextServiceMileage', type: 'number', min: 0 },
  ],
}

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    group: 'Scheduling',
    useAsTitle: 'student',
    defaultColumns: ['student', 'lessonType', 'startsAt', 'status', 'allocationStatus'],
  },
  access: {
    create: ({ req }) => isStaff(appUser(req.user)),
    delete: managementOnly,
    read: branchScoped,
    update: (args) => isStaff(appUser(args.req.user)) && branchScoped(args),
  },
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data?.startsAt || !data?.endsAt || data.status === 'cancelled') return data
        if (new Date(data.endsAt) <= new Date(data.startsAt))
          throw new Error('Booking end time must be after its start time.')

        if (data.vehicle) {
          const vehicleID = typeof data.vehicle === 'object' ? data.vehicle.id : data.vehicle
          const vehicle = await req.payload.findByID({
            collection: 'vehicles',
            id: vehicleID,
            overrideAccess: true,
          })
          if (vehicle.status === 'maintenance' || vehicle.status === 'inactive') {
            throw new Error('This vehicle is unavailable and cannot be scheduled.')
          }
        }

        const resources = ['instructor', 'vehicle', 'student'] as const
        for (const field of resources) {
          const value = data[field]
          if (!value) continue
          const id = typeof value === 'object' ? value.id : value
          const where: Where = {
            and: [
              { [field]: { equals: id } },
              { startsAt: { less_than: data.endsAt } },
              { endsAt: { greater_than: data.startsAt } },
              { status: { not_equals: 'cancelled' } },
            ],
          }
          if (originalDoc?.id) where.and?.push({ id: { not_equals: originalDoc.id } })
          const conflicts = await req.payload.count({
            collection: 'bookings',
            where,
            overrideAccess: true,
          })
          if (conflicts.totalDocs > 0)
            throw new Error(`${field} is already booked during this time.`)
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'branch', type: 'relationship', relationTo: 'branches', required: true, index: true },
    {
      name: 'lessonType',
      type: 'select',
      required: true,
      options: ['computer', 'theory', 'practical'],
    },
    { name: 'startsAt', type: 'date', required: true, index: true },
    { name: 'endsAt', type: 'date', required: true },
    { name: 'location', type: 'text', required: true },
    { name: 'transmission', type: 'select', options: ['manual', 'automatic'] },
    { name: 'instructor', type: 'relationship', relationTo: 'users' },
    { name: 'vehicle', type: 'relationship', relationTo: 'vehicles' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'requested',
      options: ['requested', 'confirmed', 'attended', 'missed', 'cancelled', 'rescheduled'],
    },
    { name: 'attendanceConfirmedAt', type: 'date' },
    { name: 'attendanceConfirmedBy', type: 'relationship', relationTo: 'users' },
    {
      name: 'allocationStatus',
      type: 'select',
      required: true,
      defaultValue: 'unallocated',
      options: ['unallocated', 'proposed', 'approved', 'rejected', 'overridden'],
    },
    { name: 'unallocatedReason', type: 'textarea' },
    { name: 'decisionReason', type: 'textarea' },
    { name: 'approvedBy', type: 'relationship', relationTo: 'users' },
    { name: 'emergencyChange', type: 'checkbox', defaultValue: false },
  ],
  versions: true,
}

export const Payments: CollectionConfig = {
  slug: 'payments',
  admin: {
    group: 'Finance',
    useAsTitle: 'receiptNumber',
    defaultColumns: ['receiptNumber', 'student', 'amount', 'paidAt', 'status'],
  },
  access: {
    create: ({ req }) => {
      const user = appUser(req.user)
      return Boolean(user && ['management', 'receptionist'].includes(user.role ?? ''))
    },
    delete: () => false,
    read: branchScoped,
    update: managementOnly,
  },
  fields: [
    { name: 'receiptNumber', type: 'text', required: true, unique: true, index: true },
    { name: 'student', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'branch', type: 'relationship', relationTo: 'branches', required: true, index: true },
    { name: 'amount', type: 'number', required: true, min: 0 },
    { name: 'method', type: 'select', required: true, options: ['cash', 'mpesa', 'bank', 'card'] },
    { name: 'reference', type: 'text' },
    { name: 'paidAt', type: 'date', required: true },
    { name: 'recordedBy', type: 'relationship', relationTo: 'users', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'completed',
      options: ['pending', 'completed', 'reversed'],
    },
  ],
  versions: true,
}

export const Expenses: CollectionConfig = {
  slug: 'expenses',
  admin: {
    group: 'Finance',
    useAsTitle: 'description',
    defaultColumns: ['description', 'category', 'amount', 'expenseDate'],
  },
  access: {
    create: ({ req }) => isStaff(appUser(req.user)),
    delete: managementOnly,
    read: branchScoped,
    update: managementOnly,
  },
  fields: [
    { name: 'description', type: 'text', required: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ['fuel', 'maintenance', 'insurance', 'inspection', 'other'],
    },
    { name: 'amount', type: 'number', required: true, min: 0 },
    { name: 'expenseDate', type: 'date', required: true },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'branch', type: 'relationship', relationTo: 'branches', required: true, index: true },
    { name: 'vehicle', type: 'relationship', relationTo: 'vehicles' },
    { name: 'mileage', type: 'number', min: 0 },
    { name: 'litres', type: 'number', min: 0 },
    { name: 'recordedBy', type: 'relationship', relationTo: 'users', required: true },
  ],
}

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: { group: 'Communication', useAsTitle: 'title' },
  access: {
    create: ({ req }) => isStaff(appUser(req.user)),
    delete: managementOnly,
    read: ({ req }) => {
      const user = appUser(req.user)
      return user ? { recipient: { equals: user.id } } : false
    },
    update: ({ req }) => {
      const user = appUser(req.user)
      return user ? { recipient: { equals: user.id } } : false
    },
  },
  fields: [
    { name: 'recipient', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'title', type: 'text', required: true },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: ['booking', 'payment', 'document', 'assessment', 'system'],
    },
    { name: 'readAt', type: 'date' },
  ],
}
