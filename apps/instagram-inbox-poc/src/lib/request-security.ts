import { ERROR_MESSAGE } from '@/lib/constants'

export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get('origin')
  const configuredOrigin = process.env.APP_BASE_URL
    ? new URL(process.env.APP_BASE_URL).origin
    : new URL(request.url).origin

  if (!origin || origin !== configuredOrigin) {
    throw new Error(ERROR_MESSAGE.INVALID_ORIGIN)
  }
}
