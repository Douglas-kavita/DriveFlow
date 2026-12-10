import config from '@payload-config'
import { getPayload } from 'payload'
import { driveFlowAuth } from '@/lib/app-auth'
import { DriveFlowApp, type DriveFlowData } from './components/driveflow-app'
import { LoginPanel } from './components/login-panel'

export default async function HomePage() {
  const user = await driveFlowAuth.currentUser()
  if (!user) return <LoginPanel />

  const payload = await getPayload({ config })
  const read = async (
    collection: Parameters<typeof payload.find>[0]['collection'],
    limit = 100,
    depth = 1,
  ) => {
    try {
      return await payload.find({
        collection,
        limit,
        depth,
        user,
        overrideAccess: false,
        sort: '-createdAt',
      })
    } catch {
      return { docs: [] }
    }
  }

  const [
    users,
    profiles,
    stages,
    assessments,
    bookings,
    vehicles,
    payments,
    documents,
    notifications,
    expenses,
  ] = await Promise.all([
    read('users'),
    read('student-profiles'),
    read('passport-stages', 100, 0),
    read('assessments'),
    read('bookings'),
    read('vehicles'),
    read('payments'),
    read('documents'),
    read('notifications'),
    read('expenses'),
  ])

  return (
    <DriveFlowApp
      data={{
        user: user as DriveFlowData['user'],
        users: users.docs as DriveFlowData['users'],
        profiles: profiles.docs as DriveFlowData['profiles'],
        stages: (stages.docs as DriveFlowData['stages']).sort((a, b) => a.order - b.order),
        assessments: assessments.docs as DriveFlowData['assessments'],
        bookings: bookings.docs as DriveFlowData['bookings'],
        vehicles: vehicles.docs as DriveFlowData['vehicles'],
        payments: payments.docs as DriveFlowData['payments'],
        documents: documents.docs as DriveFlowData['documents'],
        notifications: notifications.docs as DriveFlowData['notifications'],
        expenses: expenses.docs as DriveFlowData['expenses'],
      }}
    />
  )
}
