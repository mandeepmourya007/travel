// ── Sentry — Browser / Client Instrumentation ─────────
// Next.js 15+ loads this file for client-side initialisation.
// Replaces the legacy sentry.client.config.ts pattern.
// Captures:
//   • Unhandled JS errors and unhandled promise rejections
//   • Web-vitals (LCP, FCP, CLS, TTFB, INP) as performance spans
//   • Every fetch / XHR call (incl. axios API calls) — duration shown in trace
//   • Distributed traces: injects sentry-trace + baggage headers so FE and
//     BE transactions are linked into one FE→BE→DB waterfall in Sentry
// ─────────────────────────────────────────────────────
import * as Sentry from '@sentry/nextjs'
import posthog from 'posthog-js'

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN

if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NODE_ENV,

    // Sample 20% of page-views/navigations for tracing.
    // Raise to 1.0 locally (NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE=1) to test.
    tracesSampleRate: Number(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE) || 0.2,

    integrations: [
      Sentry.browserTracingIntegration(),
    ],

    // Propagate Sentry trace headers to the API so FE and BE spans are linked.
    // Covers both the public API URL (browser) and localhost (dev).
    tracePropagationTargets: [
      'localhost',
      process.env.NEXT_PUBLIC_API_URL ?? '',
    ].filter(Boolean),
  })
}

// ── PostHog — Browser analytics ───────────────────────
// Runs once for its side effects; other client code imports `posthog` from 'posthog-js'.
// A missing token leaves PostHog uninitialised rather than passing an empty key.
const POSTHOG_TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()

if (POSTHOG_TOKEN) {
  posthog.init(POSTHOG_TOKEN, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    ui_host: process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes('eu.')
      ? 'https://eu.posthog.com'
      : 'https://us.posthog.com',
    defaults: '2026-08-30',
    // Capture unhandled exceptions for Error Tracking
    capture_exceptions: true,
    debug: process.env.NODE_ENV === 'development',
  })
} else if (process.env.NODE_ENV === 'development') {
  console.error(
    'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured',
  )
}

// Navigation instrumentation for the App Router (Next.js 15+).
// `captureRouterTransitionStart` is not exported by @sentry/nextjs@10.60.0; it will be
// added in a future Sentry release. The defensive cast + undefined union keeps the export
// valid today and forwards the real function transparently once the SDK ships it.
// TODO: replace with a proper import once @sentry/nextjs exports it and drop the cast.
export const onRouterTransitionStart = (Sentry as Record<string, unknown>).captureRouterTransitionStart as
  ((...args: unknown[]) => void) | undefined
