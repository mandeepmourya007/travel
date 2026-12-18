import { SeverityNumber, type Logger } from '@opentelemetry/api-logs'
import { BatchLogRecordProcessor, LoggerProvider } from '@opentelemetry/sdk-logs'
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http'
import { resourceFromAttributes } from '@opentelemetry/resources'

/**
 * Dedicated PostHog log exporter (server runtime only).
 *
 * Only lines emitted through `postHogLogger` below are sent to PostHog Logs.
 * The app's existing loggers (console, Sentry) are deliberately NOT attached.
 * To route more logs here, call `postHogLogger()?.emit(...)` where you want them.
 *
 * The logger comes from the LoggerProvider built here, not from the global
 * `logs` API, so it works regardless of OpenTelemetry version differences.
 */

const SERVICE_NAME = 'travel-web'

let provider: LoggerProvider | null | undefined
let logger: Logger | null = null

function init(): void {
  if (provider !== undefined) return

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, '')

  if (!token || !host) {
    provider = null
    if (process.env.NODE_ENV !== 'production') {
      const missing = !token ? 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN' : 'NEXT_PUBLIC_POSTHOG_HOST'
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      )
    }
    return
  }

  try {
    provider = new LoggerProvider({
      resource: resourceFromAttributes({
        'service.name': SERVICE_NAME,
        'deployment.environment': process.env.NODE_ENV ?? 'development',
      }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: `${host}/i/v1/logs`,
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }),
        }),
      ],
    })
    logger = provider.getLogger(SERVICE_NAME)

    // Flush only at shutdown, with a bounded wait. Never block boot or requests.
    const flush = () => {
      void provider?.shutdown().catch(() => {})
    }
    process.once('beforeExit', flush)
    process.once('SIGTERM', flush)
  } catch {
    provider = null
    logger = null
  }
}

type Attributes = Record<string, string | number | boolean>

/** Emit an INFO line to PostHog Logs. Never throws, never awaits delivery. */
export function logInfo(body: string, attributes?: Attributes): void {
  try {
    init()
    logger?.emit({ body, severityNumber: SeverityNumber.INFO, severityText: 'INFO', attributes })
  } catch {
    // logging must never affect the app
  }
}

/** Emit an ERROR line to PostHog Logs. Never throws, never awaits delivery. */
export function logError(body: string, attributes?: Attributes): void {
  try {
    init()
    logger?.emit({ body, severityNumber: SeverityNumber.ERROR, severityText: 'ERROR', attributes })
  } catch {
    // logging must never affect the app
  }
}
