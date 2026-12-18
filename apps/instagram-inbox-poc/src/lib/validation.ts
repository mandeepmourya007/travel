import { z } from 'zod'

import { ERROR_MESSAGE, FORM_LIMIT } from '@/lib/constants'

const identifierSchema = z.string().trim().min(1).max(FORM_LIMIT.IDENTIFIER_MAX_LENGTH)
const replyTextSchema = z.string().trim().min(FORM_LIMIT.REPLY_MIN_LENGTH).max(FORM_LIMIT.REPLY_MAX_LENGTH)

export const directMessageReplySchema = z.object({
  accountId: identifierSchema,
  conversationId: identifierSchema,
  recipientId: identifierSchema,
  text: replyTextSchema,
})

export const commentReplySchema = z.object({
  accountId: identifierSchema,
  reelId: identifierSchema,
  commentId: identifierSchema,
  text: replyTextSchema,
})

export const synchronizeSchema = z.object({
  accountId: identifierSchema.optional(),
})

export const validationErrorResponse = {
  error: ERROR_MESSAGE.INVALID_REQUEST,
} as const
