import { NextResponse } from 'next/server'

import { HTTP_STATUS } from '@/lib/constants'
import { replyToComment } from '@/lib/instagram-service'
import { assertSameOrigin } from '@/lib/request-security'
import { readSessionId } from '@/lib/session'
import { commentReplySchema, validationErrorResponse } from '@/lib/validation'

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const parsed = commentReplySchema.safeParse(await request.json())
    if (!parsed.success) return NextResponse.json(validationErrorResponse, { status: HTTP_STATUS.BAD_REQUEST })
    return NextResponse.json(await replyToComment(readSessionId(request), parsed.data))
  } catch (error) {
    const message = error instanceof Error ? error.message : validationErrorResponse.error
    return NextResponse.json({ error: message }, { status: HTTP_STATUS.BAD_REQUEST })
  }
}
