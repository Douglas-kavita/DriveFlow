import type { Access, Where } from 'payload'

type AppUser = {
  id: number | string
  collection?: string
  role?: string
  school?: number | string | { id: number | string }
  branch?: number | string | { id: number | string }
}

const relationID = (value: AppUser['school']) =>
  typeof value === 'object' && value ? value.id : value

export const appUser = (reqUser: unknown): AppUser | null => {
  const user = reqUser as AppUser | null
  return user?.collection === 'users' ? user : null
}

export const isManagement = (user: AppUser | null) => user?.role === 'management'
export const isStaff = (user: AppUser | null) =>
  Boolean(user && ['management', 'receptionist', 'instructor', 'teacher'].includes(user.role ?? ''))

export const appUsersOnly: Access = ({ req }) => Boolean(appUser(req.user))
export const managementOnly: Access = ({ req }) => isManagement(appUser(req.user))

export const ownSchoolRecord: Access = ({ req }) => {
  const user = appUser(req.user)
  const school = relationID(user?.school)
  return school ? ({ id: { equals: school } } as Where) : false
}

export const authorisedBranchRecords: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (isManagement(user)) {
    const school = relationID(user.school)
    return school ? ({ school: { equals: school } } as Where) : false
  }
  const branch = relationID(user.branch)
  return branch ? ({ id: { equals: branch } } as Where) : false
}

export const schoolScoped: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (user.role === 'student') return { user: { equals: user.id } } as Where
  const school = relationID(user.school)
  return school ? ({ school: { equals: school } } as Where) : false
}

export const branchScoped: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (user.role === 'student') return { student: { equals: user.id } } as Where
  const branch = relationID(user.branch)
  if (!branch) return false
  return { branch: { equals: branch } } as Where
}

export const ownProfileOrManagement: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (isManagement(user)) {
    const school = relationID(user.school)
    return school ? ({ school: { equals: school } } as Where) : false
  }
  return { id: { equals: user.id } } as Where
}

export const usersRead: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (user.role === 'student') return { id: { equals: user.id } } as Where
  if (user.role === 'management') {
    const school = relationID(user.school)
    return school ? ({ school: { equals: school } } as Where) : false
  }
  const branch = relationID(user.branch)
  return branch ? ({ branch: { equals: branch } } as Where) : false
}

export const studentProfileAccess: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (user.role === 'student') return { user: { equals: user.id } } as Where
  const branch = relationID(user.branch)
  return branch ? ({ branch: { equals: branch } } as Where) : false
}

export const documentAccess: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (isManagement(user)) {
    const school = relationID(user.school)
    return school ? ({ school: { equals: school } } as Where) : false
  }
  if (user.role === 'receptionist') {
    const branch = relationID(user.branch)
    return branch ? ({ branch: { equals: branch } } as Where) : false
  }
  return {
    or: [{ owner: { equals: user.id } }, { subject: { equals: user.id } }],
  } as Where
}

export const assessmentAccess: Access = ({ req }) => {
  const user = appUser(req.user)
  if (!user) return false
  if (user.role === 'student') return { student: { equals: user.id } } as Where
  const branch = relationID(user.branch)
  return branch ? ({ branch: { equals: branch } } as Where) : false
}
