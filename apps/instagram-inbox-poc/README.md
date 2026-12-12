# Instagram Inbox Kit — POC

A standalone, deployable proof of concept for managing direct messages and Reel comments from connected **Instagram Professional** accounts. It is intentionally separate from TripCompare and can later be linked from any product.

## What it does

- Connects a Professional Instagram account through **Meta OAuth**—the organizer enters credentials only on Meta's screen; this app never collects or stores passwords.
- Presents multiple connected accounts in one dashboard.
- Selects the first connected account by default; switch account from the account dropdown.
- Lists Reels and selected-Reel comments newest first, with independent newest/oldest sort controls.
- Lists DM threads and sends manual replies.
- Lists the connected accounts' Reels, fetches comments, and posts public comment replies.
- Starts without credentials in polished **demo mode**, so the whole workflow can be reviewed locally.

It does **not** automate comments on arbitrary third-party Reels. The feature is for content owned by an account the organizer authorizes.

## Run it independently

From this directory:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3100](http://localhost:3100). With empty Meta credentials it opens in demo mode and the reply controls update the local UI.

The app is a self-contained npm workspace named `@travel/instagram-inbox-poc`. It has no imports from `apps/api`, `apps/web`, or `packages/shared`, so it can be copied into another repository and installed/deployed independently.

## Docker deployment

```bash
docker build -t instagram-inbox-poc apps/instagram-inbox-poc
docker run --rm -p 3000:3000 \
  -e APP_BASE_URL=https://inbox.example.com \
  -e META_APP_ID=your-meta-app-id \
  -e META_APP_SECRET=your-meta-app-secret \
  -e META_WEBHOOK_VERIFY_TOKEN=your-long-random-token \
  instagram-inbox-poc
```

Use a public HTTPS URL for a real Meta connection. Set `APP_BASE_URL` to that exact URL.

## Turn on a real Meta connection

1. Create a Meta developer app and configure the Instagram/Business messaging use case.
2. Add this exact redirect URI to the Meta app: `https://YOUR-DOMAIN/api/auth/instagram/callback`.
3. Add the public webhook endpoint `https://YOUR-DOMAIN/api/webhooks/instagram` and use `META_WEBHOOK_VERIFY_TOKEN` as the verification token.
4. Populate the server-only values in `.env.local`: `META_APP_ID`, `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`, and `APP_BASE_URL`.
5. Give the required permissions during OAuth. This POC requests page discovery, page metadata/engagement, Instagram basic data, message management, and comment management.
6. Test with Meta app roles in development; App Review and the appropriate access level are required before real customer accounts and conversations can be used.

Meta access is granted per organizer/account. Each organizer can connect more than one account. In the POC, live connection tokens are held only in server memory and are cleared on a restart.

## POC limitations before production

- Add first-party sign-in and tenant isolation before exposing it to multiple organizers.
- Store tokens encrypted at rest in Postgres or another managed data store; refresh/revoke them safely.
- Queue and audit all outgoing messages/replies, rate-limit writes, and surface Meta policy errors to the organizer.
- Reels are synced through the **Refresh** control. Meta's comment webhook documentation currently lists Reels as unsupported, so production should use scheduled polling for Reel comments.
- Webhook verification and HMAC validation are included, but the endpoint only acknowledges verified events. Connect it to the persistence/queue layer when implementing real-time synchronization.
- DMs must follow Meta's customer-initiated conversation and messaging-window rules.

## Integrating with TripCompare later

Keep this app deployed as a separate service. Add a `Social Inbox` button in the organizer dashboard that opens this service with a signed, short-lived organizer handoff token. The inbox service then owns Meta OAuth, account tokens, webhooks, and social data; TripCompare only receives approved lead/booking events through a narrowly scoped webhook or API.

## Useful commands

```bash
npm run type-check
npm run lint
npm run test
npm run build
```
