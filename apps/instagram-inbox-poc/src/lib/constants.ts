export const APP = {
  NAME: 'Instagram Inbox Kit',
  DESCRIPTION: 'A standalone inbox for connected Instagram Professional accounts.',
  LOCAL_URL: 'http://localhost:3100',
} as const

export const APP_ROUTE = {
  HOME: '/',
  OAUTH_START: '/api/auth/instagram',
  OAUTH_CALLBACK: '/api/auth/instagram/callback',
  INBOX: '/api/inbox',
  SYNC: '/api/sync',
  DM_REPLY: '/api/replies/dm',
  COMMENT_REPLY: '/api/replies/comment',
  WEBHOOK: '/api/webhooks/instagram',
} as const

export const QUERY_KEY = {
  NOTICE: 'notice',
  ERROR: 'error',
  CODE: 'code',
  STATE: 'state',
  OAUTH_ERROR: 'error_reason',
  HUB_MODE: 'hub.mode',
  HUB_VERIFY_TOKEN: 'hub.verify_token',
  HUB_CHALLENGE: 'hub.challenge',
} as const

export const COOKIE_NAME = {
  SESSION: 'ig_inbox_session',
  OAUTH_STATE: 'ig_inbox_oauth_state',
} as const

export const COOKIE_MAX_AGE_SECONDS = {
  SESSION: 60 * 60 * 24 * 30,
  OAUTH_STATE: 60 * 10,
} as const

export const INBOX_MODE = {
  DEMO: 'demo',
  LIVE: 'live',
} as const

export const SORT_DIRECTION = {
  NEWEST: 'newest',
  OLDEST: 'oldest',
} as const

export type SortDirection = (typeof SORT_DIRECTION)[keyof typeof SORT_DIRECTION]

export const MESSAGE_AUTHOR = {
  CUSTOMER: 'customer',
  ORGANIZER: 'organizer',
} as const

export const META = {
  GRAPH_BASE_URL: 'https://graph.facebook.com',
  OAUTH_BASE_URL: 'https://www.facebook.com',
  DEFAULT_GRAPH_API_VERSION: 'v27.0',
  OAUTH_PATH: 'dialog/oauth',
  TOKEN_PATH: 'oauth/access_token',
  API_FIELDS: {
    PAGE_ACCOUNTS: 'id,name,access_token,instagram_business_account{id,username,name,profile_picture_url}',
    MEDIA: 'id,caption,media_type,media_product_type,media_url,thumbnail_url,timestamp,permalink,comments_count',
    COMMENTS: 'id,text,username,timestamp,like_count,replies{id,text,username,timestamp}',
    CONVERSATIONS: 'id,updated_time,participants{id,username},messages.limit(20){id,message,from,to,created_time}',
  },
  SCOPE: [
    'pages_show_list',
    'pages_read_engagement',
    'pages_manage_metadata',
    'pages_messaging',
    'instagram_basic',
    'instagram_manage_comments',
    'instagram_manage_messages',
  ],
  MEDIA_PRODUCT_TYPE: {
    REELS: 'REELS',
  },
  MESSAGE_PLATFORM: 'instagram',
  WEBHOOK_SUBSCRIBE_MODE: 'subscribe',
  WEBHOOK_SIGNATURE_HEADER: 'x-hub-signature-256',
  WEBHOOK_SIGNATURE_PREFIX: 'sha256=',
} as const

export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  UNPROCESSABLE_ENTITY: 422,
  SERVICE_UNAVAILABLE: 503,
  BAD_GATEWAY: 502,
} as const

export const FORM_LIMIT = {
  REPLY_MIN_LENGTH: 1,
  REPLY_MAX_LENGTH: 1_000,
  IDENTIFIER_MAX_LENGTH: 160,
  MEDIA_LIMIT: 30,
  CONVERSATION_LIMIT: 50,
  COMMENT_LIMIT: 100,
} as const

export const ACCOUNT_ACCENT = ['#ff6b4a', '#745cff', '#1bb984', '#e5a300'] as const

export const NOTICE = {
  DEMO_CONNECTED: 'Demo workspace loaded. Add Meta variables to open the real authorization screen.',
  CONNECTED: 'Instagram Professional account connection completed.',
  OAUTH_CANCELLED: 'Instagram connection was cancelled.',
} as const

export const ERROR_MESSAGE = {
  INVALID_REQUEST: 'The request was invalid. Please check the reply and try again.',
  INVALID_ORIGIN: 'This request must originate from the inbox application.',
  INVALID_OAUTH_STATE: 'The Instagram connection could not be verified. Start the connection again.',
  META_CONFIGURATION: 'Meta configuration is incomplete. Check server environment variables.',
  META_REQUEST: 'Meta could not complete this request. Check the account permissions and try again.',
  NO_CONNECTED_ACCOUNT: 'This Instagram account is not connected in this session.',
  NO_MATCHING_CONVERSATION: 'The conversation is not available for this connected account.',
  NO_MATCHING_COMMENT: 'The comment is not available for this connected account.',
  WEBHOOK_CONFIGURATION: 'Webhook verification is not configured.',
  WEBHOOK_SIGNATURE: 'Webhook signature validation failed.',
} as const
