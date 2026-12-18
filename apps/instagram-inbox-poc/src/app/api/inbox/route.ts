import { NextResponse } from 'next/server'

import { getDashboardSnapshot } from '@/lib/instagram-service'
import { readSessionId } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  return NextResponse.json(await getDashboardSnapshot(readSessionId(request)))
}
