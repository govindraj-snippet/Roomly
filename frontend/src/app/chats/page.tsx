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

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-black text-white dark:bg-white dark:text-black'
    return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700'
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
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-4xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp}>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-black dark:text-white mb-2">
              Messages
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Chat with your matches
            </p>
          </motion.div>
        </motion.div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800 text-xs font-semibold">
            {error}
          </div>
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
            {matches.map((chat) => (
              <motion.div key={chat.match.id} variants={scaleIn}>
                <Link href={`/chats/${chat.match.id}`}>
                  <Card className={`border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md hover:border-neutral-400 dark:hover:border-neutral-600 transition-all bg-white dark:bg-neutral-900 cursor-pointer group ${
                    chat.unread_count > 0 ? 'ring-1 ring-black dark:ring-white border-transparent' : ''
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* Profile Image */}
                        <div className="relative">
                          <div className="w-16 h-16 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 overflow-hidden flex items-center justify-center shrink-0">
                            {chat.other_user.profile_image_url ? (
                              <img
                                src={chat.other_user.profile_image_url}
                                alt={chat.other_user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl text-neutral-400">👤</span>
                            )}
                          </div>

                          {/* Unread Badge */}
                          {chat.unread_count > 0 && (
                            <motion.div
                              className="absolute -top-1 -right-1 w-5 h-5 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center text-[10px] font-black shadow-sm"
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
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="font-bold text-base text-black dark:text-white group-hover:underline">
                              {chat.other_user.name}
                            </h3>
                            <Badge className={`${getScoreBgColor(chat.match.compatibility_score)} font-medium text-[10px] py-0.5`}>
                              {chat.match.compatibility_score}% match
                            </Badge>
                          </div>

                          {chat.last_message ? (
                            <div className="flex items-center gap-2">
                              {chat.last_message.sender_id === chat.other_user.id ? (
                                <div className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white shrink-0" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                              )}
                              <p className="text-xs text-neutral-500 dark:text-neutral-450 truncate flex-1">
                                {chat.last_message.sender_id === chat.other_user.id ? '' : 'You: '}
                                {chat.last_message.content}
                              </p>
                              <span className="text-[10px] text-neutral-400 whitespace-nowrap ml-auto flex items-center gap-1 select-none">
                                <Clock className="w-3 h-3" />
                                {formatTime(chat.last_message.created_at)}
                              </span>
                            </div>
                          ) : (
                            <p className="text-xs text-neutral-400 italic">No messages yet. Start the conversation!</p>
                          )}
                        </div>

                        {/* Compatibility Score Pill */}
                        <div className="hidden sm:flex flex-col items-end gap-1">
                          <div className={`px-2.5 py-0.5 rounded-full ${getScoreBgColor(chat.match.compatibility_score)} text-[10px] font-bold shadow-sm`}>
                            {chat.match.compatibility_score}%
                          </div>
                          <p className="text-[9px] text-neutral-450 dark:text-neutral-500 font-bold uppercase">match</p>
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
