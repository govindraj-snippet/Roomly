'use client'

import { motion } from 'framer-motion'

interface LoadingStateProps {
  message?: string
  size?: 'sm' | 'md' | 'lg'
}

export function LoadingState({ message = 'Loading...', size = 'md' }: LoadingStateProps) {
  const sizes = {
    sm: { spinner: 'h-6 w-6', text: 'text-sm' },
    md: { spinner: 'h-12 w-12', text: 'text-base' },
    lg: { spinner: 'h-16 w-16', text: 'text-lg' }
  }

  const sizeClasses = sizes[size]

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <motion.div
        className={`relative ${sizeClasses.spinner}`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-700" />
        <div className="absolute inset-0 rounded-full border-4 border-t-transparent border-r-transparent border-b-transparent border-l-blue-500" />
      </motion.div>

      {message && (
        <motion.p
          className={`mt-4 text-gray-600 dark:text-gray-400 ${sizeClasses.text} font-medium`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {message}
        </motion.p>
      )}
    </div>
  )
}
