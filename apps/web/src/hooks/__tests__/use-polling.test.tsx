import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { server } from '@/test/mocks/server'
import { API_BASE_URL as API } from '@/test/test-constants'
import { chatKeys, vehicleKeys } from '@/lib/query-keys'

vi.mock('@/store/auth.store', () => {
  const state = { accessToken: 'test-jwt', user: null }
  const useAuthStore = (selector?: (value: typeof state) => unknown) =>
    selector ? selector(state) : state
  useAuthStore.getState = () => state
  return { useAuthStore }
})

import { useUnreadCount } from '../use-chat'
import { useSeatMap } from '../use-vehicle'

const TRIP_ID = 'trip-polling'

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })
}

function makeWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

type PollingOptions = {
  enabled?: boolean
  refetchInterval?: number | false
  refetchIntervalInBackground?: boolean
}

function getPollingOptions(query: { options: unknown } | undefined) {
  return query?.options as unknown as PollingOptions | undefined
}

describe('frontend polling lifecycle', () => {
  beforeEach(() => {
    server.resetHandlers()
  })

  it('does not fetch or configure polling when chat unread polling is disabled', async () => {
    let calls = 0
    server.use(
      http.get(`${API}/chat/unread-count`, () => {
        calls += 1
        return HttpResponse.json({ success: true, data: { totalUnread: 2 } })
      }),
    )
    const queryClient = makeQueryClient()

    renderHook(() => useUnreadCount(false), { wrapper: makeWrapper(queryClient) })

    await new Promise((resolve) => setTimeout(resolve, 0))

    const query = queryClient.getQueryCache().find({ queryKey: chatKeys.unreadCount() })
    const options = getPollingOptions(query)
    expect(calls).toBe(0)
    expect(options?.enabled).toBe(false)
    expect(options?.refetchInterval).toBe(false)
  })

  it('stops chat unread polling when its page observer unmounts', async () => {
    server.use(
      http.get(`${API}/chat/unread-count`, () =>
        HttpResponse.json({ success: true, data: { totalUnread: 2 } }),
      ),
    )
    const queryClient = makeQueryClient()
    const { unmount } = renderHook(() => useUnreadCount(), {
      wrapper: makeWrapper(queryClient),
    })
    const query = queryClient.getQueryCache().find({ queryKey: chatKeys.unreadCount() })
    const options = getPollingOptions(query)

    await waitFor(() => expect(query?.getObserversCount()).toBe(1))
    expect(options?.refetchInterval).not.toBe(false)

    unmount()

    expect(query?.getObserversCount()).toBe(0)
  })

  it('keeps vehicle polling opt-in and stops it when the seat picker unmounts', async () => {
    server.use(
      http.get(`${API}/trips/${TRIP_ID}/seats`, () =>
        HttpResponse.json({ success: true, data: { vehicles: [] } }),
      ),
    )
    const queryClient = makeQueryClient()

    const preview = renderHook(() => useSeatMap(TRIP_ID), {
      wrapper: makeWrapper(queryClient),
    })
    const previewQuery = queryClient.getQueryCache().find({ queryKey: vehicleKeys.seatMap(TRIP_ID) })
    const previewOptions = getPollingOptions(previewQuery)

    await waitFor(() => expect(preview.result.current.isSuccess).toBe(true))
    expect(previewOptions?.refetchInterval).toBe(false)
    preview.unmount()

    const picker = renderHook(() => useSeatMap(TRIP_ID, { poll: true }), {
      wrapper: makeWrapper(queryClient),
    })
    const pickerQuery = queryClient.getQueryCache().find({ queryKey: vehicleKeys.seatMap(TRIP_ID) })
    const pickerOptions = getPollingOptions(pickerQuery)

    await waitFor(() => expect(pickerQuery?.getObserversCount()).toBe(1))
    expect(pickerOptions?.refetchInterval).not.toBe(false)
    expect(pickerOptions?.refetchIntervalInBackground).toBe(false)

    picker.unmount()

    expect(pickerQuery?.getObserversCount()).toBe(0)
  })
})
