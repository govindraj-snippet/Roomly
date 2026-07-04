/**
 * Custom hook for scroll-triggered animations using Intersection Observer.
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { useInView } from 'react-intersection-observer'
import { useReducedMotion } from 'framer-motion'
import { Variants } from 'framer-motion'

interface UseScrollAnimationOptions {
  threshold?: number
  triggerOnce?: boolean
  rootMargin?: string
}

interface UseScrollAnimationReturn {
  ref: (node?: Element | null) => void
  inView: boolean
  hasAnimated: boolean
  controls: any
}

/**
 * Hook for scroll-triggered animations
 */
export function useScrollAnimation(
  options: UseScrollAnimationOptions = {}
): UseScrollAnimationReturn {
  const { threshold = 0.1, triggerOnce = true, rootMargin = '0px' } = options

  const [ref, inView] = useInView({
    threshold,
    triggerOnce,
    rootMargin
  })

  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (inView && !hasAnimated) {
      setHasAnimated(true)
    }
  }, [inView, hasAnimated])

  const prefersReducedMotion = useReducedMotion()
  const controls = useRef<any>(null)

  // Always show content if reduced motion is preferred
  const shouldAnimate = !prefersReducedMotion

  return {
    ref,
    inView: shouldAnimate ? inView : true,
    hasAnimated: shouldAnimate ? hasAnimated : true,
    controls: controls.current
  }
}

/**
 * Hook for staggered scroll animations
 */
export function useStaggerScrollAnimation(
  itemCount: number,
  options: UseScrollAnimationOptions = {}
) {
  const [ref, inView] = useInView({
    threshold: options.threshold || 0.1,
    triggerOnce: options.triggerOnce !== false,
    rootMargin: options.rootMargin || '0px'
  })

  const [visibleIndices, setVisibleIndices] = useState<Set<number>>(new Set())
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (inView && !prefersReducedMotion) {
      // Stagger reveal items
      const timers: NodeJS.Timeout[] = []
      for (let i = 0; i < itemCount; i++) {
        const timer = setTimeout(() => {
          setVisibleIndices(prev => new Set([...prev, i]))
        }, i * 100) // 100ms stagger between items
        timers.push(timer)
      }

      return () => {
        timers.forEach(timer => clearTimeout(timer))
      }
    } else if (prefersReducedMotion) {
      // Show all items immediately if reduced motion
      setVisibleIndices(new Set(Array.from({ length }, (_, i) => i)))
    }
  }, [inView, itemCount, prefersReducedMotion])

  return {
    ref,
    inView,
    visibleIndices,
    isVisible: (index: number) => visibleIndices.has(index)
  }
}

/**
 * Hook for parallax scroll effect
 */
export function useParallax(speed = 0.5) {
  const elementRef = useRef<Element | null>(null)
  const [ref, inView] = useInView({ threshold: 0 })
  const [offset, setOffset] = useState(0)

  const setRefs = useCallback(
    (node: Element | null) => {
      elementRef.current = node
      ref(node)
    },
    [ref]
  )

  useEffect(() => {
    const handleScroll = () => {
      if (elementRef.current) {
        const rect = elementRef.current.getBoundingClientRect()
        const scrolled = window.scrollY
        const rate = scrolled * speed
        setOffset(rate)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [speed])

  return { ref: setRefs, inView, offset }
}

/**
 * Get animation variants for scroll reveal
 */
export function getScrollRevealVariants(
  direction: 'up' | 'down' | 'left' | 'right' = 'up'
): Variants {
  const directionMap = {
    up: { y: 40 },
    down: { y: -40 },
    left: { x: 40 },
    right: { x: -40 }
  }

  return {
    hidden: {
      opacity: 0,
      ...directionMap[direction]
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.1, 0.25, 1]
      }
    }
  }
}

/**
 * Hook for progressive image loading animation
 */
export function useImageLoadAnimation() {
  const [isLoaded, setIsLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const img = imgRef.current
    if (!img) return

    const handleLoad = () => {
      setIsLoaded(true)
    }

    img.addEventListener('load', handleLoad)

    // Check if already loaded
    if (img.complete) {
      setIsLoaded(true)
    }

    return () => {
      img.removeEventListener('load', handleLoad)
    }
  }, [])

  return { imgRef, isLoaded }
}

export type { UseScrollAnimationOptions, UseScrollAnimationReturn }
