import config from '@payload-config'
import { getPayload } from 'payload'
import { redirect } from 'next/navigation'
import { driveFlowAuth } from '@/lib/app-auth'
import { SiteShell } from '../components/site'
import { AuthForm } from '../components/auth-forms'

export const dynamic = 'force-dynamic'

export default async function RegisterPage() {
  if (await driveFlowAuth.currentUser()) redirect('/')
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'branches', where: { status: { equals: 'active' } }, limit: 100, depth: 0, overrideAccess: true })
  return <SiteShell cta={false}><AuthForm mode="register" branches={docs.map((b) => [String(b.id), b.name])} /></SiteShell>
}
