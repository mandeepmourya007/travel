import { INBOX_MODE, MESSAGE_AUTHOR } from '@/lib/constants'

export type InboxMode = (typeof INBOX_MODE)[keyof typeof INBOX_MODE]
export type MessageAuthor = (typeof MESSAGE_AUTHOR)[keyof typeof MESSAGE_AUTHOR]

export interface InstagramAccount {
  id: string
  username: string
  displayName: string
  pageId?: string
  profilePictureUrl?: string
  accent: string
}

export interface InboxMessage {
  id: string
  author: MessageAuthor
  text: string
  createdAt: string
}

export interface Conversation {
  id: string
  accountId: string
  participantId: string
  participantUsername: string
  participantName: string
  updatedAt: string
  unreadCount: number
  messages: InboxMessage[]
}

export interface CommentReply {
  id: string
  username: string
  text: string
  createdAt: string
}

export interface ReelComment {
  id: string
  reelId: string
  accountId: string
  username: string
  text: string
  createdAt: string
  likeCount: number
  replies: CommentReply[]
}

export interface Reel {
  id: string
  accountId: string
  caption: string
  createdAt: string
  commentCount: number
  permalink?: string
  thumbnailUrl?: string
  visualLabel: string
  visualTone: string
}

export interface DashboardSnapshot {
  mode: InboxMode
  accounts: InstagramAccount[]
  conversations: Conversation[]
  reels: Reel[]
  comments: ReelComment[]
  synchronizedAt: string
  error?: string
}

export interface DirectMessageReplyResult {
  message: InboxMessage
}

export interface CommentReplyResult {
  reply: CommentReply
}
