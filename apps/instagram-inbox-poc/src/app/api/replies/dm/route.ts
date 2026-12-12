import { NextResponse } from 'next/server'

import { HTTP_STATUS } from '@/lib/constants'
import { sendDirectMessage } from '@/lib/instagram-service'
import { assertSameOrigin } from '@/lib/request-security'
import { readSessionId } from '@/lib/session'
import { directMessageReplySchema, validationErrorResponse } from '@/lib/validation'

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const parsed = directMessageReplySchema.safeParse(await request.json())
    if (!parsed.success) return NextResponse.json(validationErrorResponse, { status: HTTP_STATUS.BAD_REQUEST })
    return NextResponse.json(await sendDirectMessage(readSessionId(request), parsed.data))
  } catch (error) {
    const message = error instanceof Error ? error.message : validationErrorResponse.error
    return NextResponse.json({ error: message }, { status: HTTP_STATUS.BAD_REQUEST })
  }
}
