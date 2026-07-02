'use client'

/**
 * PageTransition component - Provides smooth route transitions.
 * Wrap page content with this for animated page transitions.
 */

import { motion, AnimatePresence } from 'framer-motion'
import { ReactNode } from 'react'
import { pageTransition } from '@/lib/animations'
import { useReducedMotion } from 'framer-motion'

interface PageTransitionProps {
  children: ReactNode
  className?: string
}

export function PageTransition({ children, className = '' }: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion()

  // Skip animations if user prefers reduced motion
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageTransition}
    >
      {children}
    </motion.div>
  )
}

/**
 * Wrapper for page transition with AnimatePresence
 * Use this in layout files to enable exit animations
 */
export function PageTransitionWrapper({
  children,
  className = ''
}: PageTransitionProps) {
  return (
    <AnimatePresence mode="wait">
      <PageTransition className={className}>
        {children}
      </PageTransition>
    </AnimatePresence>
  )
}

/**
 * Fade page transition - simpler fade effect
 */
export function FadePageTransition({ children, className = '' }: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Slide page transition - slide effect
 */
export function SlidePageTransition({
  children,
  className = '',
  direction = 'up'
}: PageTransitionProps & { direction?: 'up' | 'down' | 'left' | 'right' }) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  const directions = {
    up: { initial: { y: 20 }, exit: { y: -20 } },
    down: { initial: { y: -20 }, exit: { y: 20 } },
    left: { initial: { x: 20 }, exit: { x: -20 } },
    right: { initial: { x: -20 }, exit: { x: 20 } }
  }

  const { initial, exit } = directions[direction]

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...initial }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, ...exit }}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Scale page transition - scale effect
 */
export function ScalePageTransition({ children, className = '' }: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}
