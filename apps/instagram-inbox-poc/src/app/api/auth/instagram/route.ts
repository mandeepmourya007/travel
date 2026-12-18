import { NextResponse } from 'next/server'

import { APP_ROUTE, COOKIE_MAX_AGE_SECONDS, COOKIE_NAME, ERROR_MESSAGE, NOTICE, QUERY_KEY } from '@/lib/constants'
import { createAuthorizationUrl, isDemoMode } from '@/lib/instagram-service'
import { cookieOptions, createOAuthState, createSessionId, readSessionId } from '@/lib/session'

export async function GET(request: Request) {
  const home = new URL(APP_ROUTE.HOME, request.url)
  if (isDemoMode()) {
    home.searchParams.set('notice', NOTICE.DEMO_CONNECTED)
    return NextResponse.redirect(home)
  }

  try {
    const state = createOAuthState()
    const response = NextResponse.redirect(createAuthorizationUrl(state))
    response.cookies.set(COOKIE_NAME.OAUTH_STATE, state, cookieOptions(COOKIE_MAX_AGE_SECONDS.OAUTH_STATE))
    if (!readSessionId(request)) {
      response.cookies.set(COOKIE_NAME.SESSION, createSessionId(), cookieOptions(COOKIE_MAX_AGE_SECONDS.SESSION))
    }
    return response
  } catch {
    home.searchParams.set(QUERY_KEY.ERROR, ERROR_MESSAGE.META_CONFIGURATION)
    return NextResponse.redirect(home)
  }
}
