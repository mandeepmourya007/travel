import { NextResponse } from 'next/server'

import { HTTP_STATUS, META, QUERY_KEY } from '@/lib/constants'
import { getWebhookVerificationToken, isValidWebhookSignature } from '@/lib/instagram-service'
import { isSafeEqual } from '@/lib/session'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const expectedToken = getWebhookVerificationToken()
  const suppliedToken = params.get(QUERY_KEY.HUB_VERIFY_TOKEN)
  if (
    !expectedToken ||
    !suppliedToken ||
    !isSafeEqual(expectedToken, suppliedToken) ||
    params.get(QUERY_KEY.HUB_MODE) !== META.WEBHOOK_SUBSCRIBE_MODE
  ) {
    return NextResponse.json({ error: 'Webhook verification failed.' }, { status: HTTP_STATUS.FORBIDDEN })
  }

  return new NextResponse(params.get(QUERY_KEY.HUB_CHALLENGE) ?? '', { status: HTTP_STATUS.OK })
}

export async function POST(request: Request) {
  const rawBody = await request.text()
  if (!isValidWebhookSignature(rawBody, request.headers.get(META.WEBHOOK_SIGNATURE_HEADER))) {
    return NextResponse.json({ error: 'Webhook signature validation failed.' }, { status: HTTP_STATUS.FORBIDDEN })
  }

  // In production enqueue a verified event, then refresh its connected account.
  return NextResponse.json({ received: true }, { status: HTTP_STATUS.OK })
}
