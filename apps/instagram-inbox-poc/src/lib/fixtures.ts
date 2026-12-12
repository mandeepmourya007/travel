import { INBOX_MODE, MESSAGE_AUTHOR } from '@/lib/constants'
import type { DashboardSnapshot } from '@/types/inbox'

const DEMO_SNAPSHOT: DashboardSnapshot = {
  mode: INBOX_MODE.DEMO,
  accounts: [
    {
      id: 'demo-himalayan-weekends',
      username: 'himalayanweekends',
      displayName: 'Himalayan Weekends',
      accent: '#ff6b4a',
    },
    {
      id: 'demo-trail-pune',
      username: 'trailpune',
      displayName: 'Trail Pune',
      accent: '#745cff',
    },
    {
      id: 'demo-kasol-society',
      username: 'kasolsociety',
      displayName: 'Kasol Society',
      accent: '#1bb984',
    },
  ],
  conversations: [
    {
      id: 'demo-conversation-riya',
      accountId: 'demo-himalayan-weekends',
      participantId: 'demo-participant-riya',
      participantUsername: 'riyagoesplaces',
      participantName: 'Riya Sharma',
      updatedAt: '2026-12-11T16:10:00.000Z',
      unreadCount: 2,
      messages: [
        {
          id: 'demo-message-riya-1',
          author: MESSAGE_AUTHOR.CUSTOMER,
          text: 'Hi! Is the Manali snow trip still open for 20 Dec?',
          createdAt: '2026-12-11T15:55:00.000Z',
        },
        {
          id: 'demo-message-riya-2',
          author: MESSAGE_AUTHOR.CUSTOMER,
          text: 'We are two people. Can you share the pickup point too?',
          createdAt: '2026-12-11T16:10:00.000Z',
        },
      ],
    },
    {
      id: 'demo-conversation-arjun',
      accountId: 'demo-trail-pune',
      participantId: 'demo-participant-arjun',
      participantUsername: 'arjun.bhat',
      participantName: 'Arjun Bhat',
      updatedAt: '2026-12-11T15:30:00.000Z',
      unreadCount: 1,
      messages: [
        {
          id: 'demo-message-arjun-1',
          author: MESSAGE_AUTHOR.CUSTOMER,
          text: 'Pune pickup is available for the Kalsubai trek?',
          createdAt: '2026-12-11T15:30:00.000Z',
        },
      ],
    },
    {
      id: 'demo-conversation-sana',
      accountId: 'demo-kasol-society',
      participantId: 'demo-participant-sana',
      participantUsername: 'sana.outdoors',
      participantName: 'Sana Kapoor',
      updatedAt: '2026-12-11T14:44:00.000Z',
      unreadCount: 0,
      messages: [
        {
          id: 'demo-message-sana-1',
          author: MESSAGE_AUTHOR.CUSTOMER,
          text: 'Can I book just one seat for Kasol?',
          createdAt: '2026-12-11T14:44:00.000Z',
        },
      ],
    },
  ],
  reels: [
    {
      id: 'demo-reel-manali',
      accountId: 'demo-himalayan-weekends',
      caption: 'Three days of snow, chai stops and mountain stories. Manali batch: 20 Dec.',
      createdAt: '2026-12-10T09:20:00.000Z',
      commentCount: 46,
      visualLabel: 'MANALI / 20 DEC',
      visualTone: 'sunset',
    },
    {
      id: 'demo-reel-kalsubai',
      accountId: 'demo-trail-pune',
      caption: 'Kalsubai at sunrise. Pune pickup is included in this weekend batch.',
      createdAt: '2026-12-09T06:30:00.000Z',
      commentCount: 18,
      visualLabel: 'KALSUBAI / SUNRISE',
      visualTone: 'violet',
    },
    {
      id: 'demo-reel-kasol',
      accountId: 'demo-kasol-society',
      caption: 'A quieter Kasol plan: riverside stays, cafe walks and a short hike.',
      createdAt: '2026-12-08T11:10:00.000Z',
      commentCount: 74,
      visualLabel: 'KASOL / WEEKEND',
      visualTone: 'forest',
    },
  ],
  comments: [
    {
      id: 'demo-comment-manali-price',
      reelId: 'demo-reel-manali',
      accountId: 'demo-himalayan-weekends',
      username: 'riya_travels',
      text: 'Price for two people please?',
      createdAt: '2026-12-11T12:42:00.000Z',
      likeCount: 4,
      replies: [],
    },
    {
      id: 'demo-comment-manali-pickup',
      reelId: 'demo-reel-manali',
      accountId: 'demo-himalayan-weekends',
      username: 'mountain_mayur',
      text: 'Delhi pickup included?',
      createdAt: '2026-12-11T10:18:00.000Z',
      likeCount: 1,
      replies: [
        {
          id: 'demo-comment-reply-pickup',
          username: 'himalayanweekends',
          text: 'Yes, Delhi pickup is included. Sending you the complete plan in DM.',
          createdAt: '2026-12-11T10:30:00.000Z',
        },
      ],
    },
    {
      id: 'demo-comment-kalsubai-dates',
      reelId: 'demo-reel-kalsubai',
      accountId: 'demo-trail-pune',
      username: 'aarav_ontrail',
      text: 'What are the next dates?',
      createdAt: '2026-12-10T18:14:00.000Z',
      likeCount: 7,
      replies: [],
    },
    {
      id: 'demo-comment-kasol-solo',
      reelId: 'demo-reel-kasol',
      accountId: 'demo-kasol-society',
      username: 'sana_escapes',
      text: 'Is this okay for a solo traveller?',
      createdAt: '2026-12-10T09:02:00.000Z',
      likeCount: 12,
      replies: [],
    },
  ],
  synchronizedAt: '2026-12-11T16:10:00.000Z',
}

export function getDemoSnapshot(): DashboardSnapshot {
  return structuredClone(DEMO_SNAPSHOT)
}
