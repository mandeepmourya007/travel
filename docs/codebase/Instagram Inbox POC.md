---
title: Instagram Inbox POC
created: 2026-12-12
type: reference
tags:
  - codebase/poc
  - instagram
  - organizer
---

# Instagram Inbox POC

Standalone app at `apps/instagram-inbox-poc`, intentionally isolated from the TripCompare API, web app, and shared package. It can be deployed by itself and later integrated through a short-lived organizer handoff token plus a narrow lead/event API.

## Scope

- Meta OAuth only: no organizer Instagram passwords are collected or stored.
- Multiple authorized Professional accounts, a first-account-by-default dropdown, manual DM replies, a connected-account Reel list, and public comment replies. Reels and selected-Reel comments each have independent newest/oldest filters (newest is the default).
- Demo mode when no Meta app credentials exist.
- Meta webhook verification and HMAC signature validation; the POC does not persist webhook events.

> [!warning]
> This POC does not offer comments on arbitrary third-party Reels. It only manages media belonging to connected Professional accounts. Reel comments must be refreshed/polled because Meta's current comment-webhook documentation lists Reels as unsupported.

## Deployment and production boundary

The app has a separate `package.json`, `.env.example`, `Dockerfile`, and README. It uses memory-only account/token state to keep the POC dependency-light; production requires tenant authentication, encrypted persistent tokens, a durable queue, scheduled Reel comment synchronization, rate limits, and audit history.

Related: [[Codebase Overview]] · [[Product Domain]]
