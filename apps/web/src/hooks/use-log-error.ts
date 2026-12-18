'use client'

import { useEffect } from 'react'
import posthog from 'posthog-js'
import { feLogger } from '@/lib/logger'

/** Logs an error once when a route error boundary catches. */
export function useLogError(error: Error & { digest?: string }) {
  useEffect(() => {
    // Error boundaries swallow the error, so global autocapture never sees it — forward it to PostHog.
    // No-op when PostHog was not initialised (missing token).
    if (posthog.__loaded) {
      posthog.captureException(error, { digest: error.digest })
    }
    feLogger.error('Unhandled route error', {
      message: error.message,
      digest: error.digest,
      pathname: typeof window !== 'undefined' ? window.location.pathname : undefined,
    })
  }, [error])
}
