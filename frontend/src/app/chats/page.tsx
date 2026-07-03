'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { chatApi } from '@/lib/api'
import Link from 'next/link'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  MessageCircle, Search, Clock, Check, CheckCircle2,
  MoreVertical, UserPlus
} from 'lucide-react'

interface ChatMatch {
  match: {
    id: string
    match_type: string
    compatibility_score: number
  }
  other_user: {
    id: string
    name: string
    profile_image_url: string | null
  }
  last_message: {
    content: string | null
    created_at: string | null
    sender_id: string | null
  } | null
  unread_count: number
}

export default function ChatsPage() {
  const [matches, setMatches] = useState<ChatMatch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadChats()
  }, [])

  const loadChats = async () => {
    try {
      setLoading(true)
      const response = await chatApi.getChatMatches()
      setMatches(response.matches)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load chats')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-green-500 to-emerald-500'
    if (score >= 60) return 'from-blue-500 to-cyan-500'
    return 'from-gray-500 to-slate-500'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    if (score >= 60) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
  }

  const formatTime = (dateString: string | null) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInMins = Math.floor(diffInMs / 60000)
    const diffInHours = Math.floor(diffInMs / 3600000)
    const diffInDays = Math.floor(diffInMs / 86400000)

    if (diffInMins < 1) return 'Just now'
    if (diffInMins < 60) return `${diffInMins}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInDays < 7) return `${diffInDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950/20">
      <Navigation />

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.45, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </div>

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-4xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp}>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">Messages</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Chat with your matches
            </p>
          </motion.div>
        </motion.div>

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800"
          >
            {error}
          </motion.div>
        )}

        {/* Loading state */}
        {loading && (
          <LoadingState message="Loading your conversations..." />
        )}

        {/* Empty state */}
        {!loading && matches.length === 0 && !error && (
          <EmptyState
            emoji="💬"
            title="No conversations yet"
            description="Connect with people to start chatting and find your perfect roommate"
            actionText="Discover People"
            actionHref="/discover"
          />
        )}

        {/* Chats list */}
        {!loading && matches.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {matches.map((chat, index) => (
              <motion.div key={chat.match.id} variants={scaleIn}>
                <Link href={`/chats/${chat.match.id}`}>
                  <Card className={`border-0 shadow-lg hover:shadow-xl transition-all bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl cursor-pointer group ${
                    chat.unread_count > 0 ? 'ring-2 ring-blue-500/50' : ''
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* Profile Image */}
                        <div className="relative">
                          <motion.div
                            className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-500 p-0.5"
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.2 }}
                          >
                            {chat.other_user.profile_image_url ? (
                              <img
                                src={chat.other_user.profile_image_url}
                                alt={chat.other_user.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                <span className="text-2xl">👤</span>
                              </div>
                            )}
                          </motion.div>

                          {/* Unread Badge */}
                          {chat.unread_count > 0 && (
                            <motion.div
                              className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                            >
                              {chat.unread_count > 9 ? '9+' : chat.unread_count}
                            </motion.div>
                          )}
                        </div>

                        {/* User Info & Last Message */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {chat.other_user.name}
                            </h3>
                            <Badge className={`text-xs ${getScoreBgColor(chat.match.compatibility_score)} border-0`}>
                              {chat.match.compatibility_score}% match
                            </Badge>
                          </div>

                          {chat.last_message ? (
                            <div className="flex items-center gap-2">
                              {chat.last_message.sender_id === chat.other_user.id ? (
                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4 text-blue-500" />
                              )}
                              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                {chat.last_message.sender_id === chat.other_user.id ? '' : 'You: '}
                                {chat.last_message.content}
                              </p>
                              <span className="text-xs text-gray-400 whitespace-nowrap ml-auto flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatTime(chat.last_message.created_at)}
                              </span>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-400 italic">No messages yet. Start the conversation!</p>
                          )}
                        </div>

                        {/* Compatibility Score Pill */}
                        <div className="hidden sm:flex flex-col items-center gap-1">
                          <div className={`px-3 py-1.5 rounded-full bg-gradient-to-br ${getScoreColor(chat.match.compatibility_score)} text-white text-sm font-semibold shadow`}>
                            {chat.match.compatibility_score}%
                          </div>
                          <p className="text-xs text-gray-400">compatible</p>
                        </div>

                        {/* Arrow */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <MessageCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  )
}
