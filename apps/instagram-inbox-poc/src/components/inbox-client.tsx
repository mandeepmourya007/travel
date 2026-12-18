'use client'

import { FormEvent, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'

import { APP_ROUTE, INBOX_MODE, MESSAGE_AUTHOR, SORT_DIRECTION, type SortDirection } from '@/lib/constants'
import type { DashboardSnapshot, ReelComment } from '@/types/inbox'

interface InboxClientProps {
  initialSnapshot: DashboardSnapshot
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
    .format(new Date(value))
    .toUpperCase()
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(value))
}

function getError(payload: unknown): string {
  if (typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string') {
    return payload.error
  }
  return 'Something went wrong. Please try again.'
}

function sortByCreatedAt<T extends { createdAt: string }>(items: T[], direction: SortDirection): T[] {
  const multiplier = direction === SORT_DIRECTION.NEWEST ? -1 : 1
  return [...items].sort((left, right) => multiplier * (new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()))
}

export function InboxClient({ initialSnapshot }: InboxClientProps) {
  const searchParams = useSearchParams()
  const [snapshot, setSnapshot] = useState(initialSnapshot)
  const defaultAccountId = initialSnapshot.accounts[0]?.id ?? ''
  const [accountId, setAccountId] = useState(defaultAccountId)
  const [reelSort, setReelSort] = useState<SortDirection>(SORT_DIRECTION.NEWEST)
  const [commentSort, setCommentSort] = useState<SortDirection>(SORT_DIRECTION.NEWEST)
  const [conversationId, setConversationId] = useState(
    initialSnapshot.conversations.find((conversation) => conversation.accountId === defaultAccountId)?.id ?? '',
  )
  const [reelId, setReelId] = useState(
    initialSnapshot.reels.find((reel) => reel.accountId === defaultAccountId)?.id ?? '',
  )
  const [message, setMessage] = useState('')
  const [commentReplies, setCommentReplies] = useState<Record<string, string>>({})
  const [isSyncing, setIsSyncing] = useState(false)
  const [sendingTarget, setSendingTarget] = useState<string | null>(null)
  const [notice, setNotice] = useState(searchParams.get('notice') ?? '')
  const [error, setError] = useState(searchParams.get('error') ?? '')

  const activeConversations = useMemo(
    () => snapshot.conversations.filter((conversation) => conversation.accountId === accountId),
    [accountId, snapshot.conversations],
  )
  const selectedConversation =
    activeConversations.find((conversation) => conversation.id === conversationId) ?? activeConversations[0]
  const activeReels = useMemo(
    () => sortByCreatedAt(snapshot.reels.filter((reel) => reel.accountId === accountId), reelSort),
    [accountId, reelSort, snapshot.reels],
  )
  const selectedReel = activeReels.find((reel) => reel.id === reelId) ?? activeReels[0]
  const selectedComments = useMemo(
    () => sortByCreatedAt(snapshot.comments.filter((comment) => comment.reelId === selectedReel?.id), commentSort),
    [commentSort, selectedReel?.id, snapshot.comments],
  )

  function selectAccount(nextAccountId: string) {
    setAccountId(nextAccountId)
    const nextConversation = snapshot.conversations.find((conversation) => conversation.accountId === nextAccountId)
    const nextReel = snapshot.reels.find((reel) => reel.accountId === nextAccountId)
    setConversationId(nextConversation?.id ?? '')
    setReelId(nextReel?.id ?? '')
  }

  async function refreshInbox() {
    setIsSyncing(true)
    setError('')
    try {
      const response = await fetch(APP_ROUTE.SYNC, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(accountId ? { accountId } : {}),
      })
      const payload: unknown = await response.json()
      if (!response.ok) throw new Error(getError(payload))
      const nextSnapshot = payload as DashboardSnapshot
      setSnapshot(nextSnapshot)
      if (!nextSnapshot.accounts.some((account) => account.id === accountId)) {
        const nextAccountId = nextSnapshot.accounts[0]?.id ?? ''
        const nextConversation = nextSnapshot.conversations.find(
          (conversation) => conversation.accountId === nextAccountId,
        )
        const nextReel = nextSnapshot.reels.find((reel) => reel.accountId === nextAccountId)
        setAccountId(nextAccountId)
        setConversationId(nextConversation?.id ?? '')
        setReelId(nextReel?.id ?? '')
      }
      setNotice('Inbox refreshed.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not refresh the inbox.')
    } finally {
      setIsSyncing(false)
    }
  }

  async function replyToDm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedConversation || !message.trim()) return
    setSendingTarget(selectedConversation.id)
    setError('')
    try {
      const response = await fetch(APP_ROUTE.DM_REPLY, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          accountId: selectedConversation.accountId,
          conversationId: selectedConversation.id,
          recipientId: selectedConversation.participantId,
          text: message,
        }),
      })
      const payload: unknown = await response.json()
      if (!response.ok) throw new Error(getError(payload))
      const nextMessage = (payload as { message: DashboardSnapshot['conversations'][number]['messages'][number] }).message
      setSnapshot((current) => ({
        ...current,
        conversations: current.conversations.map((conversation) =>
          conversation.id === selectedConversation.id
            ? { ...conversation, messages: [...conversation.messages, nextMessage], updatedAt: nextMessage.createdAt }
            : conversation,
        ),
      }))
      setMessage('')
      setNotice(snapshot.mode === INBOX_MODE.DEMO ? 'Demo reply added. Add Meta credentials to send a real DM.' : 'Reply sent.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not send the reply.')
    } finally {
      setSendingTarget(null)
    }
  }

  async function replyToComment(event: FormEvent<HTMLFormElement>, comment: ReelComment) {
    event.preventDefault()
    const text = commentReplies[comment.id]?.trim()
    if (!selectedReel || !text) return
    setSendingTarget(comment.id)
    setError('')
    try {
      const response = await fetch(APP_ROUTE.COMMENT_REPLY, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ accountId: comment.accountId, reelId: selectedReel.id, commentId: comment.id, text }),
      })
      const payload: unknown = await response.json()
      if (!response.ok) throw new Error(getError(payload))
      const reply = (payload as { reply: ReelComment['replies'][number] }).reply
      setSnapshot((current) => ({
        ...current,
        comments: current.comments.map((item) =>
          item.id === comment.id ? { ...item, replies: [...item.replies, reply] } : item,
        ),
      }))
      setCommentReplies((current) => ({ ...current, [comment.id]: '' }))
      setNotice(snapshot.mode === INBOX_MODE.DEMO ? 'Demo comment reply added.' : 'Public comment reply posted.')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not post the comment reply.')
    } finally {
      setSendingTarget(null)
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href={APP_ROUTE.HOME}>
          <span className="brand-mark">◎</span>
          <span>Instagram Inbox Kit</span>
        </a>
        <div className="topbar-actions">
          <span className={`mode-pill ${snapshot.mode === INBOX_MODE.DEMO ? 'demo' : 'live'}`}>
            {snapshot.mode === INBOX_MODE.DEMO ? 'Demo mode' : 'Live mode'}
          </span>
          <button className="button button-secondary" onClick={refreshInbox} disabled={isSyncing} type="button">
            {isSyncing ? 'Syncing…' : 'Refresh'}
          </button>
          <a className="button button-primary" href={APP_ROUTE.OAUTH_START}>
            Connect Instagram
          </a>
        </div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">STANDALONE PROFESSIONAL-INBOX POC</p>
          <h1>Every trip enquiry, in one calm place.</h1>
          <p className="hero-copy">Connect Professional accounts, respond to DMs, and answer comments on your own Reels.</p>
        </div>
        <p className="support-note">No passwords stored. Meta OAuth only. Not for commenting on third-party Reels.</p>
      </section>

      {notice ? <p className="flash flash-notice">{notice}</p> : null}
      {error ? <p className="flash flash-error">{error}</p> : null}

      <section className="account-selector" aria-label="Instagram account selector">
        <label htmlFor="instagram-account">Instagram account</label>
        <select id="instagram-account" onChange={(event) => selectAccount(event.target.value)} value={accountId}>
          {snapshot.accounts.length === 0 ? <option value="">Connect an Instagram account</option> : null}
          {snapshot.accounts.map((account) => <option key={account.id} value={account.id}>@{account.username} — {account.displayName}</option>)}
        </select>
      </section>

      <section className="metrics" aria-label="Inbox summary">
        <article><strong>{activeConversations.length}</strong><span>Active DM threads</span></article>
        <article><strong>{activeReels.length}</strong><span>Recent Reels</span></article>
        <article><strong>{selectedComments.length}</strong><span>Comments on selected Reel</span></article>
        <article><strong>{formatTime(snapshot.synchronizedAt)}</strong><span>Last synchronized</span></article>
      </section>

      <section className="workspace">
        <div className="panel conversation-panel">
          <div className="panel-heading"><div><p className="eyebrow">DIRECT MESSAGES</p><h2>Lead inbox</h2></div><span>{activeConversations.reduce((total, item) => total + item.unreadCount, 0)} unread</span></div>
          <div className="conversation-list">
            {activeConversations.map((conversation) => (
              <button className={selectedConversation?.id === conversation.id ? 'conversation active' : 'conversation'} key={conversation.id} onClick={() => setConversationId(conversation.id)} type="button">
                <span className="profile-circle">{conversation.participantName.slice(0, 1)}</span>
                <span className="conversation-copy"><strong>{conversation.participantName}</strong><small>@{conversation.participantUsername}</small><em>{conversation.messages.at(-1)?.text}</em></span>
                <span className="conversation-meta"><time>{formatTime(conversation.updatedAt)}</time>{conversation.unreadCount > 0 ? <b>{conversation.unreadCount}</b> : null}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="panel message-panel">
          {selectedConversation ? <>
            <div className="panel-heading"><div><p className="eyebrow">@{selectedConversation.participantUsername}</p><h2>{selectedConversation.participantName}</h2></div><span className="account-label">{snapshot.accounts.find((item) => item.id === selectedConversation.accountId)?.username}</span></div>
            <div className="message-stream">
              {selectedConversation.messages.map((item) => <div className={item.author === MESSAGE_AUTHOR.ORGANIZER ? 'message organizer' : 'message'} key={item.id}><p>{item.text}</p><time>{formatTime(item.createdAt)}</time></div>)}
            </div>
            <form className="reply-form" onSubmit={replyToDm}>
              <textarea aria-label="DM reply" maxLength={1000} onChange={(event) => setMessage(event.target.value)} placeholder="Reply to this trip enquiry…" value={message} />
              <button className="button button-primary" disabled={sendingTarget === selectedConversation.id || !message.trim()} type="submit">{sendingTarget === selectedConversation.id ? 'Sending…' : 'Send reply'}</button>
            </form>
          </> : <p className="empty">No DM threads for this account yet.</p>}
        </div>
      </section>

      <section className="reels-section">
        <div className="section-heading"><div><p className="eyebrow">OWNED CONTENT</p><h2>Reels & comments</h2></div><p>Reel comments are refreshed manually here; production should poll them on a schedule.</p></div>
        <div className="list-toolbar"><label htmlFor="reel-sort">Sort Reels</label><select id="reel-sort" onChange={(event) => setReelSort(event.target.value as SortDirection)} value={reelSort}><option value={SORT_DIRECTION.NEWEST}>Newest first</option><option value={SORT_DIRECTION.OLDEST}>Oldest first</option></select></div>
        {activeReels.length > 0 ? <div className="reel-grid">
          {activeReels.map((reel) => <button className={selectedReel?.id === reel.id ? `reel-card ${reel.visualTone} active` : `reel-card ${reel.visualTone}`} key={reel.id} onClick={() => setReelId(reel.id)} type="button"><span>{reel.visualLabel}</span><strong>{reel.commentCount} comments</strong><small>{formatDate(reel.createdAt)}</small></button>)}
        </div> : <p className="empty">No Reels found for this Instagram account.</p>}
        {selectedReel ? <div className="comments-panel panel"><div className="panel-heading"><div><p className="eyebrow">SELECTED REEL</p><h2>{selectedReel.caption}</h2></div>{selectedReel.permalink ? <a href={selectedReel.permalink} rel="noreferrer" target="_blank">View on Instagram ↗</a> : null}</div><div className="comment-toolbar"><label htmlFor="comment-sort">Sort comments</label><select id="comment-sort" onChange={(event) => setCommentSort(event.target.value as SortDirection)} value={commentSort}><option value={SORT_DIRECTION.NEWEST}>Newest first</option><option value={SORT_DIRECTION.OLDEST}>Oldest first</option></select></div><div className="comment-list">{selectedComments.length > 0 ? selectedComments.map((comment) => <article className="comment" key={comment.id}><div className="comment-header"><strong>@{comment.username}</strong><span>{formatDate(comment.createdAt)} · {comment.likeCount} likes</span></div><p>{comment.text}</p>{comment.replies.map((reply) => <div className="comment-reply" key={reply.id}><strong>@{reply.username}</strong> {reply.text}</div>)}<form className="comment-form" onSubmit={(event) => replyToComment(event, comment)}><input aria-label={`Reply to ${comment.username}`} maxLength={1000} onChange={(event) => setCommentReplies((current) => ({ ...current, [comment.id]: event.target.value }))} placeholder={`Reply to @${comment.username}`} value={commentReplies[comment.id] ?? ''} /><button className="button button-small" disabled={sendingTarget === comment.id || !(commentReplies[comment.id] ?? '').trim()} type="submit">{sendingTarget === comment.id ? 'Posting…' : 'Reply'}</button></form></article>) : <p className="empty">No comments on this Reel yet.</p>}</div></div> : null}
      </section>
    </main>
  )
}
