import { useMutation } from '@tanstack/react-query'
import posthog from 'posthog-js'
import { apiClient } from '@/lib/api-client'
import type { CreateBookingResponse } from '@shared/types/payment.types'

interface CreateBookingInput {
  tripId: string
  pickupPointId?: string
  dropPointId?: string
  numTravelers: number
  // [TravelerDetail] travelers: {
  // [TravelerDetail]   name: string
  // [TravelerDetail]   phone: string
  // [TravelerDetail]   age: number
  // [TravelerDetail]   gender: 'MALE' | 'FEMALE' | 'OTHER'
  // [TravelerDetail]   isPrimary: boolean
  // [TravelerDetail]   emergencyContactName?: string
  // [TravelerDetail]   emergencyContactPhone?: string
  // [TravelerDetail] }[]
  seatIds?: string[]
  /** Reseller feature — opaque sublink token only, never a price. Server resolves markup from this (or a prior SublinkAttribution) at booking time. */
  sublinkToken?: string
}

/**
 * Creates a booking and returns Razorpay order details for checkout.
 *
 * POST /bookings → CreateBookingResponse
 * Error handling: callers use mutateAsync and handle errors (including CONFLICT) in their own catch block.
 */
export function useCreateBooking() {
  return useMutation({
    mutationFn: async (input: CreateBookingInput) => {
      const res = await apiClient.post<{ success: true; data: CreateBookingResponse }>(
        '/bookings',
        input,
      )
      return res.data.data
    },
    onSuccess: (data, variables) => {
      posthog.capture('booking_created', {
        trip_id: variables.tripId,
        booking_id: data.bookingId,
        num_travelers: variables.numTravelers,
        amount_inr: data.amountInRupees,
        payment_provider: data.provider,
        has_seat_selection: !!variables.seatIds?.length,
        has_reseller_link: !!variables.sublinkToken,
      })
    },
  })
}
