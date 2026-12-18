import { createHmac } from 'node:crypto'

import {
  ACCOUNT_ACCENT,
  APP,
  APP_ROUTE,
  ERROR_MESSAGE,
  FORM_LIMIT,
  INBOX_MODE,
  MESSAGE_AUTHOR,
  META,
} from '@/lib/constants'
import { getDemoSnapshot } from '@/lib/fixtures'
import { isSafeEqual } from '@/lib/session'
import type {
  CommentReplyResult,
  Conversation,
  DashboardSnapshot,
  DirectMessageReplyResult,
  InstagramAccount,
  Reel,
  ReelComment,
} from '@/types/inbox'

interface MetaConfiguration {
  appId: string
  appSecret: string
  apiVersion: string
  appBaseUrl: string
}

interface StoredAccount extends InstagramAccount {
  pageId: string
  accessToken: string
}

interface MetaPageAccount {
  id: string
  name: string
  access_token: string
  instagram_business_account?: {
    id: string
    username?: string
    name?: string
    profile_picture_url?: string
  }
}

interface MetaListResponse<T> {
  data: T[]
}

interface MetaMedia {
  id: string
  caption?: string
  media_product_type?: string
  thumbnail_url?: string
  media_url?: string
  timestamp?: string
  permalink?: string
  comments_count?: number
}

interface MetaComment {
  id: string
  text?: string
  username?: string
  timestamp?: string
  like_count?: number
  replies?: MetaListResponse<MetaReply>
}

interface MetaReply {
  id: string
  text?: string
  username?: string
  timestamp?: string
}

interface MetaConversation {
  id: string
  updated_time?: string
  participants?: MetaListResponse<{ id: string; username?: string }>
  messages?: MetaListResponse<MetaMessage>
}

interface MetaMessage {
  id: string
  message?: string
  created_time?: string
  from?: { id: string; username?: string }
}

const connectedAccountsBySession = new Map<string, Map<string, StoredAccount>>()

function getConfiguration(): MetaConfiguration {
  const appId = process.env.META_APP_ID
  const appSecret = process.env.META_APP_SECRET
  const appBaseUrl = process.env.APP_BASE_URL

  if (!appId || !appSecret || !appBaseUrl) {
    throw new Error(ERROR_MESSAGE.META_CONFIGURATION)
  }

  return {
    appId,
    appSecret,
    appBaseUrl: appBaseUrl.replace(/\/$/, ''),
    apiVersion: process.env.META_GRAPH_API_VERSION || META.DEFAULT_GRAPH_API_VERSION,
  }
}

function getConfigurationState(): { demo: boolean; error?: string } {
  const hasAppId = Boolean(process.env.META_APP_ID)
  const hasAppSecret = Boolean(process.env.META_APP_SECRET)

  if (!hasAppId && !hasAppSecret) {
    return { demo: true }
  }

  try {
    getConfiguration()
    return { demo: false }
  } catch (error) {
    return { demo: false, error: error instanceof Error ? error.message : ERROR_MESSAGE.META_CONFIGURATION }
  }
}

function graphUrl(apiVersion: string, path: string): URL {
  return new URL(`${META.GRAPH_BASE_URL}/${apiVersion}/${path.replace(/^\//, '')}`)
}

function accentForAccount(accountId: string): string {
  const hash = [...accountId].reduce((total, character) => total + character.charCodeAt(0), 0)
  return ACCOUNT_ACCENT[hash % ACCOUNT_ACCENT.length]
}

function emptyLiveSnapshot(error?: string): DashboardSnapshot {
  return {
    mode: INBOX_MODE.LIVE,
    accounts: [],
    conversations: [],
    reels: [],
    comments: [],
    synchronizedAt: new Date().toISOString(),
    error,
  }
}

async function graphGet<T>(path: string, accessToken: string, params: Record<string, string> = {}): Promise<T> {
  const configuration = getConfiguration()
  const url = graphUrl(configuration.apiVersion, path)
  url.searchParams.set('access_token', accessToken)

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(ERROR_MESSAGE.META_REQUEST)
  }

  return (await response.json()) as T
}

async function graphPost<T>(path: string, accessToken: string, values: Record<string, string>): Promise<T> {
  const configuration = getConfiguration()
  const body = new URLSearchParams({ access_token: accessToken, ...values })
  const response = await fetch(graphUrl(configuration.apiVersion, path), {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(ERROR_MESSAGE.META_REQUEST)
  }

  return (await response.json()) as T
}

function getStoredAccounts(sessionId: string | undefined): StoredAccount[] {
  if (!sessionId) return []
  return [...(connectedAccountsBySession.get(sessionId)?.values() ?? [])]
}

function getStoredAccount(sessionId: string | undefined, accountId: string): StoredAccount {
  const account = sessionId ? connectedAccountsBySession.get(sessionId)?.get(accountId) : undefined
  if (!account) throw new Error(ERROR_MESSAGE.NO_CONNECTED_ACCOUNT)
  return account
}

function persistConnectedAccounts(sessionId: string, accounts: StoredAccount[]): void {
  const sessionAccounts = connectedAccountsBySession.get(sessionId) ?? new Map<string, StoredAccount>()
  for (const account of accounts) {
    sessionAccounts.set(account.id, account)
  }
  connectedAccountsBySession.set(sessionId, sessionAccounts)
}

async function listLiveConversations(account: StoredAccount): Promise<Conversation[]> {
  const response = await graphGet<MetaListResponse<MetaConversation>>(
    `${account.pageId}/conversations`,
    account.accessToken,
    {
      platform: META.MESSAGE_PLATFORM,
      fields: META.API_FIELDS.CONVERSATIONS,
      limit: String(FORM_LIMIT.CONVERSATION_LIMIT),
    },
  )

  return response.data.map((conversation) => {
    const participant = conversation.participants?.data.find((item) => item.id !== account.id)
    const messages = [...(conversation.messages?.data ?? [])]
      .reverse()
      .map((message) => ({
        id: message.id,
        author: message.from?.id === account.id ? MESSAGE_AUTHOR.ORGANIZER : MESSAGE_AUTHOR.CUSTOMER,
        text: message.message ?? '',
        createdAt: message.created_time ?? new Date().toISOString(),
      }))

    return {
      id: conversation.id,
      accountId: account.id,
      participantId: participant?.id ?? '',
      participantUsername: participant?.username ?? 'instagram-user',
      participantName: participant?.username ?? 'Instagram user',
      updatedAt: conversation.updated_time ?? messages.at(-1)?.createdAt ?? new Date().toISOString(),
      unreadCount: 0,
      messages,
    }
  })
}

async function listLiveReels(account: StoredAccount): Promise<{ reels: Reel[]; comments: ReelComment[] }> {
  const mediaResponse = await graphGet<MetaListResponse<MetaMedia>>(`${account.id}/media`, account.accessToken, {
    fields: META.API_FIELDS.MEDIA,
    limit: String(FORM_LIMIT.MEDIA_LIMIT),
  })
  const media = mediaResponse.data.filter((item) => item.media_product_type === META.MEDIA_PRODUCT_TYPE.REELS)
  const reels = media.map((item) => ({
    id: item.id,
    accountId: account.id,
    caption: item.caption ?? 'Instagram Reel',
    createdAt: item.timestamp ?? new Date().toISOString(),
    commentCount: item.comments_count ?? 0,
    permalink: item.permalink,
    thumbnailUrl: item.thumbnail_url ?? item.media_url,
    visualLabel: 'INSTAGRAM REEL',
    visualTone: 'sunset',
  }))
  const commentBatches = await Promise.all(
    reels.map(async (reel) => {
      const response = await graphGet<MetaListResponse<MetaComment>>(`${reel.id}/comments`, account.accessToken, {
        fields: META.API_FIELDS.COMMENTS,
        limit: String(FORM_LIMIT.COMMENT_LIMIT),
      })

      return response.data.map((comment) => ({
        id: comment.id,
        reelId: reel.id,
        accountId: account.id,
        username: comment.username ?? 'instagram-user',
        text: comment.text ?? '',
        createdAt: comment.timestamp ?? new Date().toISOString(),
        likeCount: comment.like_count ?? 0,
        replies: (comment.replies?.data ?? []).map((reply) => ({
          id: reply.id,
          username: reply.username ?? account.username,
          text: reply.text ?? '',
          createdAt: reply.timestamp ?? new Date().toISOString(),
        })),
      }))
    }),
  )

  return { reels, comments: commentBatches.flat() }
}

export function isDemoMode(): boolean {
  return getConfigurationState().demo
}

export function createAuthorizationUrl(state: string): string {
  const configuration = getConfiguration()
  const url = new URL(`${META.OAUTH_BASE_URL}/${configuration.apiVersion}/${META.OAUTH_PATH}`)
  url.searchParams.set('client_id', configuration.appId)
  url.searchParams.set('redirect_uri', `${configuration.appBaseUrl}${APP_ROUTE.OAUTH_CALLBACK}`)
  url.searchParams.set('state', state)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', META.SCOPE.join(','))
  return url.toString()
}

export async function exchangeAuthorizationCode(code: string): Promise<string> {
  const configuration = getConfiguration()
  const url = graphUrl(configuration.apiVersion, META.TOKEN_PATH)
  url.searchParams.set('client_id', configuration.appId)
  url.searchParams.set('client_secret', configuration.appSecret)
  url.searchParams.set('redirect_uri', `${configuration.appBaseUrl}${APP_ROUTE.OAUTH_CALLBACK}`)
  url.searchParams.set('code', code)

  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(ERROR_MESSAGE.META_REQUEST)
  }

  const payload = (await response.json()) as { access_token?: string }
  if (!payload.access_token) {
    throw new Error(ERROR_MESSAGE.META_REQUEST)
  }

  return payload.access_token
}

export async function connectProfessionalAccounts(sessionId: string, userAccessToken: string): Promise<number> {
  const response = await graphGet<MetaListResponse<MetaPageAccount>>('me/accounts', userAccessToken, {
    fields: META.API_FIELDS.PAGE_ACCOUNTS,
  })
  const accounts = response.data.flatMap((page): StoredAccount[] => {
    const instagramAccount = page.instagram_business_account
    if (!instagramAccount) return []

    return [
      {
        id: instagramAccount.id,
        username: instagramAccount.username ?? page.name,
        displayName: instagramAccount.name ?? page.name,
        pageId: page.id,
        profilePictureUrl: instagramAccount.profile_picture_url,
        accent: accentForAccount(instagramAccount.id),
        accessToken: page.access_token,
      },
    ]
  })

  persistConnectedAccounts(sessionId, accounts)
  return accounts.length
}

export async function getDashboardSnapshot(sessionId?: string): Promise<DashboardSnapshot> {
  const configurationState = getConfigurationState()
  if (configurationState.demo) return getDemoSnapshot()
  if (configurationState.error) return emptyLiveSnapshot(configurationState.error)

  const accounts = getStoredAccounts(sessionId)
  if (accounts.length === 0) return emptyLiveSnapshot()

  try {
    const accountData = await Promise.all(
      accounts.map(async (account) => {
        const [conversations, reelData] = await Promise.all([listLiveConversations(account), listLiveReels(account)])
        return { conversations, ...reelData }
      }),
    )

    return {
      mode: INBOX_MODE.LIVE,
      accounts: accounts.map(({ accessToken: _accessToken, ...account }) => account),
      conversations: accountData.flatMap((item) => item.conversations),
      reels: accountData.flatMap((item) => item.reels),
      comments: accountData.flatMap((item) => item.comments),
      synchronizedAt: new Date().toISOString(),
    }
  } catch {
    return emptyLiveSnapshot(ERROR_MESSAGE.META_REQUEST)
  }
}

export async function synchronizeInbox(sessionId: string | undefined, accountId?: string): Promise<DashboardSnapshot> {
  if (!isDemoMode() && accountId) getStoredAccount(sessionId, accountId)
  return getDashboardSnapshot(sessionId)
}

export async function sendDirectMessage(
  sessionId: string | undefined,
  input: { accountId: string; conversationId: string; recipientId: string; text: string },
): Promise<DirectMessageReplyResult> {
  if (isDemoMode()) {
    return {
      message: {
        id: `demo-message-${crypto.randomUUID()}`,
        author: MESSAGE_AUTHOR.ORGANIZER,
        text: input.text,
        createdAt: new Date().toISOString(),
      },
    }
  }

  const account = getStoredAccount(sessionId, input.accountId)
  const snapshot = await getDashboardSnapshot(sessionId)
  const hasConversation = snapshot.conversations.some(
    (conversation) =>
      conversation.id === input.conversationId &&
      conversation.accountId === input.accountId &&
      conversation.participantId === input.recipientId,
  )
  if (!hasConversation) throw new Error(ERROR_MESSAGE.NO_MATCHING_CONVERSATION)

  const response = await graphPost<{ message_id?: string }>(`${account.pageId}/messages`, account.accessToken, {
    recipient: JSON.stringify({ id: input.recipientId }),
    message: JSON.stringify({ text: input.text }),
  })

  return {
    message: {
      id: response.message_id ?? crypto.randomUUID(),
      author: MESSAGE_AUTHOR.ORGANIZER,
      text: input.text,
      createdAt: new Date().toISOString(),
    },
  }
}

export async function replyToComment(
  sessionId: string | undefined,
  input: { accountId: string; reelId: string; commentId: string; text: string },
): Promise<CommentReplyResult> {
  if (isDemoMode()) {
    const account = getDemoSnapshot().accounts.find((item) => item.id === input.accountId)
    return {
      reply: {
        id: `demo-comment-reply-${crypto.randomUUID()}`,
        username: account?.username ?? APP.NAME,
        text: input.text,
        createdAt: new Date().toISOString(),
      },
    }
  }

  const account = getStoredAccount(sessionId, input.accountId)
  const snapshot = await getDashboardSnapshot(sessionId)
  const isOwnedComment = snapshot.comments.some(
    (comment) =>
      comment.id === input.commentId && comment.reelId === input.reelId && comment.accountId === input.accountId,
  )
  if (!isOwnedComment) throw new Error(ERROR_MESSAGE.NO_MATCHING_COMMENT)

  const response = await graphPost<{ id?: string }>(`${input.commentId}/replies`, account.accessToken, {
    message: input.text,
  })

  return {
    reply: {
      id: response.id ?? crypto.randomUUID(),
      username: account.username,
      text: input.text,
      createdAt: new Date().toISOString(),
    },
  }
}

export function getWebhookVerificationToken(): string | undefined {
  return process.env.META_WEBHOOK_VERIFY_TOKEN
}

export function isValidWebhookSignature(body: string, signature: string | null): boolean {
  const appSecret = process.env.META_APP_SECRET
  if (!appSecret || !signature) return false

  const expected = `${META.WEBHOOK_SIGNATURE_PREFIX}${createHmac('sha256', appSecret).update(body).digest('hex')}`
  return isSafeEqual(expected, signature)
}
