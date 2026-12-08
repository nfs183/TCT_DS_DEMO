// The appointment booked in the prototype. Kept in memory only: a reload forgets it.
import { useSyncExternalStore } from 'react'

export type Booking = { date: string; time: string; garage: string }

let current: Booking | null = null
const listeners = new Set<() => void>()

export function saveBooking(booking: Booking) {
  current = booking
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useBooking = () => useSyncExternalStore(subscribe, () => current)
