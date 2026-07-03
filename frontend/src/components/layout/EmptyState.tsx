'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon?: LucideIcon | string
  emoji?: string
  title: string
  description: string
  actionText?: string
  actionHref?: string
  onAction?: () => void
}

export function EmptyState({
  icon: Icon,
  emoji,
  title,
  description,
  actionText,
  actionHref,
  onAction
}: EmptyStateProps) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-16 px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Icon or Emoji */}
      <motion.div
        className="mb-6"
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      >
        {Icon && <Icon className="w-20 h-20 text-gray-300 dark:text-gray-600" />}
        {emoji && <span className="text-7xl">{emoji}</span>}
      </motion.div>

      {/* Title */}
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 text-center">
        {title}
      </h3>

      {/* Description */}
      <p className="text-gray-600 dark:text-gray-400 text-center max-w-md mb-8">
        {description}
      </p>

      {/* Action Button */}
      {(actionText && (actionHref || onAction)) && (
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {actionHref ? (
            <Link href={actionHref}>
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
              >
                {actionText}
              </Button>
            </Link>
          ) : (
            <Button
              size="lg"
              onClick={onAction}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
            >
              {actionText}
            </Button>
          )}
        </motion.div>
      )}
    </motion.div>
  )
}
