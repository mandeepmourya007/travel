// ── Next.js Instrumentation Hook ─────────────────────
// Next.js 15 loads this file once at server startup (Node & Edge).
// It registers the Sentry server/edge configs so error and trace
// capture is active for all Server Components and Route Handlers.
// ─────────────────────────────────────────────────────
import * as Sentry from '@sentry/nextjs'

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('../sentry.server.config')

    // PostHog Logs: one startup line. Fire-and-forget; never delays boot.
    void import('@/lib/posthog-logger')
      .then(({ logInfo }) => logInfo('web_server_started', { runtime: 'nodejs' }))
      .catch(() => {})
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('../sentry.edge.config')
  }
}

// Captures errors thrown by Server Components, middleware, and Route Handlers.
// Requires Next.js 15+ and @sentry/nextjs >= 8.28.0.
export const onRequestError: typeof Sentry.captureRequestError = (error, request, context) => {
  Sentry.captureRequestError(error, request, context)

  // PostHog Logs: route + error class only (no message, headers or request data).
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    void import('@/lib/posthog-logger')
      .then(({ logError }) =>
        logError('server_request_error', {
          route: context.routePath,
          route_type: context.routeType,
          router_kind: context.routerKind,
          error_name: error instanceof Error ? error.name : 'UnknownError',
        }),
      )
      .catch(() => {})
  }
}
