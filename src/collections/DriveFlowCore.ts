import type { CollectionConfig } from 'payload'
import {
  appUser,
  appUsersOnly,
  isManagement,
  authorisedBranchRecords,
  branchScoped,
  managementOnly,
  ownSchoolRecord,
  ownProfileOrManagement,
  schoolScoped,
  studentProfileAccess,
  usersRead,
} from '@/access/driveflow'

const operationalAdmin = (group: string) => ({
  group,
  defaultColumns: ['name', 'status', 'updatedAt'],
})

export const Schools: CollectionConfig = {
  slug: 'schools',
  admin: { group: 'Organisation', useAsTitle: 'name' },
  access: {
    create: managementOnly,
    delete: managementOnly,
    read: ownSchoolRecord,
    update: managementOnly,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'code', type: 'text', required: true, unique: true, index: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: ['active', 'inactive'],
      required: true,
    },
  ],
}

export const Branches: CollectionConfig = {
  slug: 'branches',
  admin: { group: 'Organisation', useAsTitle: 'name' },
  access: {
    create: managementOnly,
    delete: managementOnly,
    read: authorisedBranchRecords,
    update: managementOnly,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'code', type: 'text', required: true, unique: true, index: true },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'address', type: 'text' },
    { name: 'classroomCapacity', type: 'number', defaultValue: 24, min: 1 },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: ['active', 'inactive'],
      required: true,
    },
  ],
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    useSessions: false,
  },
  admin: { group: 'People', useAsTitle: 'name' },
  access: {
    create: ({ req }) => ['management', 'receptionist'].includes(appUser(req.user)?.role ?? ''),
    delete: managementOnly,
    read: usersRead,
    update: ownProfileOrManagement,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      saveToJWT: true,
      access: {
        create: ({ req, data }) => isManagement(appUser(req.user)) || data?.role === 'student',
        update: ({ req }) => isManagement(appUser(req.user)),
      },
      options: ['management', 'receptionist', 'instructor', 'teacher', 'student'],
    },
    {
      name: 'school',
      type: 'relationship',
      access: { update: ({ req }) => isManagement(appUser(req.user)) },
      relationTo: 'schools',
      required: true,
      index: true,
      saveToJWT: true,
    },
    {
      name: 'branch',
      type: 'relationship',
      access: { update: ({ req }) => isManagement(appUser(req.user)) },
      relationTo: 'branches',
      required: true,
      index: true,
      saveToJWT: true,
    },
    { name: 'phone', type: 'text' },
    {
      name: 'status',
      type: 'select',
      access: { update: ({ req }) => isManagement(appUser(req.user)) },
      required: true,
      defaultValue: 'active',
      saveToJWT: true,
      options: ['pending', 'active', 'suspended'],
    },
    {
      name: 'qualifications',
      type: 'select',
      hasMany: true,
      options: ['theory', 'practical', 'b1-manual', 'b2-automatic'],
    },
    {
      name: 'workingHours',
      type: 'array',
      fields: [
        {
          name: 'day',
          type: 'select',
          options: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
          required: true,
        },
        { name: 'start', type: 'text', required: true },
        { name: 'end', type: 'text', required: true },
      ],
    },
  ],
}

export const StudentProfiles: CollectionConfig = {
  slug: 'student-profiles',
  admin: { ...operationalAdmin('Students'), useAsTitle: 'admissionNumber' },
  access: {
    create: ({ req }) => Boolean(req.user?.collection === 'users' && req.user.role !== 'student'),
    delete: managementOnly,
    read: studentProfileAccess,
    update: (args) => appUser(args.req.user)?.role !== 'student' && studentProfileAccess(args),
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      index: true,
    },
    { name: 'school', type: 'relationship', relationTo: 'schools', required: true, index: true },
    { name: 'branch', type: 'relationship', relationTo: 'branches', required: true, index: true },
    { name: 'admissionNumber', type: 'text', required: true, unique: true, index: true },
    { name: 'idNumber', type: 'text' },
    { name: 'pdlNumber', type: 'text' },
    { name: 'classLabel', type: 'text', defaultValue: 'Class BC Combined' },
    {
      name: 'programme',
      type: 'select',
      required: true,
      options: [
        { label: 'Computer only', value: 'computer' },
        { label: 'Driving only', value: 'driving' },
        { label: 'Computer and driving', value: 'both' },
      ],
    },
    { name: 'licenceClass', type: 'select', options: ['b1', 'b2'] },
    { name: 'transmission', type: 'select', options: ['manual', 'automatic'] },
    {
      name: 'pdlStatus',
      type: 'select',
      defaultValue: 'not-uploaded',
      options: ['not-uploaded', 'pending', 'verified', 'rejected'],
    },
    {
      name: 'activationStatus',
      type: 'select',
      defaultValue: 'pending',
      options: ['pending', 'active', 'hold', 'completed'],
    },
    { name: 'feeBalance', type: 'number', defaultValue: 0, min: 0 },
    { name: 'onboardingComplete', type: 'checkbox', defaultValue: false },
  ],
}

export const PassportStages: CollectionConfig = {
  slug: 'passport-stages',
  admin: {
    group: 'Training',
    useAsTitle: 'description',
    defaultColumns: ['order', 'description', 'category', 'responsibleRole'],
  },
  access: {
    create: managementOnly,
    delete: managementOnly,
    read: appUsersOnly,
    update: managementOnly,
  },
  fields: [
    { name: 'order', type: 'number', required: true, unique: true, min: 1, max: 20, index: true },
    { name: 'description', type: 'text', required: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ['theory', 'vehicle-controls', 'road-skills', 'manoeuvres', 'assessment'],
    },
    {
      name: 'responsibleRole',
      type: 'select',
      required: true,
      options: ['instructor', 'teacher', 'both'],
    },
  ],
}
