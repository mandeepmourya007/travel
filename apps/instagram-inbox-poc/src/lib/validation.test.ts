import { describe, expect, it } from 'vitest'

import { commentReplySchema, directMessageReplySchema } from './validation'

describe('Instagram inbox reply validation', () => {
  it('accepts a bounded direct-message reply', () => {
    const result = directMessageReplySchema.safeParse({
      accountId: '17841400000000001',
      conversationId: 'conversation-1',
      recipientId: 'recipient-1',
      text: 'The Kasol itinerary is in your inbox.',
    })

    expect(result.success).toBe(true)
  })

  it('rejects an empty public comment reply', () => {
    const result = commentReplySchema.safeParse({
      accountId: '17841400000000001',
      reelId: 'reel-1',
      commentId: 'comment-1',
      text: '   ',
    })

    expect(result.success).toBe(false)
  })
})
