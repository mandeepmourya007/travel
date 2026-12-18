import { randomBytes, timingSafeEqual } from 'node:crypto'

import { COOKIE_MAX_AGE_SECONDS, COOKIE_NAME } from '@/lib/constants'

export function createSessionId(): string {
  return randomBytes(32).toString('base64url')
}

export function createOAuthState(): string {
  return randomBytes(32).toString('base64url')
}

export function readSessionId(request: Request): string | undefined {
  return request.headers
    .get('cookie')
    ?.split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${COOKIE_NAME.SESSION}=`))
    ?.slice(COOKIE_NAME.SESSION.length + 1)
}

export function readOAuthState(request: Request): string | undefined {
  return request.headers
    .get('cookie')
    ?.split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${COOKIE_NAME.OAUTH_STATE}=`))
    ?.slice(COOKIE_NAME.OAUTH_STATE.length + 1)
}

export function isSafeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)

  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  }
}

export const sessionCookieOptions = () => cookieOptions(COOKIE_MAX_AGE_SECONDS.SESSION)
export const oauthStateCookieOptions = () => cookieOptions(COOKIE_MAX_AGE_SECONDS.OAUTH_STATE)
