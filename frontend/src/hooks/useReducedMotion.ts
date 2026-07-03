/**
 * Hook for respecting user's reduced motion preferences.
 */

import { useEffect, useState } from 'react'

export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handleChange = () => {
      setPrefersReducedMotion(mediaQuery.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  return prefersReducedMotion
}

/**
 * Get animation config based on reduced motion preference
 */
export function useAnimationConfig(
  normalConfig: any,
  reducedConfig: any = {}
) {
  const prefersReducedMotion = useReducedMotion()

  return prefersReducedMotion ? reducedConfig : normalConfig
}

/**
 * Get transition duration based on reduced motion
 */
export function useTransitionDuration(
  normalDuration: number,
  reducedDuration: number = 0
) {
  const prefersReducedMotion = useReducedMotion()
  return prefersReducedMotion ? reducedDuration : normalDuration
}
