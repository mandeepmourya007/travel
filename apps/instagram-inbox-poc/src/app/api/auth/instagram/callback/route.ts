import { NextResponse } from 'next/server'

import { APP_ROUTE, COOKIE_MAX_AGE_SECONDS, COOKIE_NAME, ERROR_MESSAGE, NOTICE, QUERY_KEY } from '@/lib/constants'
import { connectProfessionalAccounts, exchangeAuthorizationCode } from '@/lib/instagram-service'
import { cookieOptions, createSessionId, isSafeEqual, readOAuthState, readSessionId } from '@/lib/session'

export async function GET(request: Request) {
  const home = new URL(APP_ROUTE.HOME, request.url)
  const search = new URL(request.url).searchParams
  const returnedState = search.get(QUERY_KEY.STATE)
  const storedState = readOAuthState(request)
  const code = search.get(QUERY_KEY.CODE)

  if (!returnedState || !storedState || !isSafeEqual(returnedState, storedState) || !code) {
    home.searchParams.set(QUERY_KEY.ERROR, ERROR_MESSAGE.INVALID_OAUTH_STATE)
    return NextResponse.redirect(home)
  }

  try {
    const sessionId = readSessionId(request) ?? createSessionId()
    const accessToken = await exchangeAuthorizationCode(code)
    const connectedCount = await connectProfessionalAccounts(sessionId, accessToken)
    home.searchParams.set(QUERY_KEY.NOTICE, connectedCount > 0 ? NOTICE.CONNECTED : ERROR_MESSAGE.NO_CONNECTED_ACCOUNT)
    const response = NextResponse.redirect(home)
    response.cookies.set(COOKIE_NAME.SESSION, sessionId, cookieOptions(COOKIE_MAX_AGE_SECONDS.SESSION))
    response.cookies.delete(COOKIE_NAME.OAUTH_STATE)
    return response
  } catch {
    home.searchParams.set(QUERY_KEY.ERROR, ERROR_MESSAGE.META_REQUEST)
    const response = NextResponse.redirect(home)
    response.cookies.delete(COOKIE_NAME.OAUTH_STATE)
    return response
  }
}
