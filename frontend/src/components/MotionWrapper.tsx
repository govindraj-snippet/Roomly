'use client'

/**
 * MotionWrapper component - Wraps pages/sections with motion animations.
 * Respects reduced motion preferences.
 */

import { motion, useReducedMotion } from 'framer-motion'
import { ReactNode } from 'react'

interface MotionWrapperProps {
  children: ReactNode
  className?: string
  initial?: any
  animate?: any
  exit?: any
  transition?: any
}

export function MotionWrapper({
  children,
  className = '',
  initial,
  animate,
  exit,
  transition
}: MotionWrapperProps) {
  const prefersReducedMotion = useReducedMotion()

  // Skip animations if user prefers reduced motion
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  const defaultTransition = {
    duration: 0.3,
    ease: [0.25, 0.1, 0.25, 1]
  }

  return (
    <motion.div
      className={className}
      initial={initial || { opacity: 0 }}
      animate={animate || { opacity: 1 }}
      exit={exit || { opacity: 0 }}
      transition={transition || defaultTransition}
    >
      {children}
    </motion.div>
  )
}

/**
 * FadeIn variant of MotionWrapper
 */
export function FadeIn({
  children,
  className = '',
  delay = 0
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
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
      transition={{ duration: 0.4, delay }}
    >
      {children}
    </motion.div>
  )
}

/**
 * SlideUp variant of MotionWrapper
 */
export function SlideUp({
  children,
  className = '',
  delay = 0,
  distance = 20
}: {
  children: ReactNode
  className?: string
  delay?: number
  distance?: number
}) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -distance }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.25, 0.1, 0.25, 1]
      }}
    >
      {children}
    </motion.div>
  )
}

/**
 * ScaleIn variant of MotionWrapper
 */
export function ScaleIn({
  children,
  className = '',
  delay = 0
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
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
      transition={{ duration: 0.4, delay }}
    >
      {children}
    </motion.div>
  )
}
