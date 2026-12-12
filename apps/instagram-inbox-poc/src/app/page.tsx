import { InboxClient } from '@/components/inbox-client'
import { COOKIE_NAME } from '@/lib/constants'
import { getDashboardSnapshot } from '@/lib/instagram-service'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get(COOKIE_NAME.SESSION)?.value
  return <InboxClient initialSnapshot={await getDashboardSnapshot(sessionId)} />
}
