'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, Suspense, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { GoogleOAuthProvider } from '@react-oauth/google'
import posthog from 'posthog-js'
import { useAuthStore } from '@/store/auth.store'
import { setAppRouter } from '@/lib/app-router'
import { CompareQueueProvider } from '@/hooks/use-compare-queue'
import { GlobalCompareBar } from '@/components/trips/global-compare-bar'
import { ToastProvider } from '@/components/shared/toast'
import { RouteProgress } from '@/components/shared/route-progress'
import { FullScreenLoader } from '@/components/shared/full-screen-loader'
import { DismissLoader } from '@/components/shared/dismiss-loader'
import { SocketConnector } from '@/components/shared/socket-connector'
import { ServerDownBanner } from '@/components/shared/server-down-banner'
import { ChunkErrorReload } from '@/components/shared/chunk-error-reload'

const ReactQueryDevtools = dynamic(
  () => import('@tanstack/react-query-devtools').then((mod) => ({ default: mod.ReactQueryDevtools })),
  { ssr: false },
)

/**
 * Keeps PostHog's identity in step with the auth store — the single boundary every
 * login path (phone/email OTP, Google, password, signup, rehydrate on refresh) and
 * every logout / forced session clear passes through. Identifies by the stable user id
 * (never email/phone); PII goes on the person. Resets only on the identified → signed-out
 * transition, so an anonymous page load never discards its anonymous id.
 */
function PostHogIdentity() {
  useEffect(() => {
    let identifiedId: string | null = null
    let identifiedProps = ''

    const sync = (state: ReturnType<typeof useAuthStore.getState>) => {
      if (!posthog.__loaded) return
      const user = state.isAuthenticated ? state.user : null
      if (!user?.id) {
        if (identifiedId) {
          posthog.reset()
          identifiedId = null
          identifiedProps = ''
        }
        return
      }
      const props: Record<string, string | boolean | undefined> = {
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        email_verified: user.emailVerified,
        phone_verified: user.phoneVerified,
      }
      const signature = JSON.stringify(props)
      if (identifiedId === user.id && identifiedProps === signature) return
      // Switching directly between accounts: start clean before identifying the new one.
      if (identifiedId && identifiedId !== user.id) posthog.reset()
      const defined = Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined))
      posthog.identify(user.id, defined)
      identifiedId = user.id
      identifiedProps = signature
    }

    sync(useAuthStore.getState())
    return useAuthStore.subscribe(sync)
  }, [])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  useEffect(() => { setAppRouter(router) }, [router])

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => {
              if ((error as { status?: number }).status === 404) return false
              return failureCount < 2
            },
          },
          mutations: {
            retry: false,
          },
        },
      }),
  )

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

  const content = (
    <QueryClientProvider client={queryClient}>
      {/* ToastProvider wraps SocketConnector + CompareQueueProvider so both can show toasts */}
      <ToastProvider>
        <ChunkErrorReload />
        <PostHogIdentity />
        <ServerDownBanner />
        <SocketConnector />
        <FullScreenLoader />
        <DismissLoader />
        <Suspense fallback={null}>
          <RouteProgress />
        </Suspense>
        <CompareQueueProvider>
          {children}
          <GlobalCompareBar />
        </CompareQueueProvider>
      </ToastProvider>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  )

  if (googleClientId) {
    return (
      <GoogleOAuthProvider clientId={googleClientId}>
        {content}
      </GoogleOAuthProvider>
    )
  }

  return content
}
