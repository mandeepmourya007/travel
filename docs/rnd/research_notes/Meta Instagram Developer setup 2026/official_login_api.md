# Meta Instagram Developer setup 2026

## Recommendation and login-option comparison

### Takeaway

Choose **Instagram API with Unified Login** for the organiser-inbox POC. Meta explicitly recommends it for new integrations and says new Instagram API features release only there; it supports the needed owned-media moderation and Instagram Direct workflow without requiring every connected Instagram account to have a Facebook Page. [Unified Login overview](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login) [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)

### Cited Findings

| Setup | Current fit for the POC | Login / API host / token | Account prerequisites |
| --- | --- | --- | --- |
| **Unified Login** | Meta’s recommended option for **new** integrations; supports comment moderation and messaging. [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview) | Facebook Login for Business; clients may authenticate with Instagram or Facebook. OAuth opens at `https://www.facebook.com/dialog/oauth`; API calls use `https://graph.facebook.com`; the result is a Business Integration System User Access Token (SUAT). [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started) [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication) | Instagram **Professional** account (Business or Creator) plus a business portfolio. A Facebook Page is **not** required. [Unified Login overview](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login) [Eligibility](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/eligibility-and-troubleshooting) |
| **Instagram Login** | Supported, but Meta identifies it as the setup for **existing Instagram Login integrations**, not the recommended choice for a new app. [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview) | Business Login for Instagram: authorization code at `https://www.instagram.com/oauth/authorize`; exchange at `https://api.instagram.com/oauth/access_token`; API/long-lived-token host `https://graph.instagram.com`. It yields an Instagram User token. [Business Login for Instagram](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login) | Professional account; no Page requirement. [Instagram Login overview](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login) |
| **Facebook Login** | A Page-linked legacy path. It still supports comment moderation; Direct messaging is routed through Messenger Platform. It is a poorer onboarding fit when organisers do not already maintain linked Pages. [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview) | Facebook Login for Business via `https://www.facebook.com/dialog/oauth`, API host `https://graph.facebook.com`, with Facebook User/Page tokens. Meta’s manual onboarding guide documents `response_type=token`; use the dashboard-managed configuration rather than introducing this flow in a new POC. [Facebook Login for Business — Instagram API](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-facebook-login/business-login-for-instagram) | Professional account **linked to a Facebook Page**; the authorising person needs the relevant Page tasks. [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview) |

- Unified Login takes a configuration (`config_id`) that defines the permissions and assets. Its token belongs to the client business portfolio, rather than the person who completed login; a single token covers all assets the client shared in that portfolio. This is materially useful for a multi-account organiser inbox. [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication) [Business onboarding](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/business-onboarding)
- The minimal Unified configuration for this POC is `instagram_basic` (read profile/media), `instagram_manage_comments` (read/reply/moderate comments), and `instagram_manage_messages` (send/receive DMs). Do not retain the default ads assets/permissions merely because the dashboard’s starter configuration includes them. [Unified permissions](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions) [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started)
- The analogous Instagram Login scopes are `instagram_business_basic`, `instagram_business_manage_comments`, and `instagram_business_manage_messages`. Facebook Login uses `instagram_basic`, `instagram_manage_comments`, and `instagram_manage_messages`, plus Page permissions where required; for example, its comment-webhook requirements include `pages_manage_metadata` and `pages_read_engagement` or `pages_show_list`. [Business Login for Instagram](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login) [Webhook field matrix](https://developers.facebook.com/documentation/instagram-platform/webhooks/fields)
- Standard Access is enough to test accounts held by people with an app role. Connecting real organisers who do not have such a role requires Advanced Access for every requested permission, App Review, Live mode, and business verification for production access. [Unified permissions](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions) [Webhook setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup)

### Inferences

- Unified Login produces the cleanest tenancy model: store one connection per client business portfolio, then store every Instagram professional account returned for that connection. An organiser with accounts in different portfolios must complete separate connections, because the token is scoped to the selected portfolio. [Business onboarding](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/business-onboarding)
- Do not build new onboarding around Instagram Login solely because it has a simpler Instagram-only OAuth URL. The official comparison makes it an existing-integration path, whereas Unified Login is the forward path. [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)

### Gaps

- Meta’s documentation does not identify a retirement date for Instagram Login or Facebook Login; it says to follow the changelog. The recommendation above is about current support and feature direction, not a declared shutdown date. [Unified migration guide](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/migration)

## Exact Unified Login setup, callback, and testing

### Takeaway

Set up a business-owned Meta app with the **Manage messaging & content on Instagram** use case, create an **API setup with Unified login** configuration containing only the three POC permissions, and use its `config_id` in a server-side authorization-code flow. Unified Login uses a configuration, not a free-form `scope` parameter in the login URL. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started)

### Cited Findings

- Dashboard prerequisites: the Meta app must be owned by a business portfolio, use Facebook Login for Business, have an HTTPS redirect URL under the app’s control, and have an HTTPS webhook endpoint. In the App Dashboard: **Use cases → Manage messaging & content on Instagram → Customize → API setup with Unified login**. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started)
- Create a configuration, remove unneeded ads/content-publishing access, retain `instagram_basic`, `instagram_manage_comments`, and `instagram_manage_messages`, then save the exact HTTPS redirect URL. The dashboard supplies the `config_id` and Login URL. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started) [Unified permissions](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions)
- The exact Unified Login authorization pattern is:

  ```text
  https://www.facebook.com/dialog/oauth
    ?client_id=<META_APP_ID>
    &config_id=<CONFIG_ID>
    &redirect_uri=<EXACT_SAVED_HTTPS_REDIRECT_URI>
    &response_type=code
    &display=popup                 # optional
    &prompt=login                  # optional; exposes both Facebook and Instagram choices
  ```

  `client_id`, `config_id`, `redirect_uri`, and `response_type=code` are required. The redirect URI must exactly match the URI saved on the configuration. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started)
- On callback, validate OAuth `state` if the application added one, then exchange the one-time code **server-side** (never expose the Meta app secret) with:

  ```text
  GET https://graph.facebook.com/v27.0/oauth/access_token
    ?client_id=<META_APP_ID>
    &client_secret=<META_APP_SECRET>
    &code=<CODE>
  ```

  This returns a SUAT. Store it server-side together with the client business ID, `config_id`, and connected Instagram account IDs. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started) [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication)
- After token exchange, call `GET https://graph.facebook.com/v27.0/me?fields=client_business_id` and `GET https://graph.facebook.com/v27.0/me/assigned_instagram_accounts?fields=id,username`. `/me` is the business integration system user, not the Instagram account; use each returned Instagram professional account ID in subsequent request paths. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started) [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication)
- Configure a webhook callback and verify token in **Configure webhooks** on the Unified Login tab, select `comments` and `messages` (and optionally `messaging_seen`, `message_reactions`, etc.), then subscribe each connected account:

  ```text
  POST https://graph.facebook.com/v27.0/<INSTAGRAM_ACCOUNT_ID>/subscribed_apps
    subscribed_fields=comments,messages
    access_token=<SUAT>
  ```

  App-level field selection and each-account subscription are both required. [Webhook setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) [Webhook field matrix](https://developers.facebook.com/documentation/instagram-platform/webhooks/fields)
- The webhook endpoint must be public HTTPS with a valid CA-issued certificate (not self-signed). On verification, compare `hub.verify_token` then return `hub.challenge`; on notifications, verify the raw-body HMAC-SHA256 in `X-Hub-Signature-256` with the app secret, acknowledge `200`, and deduplicate retries. [Webhook setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup)
- For Unified Login development, **test users are not supported**. Add an Instagram Professional account as an **Instagram Tester**, accept the invite in Instagram web at **Settings → Website permissions → Apps and websites → Tester Invites**, generate a token, and exercise the real login button; the official test checklist includes both sign-in choices, selected assets, code exchange, and a webhook notification. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started)
- A connected account must be Professional (Business or Creator), belong to the selected business portfolio, and have **Allow access to messages** enabled for DM calls. A personal account generates the documented account-type access error. [Eligibility](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/eligibility-and-troubleshooting) [Business onboarding](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/business-onboarding)

### Inferences

- Implement the POC connection flow as: configuration-based login → code exchange → enumerate `assigned_instagram_accounts` → persist portfolio/account/token mapping → subscribe every returned account to webhooks. This supports a client sharing multiple organiser accounts in one consent flow. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started)
- Use `prompt=login` in the POC so a browser session already authenticated with Facebook does not hide the Instagram-authentication choice; this makes multi-client onboarding less surprising. [Unified Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started) [Business onboarding](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/business-onboarding)

### Gaps

- Token lifetime is selected when creating the Unified configuration; the official guide does not prescribe one setting for an inbox. The POC must record the configured expiry and implement the Business Integration System User Access Token Management API/reconnect path before real-client use. [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication)

## POC actions, limits, and webhook risk

### Takeaway

Unified Login permits the core POC actions: list an owned professional account’s media (including the account’s Reels), read and reply to comments on owned media, and receive/read/reply to Instagram Direct conversations. Design DM state around webhooks plus persistence, and do not make Reel comment webhooks the only ingestion route until verified against the exact production configuration. [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview) [Comment moderation](https://developers.facebook.com/documentation/instagram-platform/comment-moderation)

### Cited Findings

- **Owned Reels/media:** Meta’s media edge is `GET /<IG_ID>/media`; for Unified Login call it on `https://graph.facebook.com/v27.0/<INSTAGRAM_ACCOUNT_ID>/media` with the SUAT. Meta documents media listing for Instagram Login and states Unified uses the same Graph host/request-account model with the explicit Instagram professional account ID. [Instagram Login get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started) [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication)
- **Comments:** `GET /<IG_MEDIA_ID>/comments` returns comments on an app user’s published media; `GET /<IG_COMMENT_ID>/replies` reads replies; `POST /<IG_COMMENT_ID>/replies` with `message` posts a reply. For Unified Login these calls use `graph.facebook.com` and require `instagram_basic` plus `instagram_manage_comments`. [Comment moderation](https://developers.facebook.com/documentation/instagram-platform/comment-moderation)
- **DM reading:** the Conversations API lists conversations at `GET /<IG_ID>/conversations`, reads a conversation with `GET /<CONVERSATION_ID>?fields=messages`, and reads a message by its ID. For the Instagram Login variant Meta documents that only the 20 most recent messages can be retrieved in detail and Request-folder threads inactive for 30 days are not returned; persist webhook events rather than treating a later pull as a complete archive. [Conversations API](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/conversations-api)
- **DM replies:** Instagram messaging sends via `POST /<IG_ID>/messages` with `recipient.id` set to the Instagram-scoped sender ID and `message` content. Under Unified Login use the explicit Instagram professional account ID, SUAT, and `graph.facebook.com`; the account must have `instagram_manage_messages`. [Instagram messaging API](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) [Unified permissions](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions) [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication)
- DMs are **reply-only**: the Instagram user must initiate contact. The normal window is 24 hours; a conversation initiated by a person’s first Click-to-Direct-ad message may last up to 7 days. Group messages are unsupported. [Instagram messaging API](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api) [Platform overview](https://developers.facebook.com/documentation/instagram-platform/overview)
- Subscribe to `comments` for moderation and `messages` for Direct; Unified requires `instagram_manage_comments` and `instagram_manage_messages`, respectively. [Webhook field matrix](https://developers.facebook.com/documentation/instagram-platform/webhooks/fields)
- **Reel comment webhook caveat:** Meta’s current general **Webhooks for Instagram** page explicitly says “Reels are not supported,” while the newer Instagram Platform webhook-setup/field pages document Unified Login `comments` subscriptions without an express Reel exclusion, and the webhook reference exposes `media_product_type`. These official pages do not unambiguously reconcile the behavior for Unified Login. [Webhooks for Instagram](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram/) [Webhook setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) [Webhook field matrix](https://developers.facebook.com/documentation/instagram-platform/webhooks/fields) [Webhook reference](https://developers.facebook.com/docs/graph-api/webhooks/reference/instagram)
- Comment/webhook constraints that are clear in the newer Platform guide: Advanced Access is required for `comments`/`live_comments`; the media-owning account must be public for comment/mention notifications; live-comment notifications stop when the broadcast ends; and webhook events can be batched and retried for up to 36 hours. [Webhook setup](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup)

### Inferences

- Build the inbox with webhook-driven DMs and comments, durable event IDs/deduplication, and an initial/reconciliation pull. Add a periodic `/<IG_MEDIA_ID>/comments` poll for each tracked Reel until a real Unified Login test proves its `comments` webhook coverage. This is the safe response to Meta’s unreconciled documentation rather than a claim that all Reel-comment notifications will arrive. [Comment moderation](https://developers.facebook.com/documentation/instagram-platform/comment-moderation) [Webhooks for Instagram](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram/)
- For a POC, do not request `instagram_content_publish`, ads, insights, or Page permissions: none is needed to list owned media, reply to public comments, or reply to initiated DMs. [Unified permissions](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/permissions) [Comment moderation](https://developers.facebook.com/documentation/instagram-platform/comment-moderation)

### Gaps

- The detailed Conversations and Send API pages retrieved are written under Instagram Login, whereas the Unified Login documentation establishes the different host, token, and explicit account-ID model. Before relying on edge-case messaging behavior (for example, conversation routing or a specific attachment type), validate the exact Unified Login request in the dashboard test account. [Authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication) [Instagram messaging API](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api)
- Meta’s conflicting official webhook statements leave Reel-comment real-time delivery unresolved. The POC acceptance test should post a comment on a test Reel, wait for the `comments` event, then compare it with `GET /<IG_MEDIA_ID>/comments` before treating webhooks as authoritative. [Webhooks for Instagram](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram/) [Comment moderation](https://developers.facebook.com/documentation/instagram-platform/comment-moderation)
