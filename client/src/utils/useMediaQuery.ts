import { useSyncExternalStore } from 'react'

/** Subscribe to viewport changes, including device rotation and browser resize. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    listener => {
      const media = window.matchMedia(query)
      media.addEventListener('change', listener)
      return () => media.removeEventListener('change', listener)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}
