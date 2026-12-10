import { redirect } from 'next/navigation'
import { driveFlowAuth } from '@/lib/app-auth'
import { SiteShell } from '../components/site'
import { AuthForm } from '../components/auth-forms'

export default async function LoginPage() {
  if (await driveFlowAuth.currentUser()) redirect('/')
  return <SiteShell><AuthForm mode="login" /></SiteShell>
}
