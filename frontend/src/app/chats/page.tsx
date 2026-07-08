'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { chatApi } from '@/lib/api'
import Link from 'next/link'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  Search, SlidersHorizontal, SquarePen, MessageSquare, 
  Check, CheckCheck, Clock, MapPin, User, ChevronRight
} from 'lucide-react'

interface UnifiedChatMatch {
  matchId: string
  unreadCount: number
  lastMessage: {
    content: string | null
    createdAt: string | null
    senderId: string | null
  } | null
  otherUser: {
    id: string
    name: string
    profileImageUrl: string | null
    location: string
    compatibilityScore: number
    bio: string
    isVerified: boolean
  }
}

export default function ChatsPage() {
  const [matches, setMatches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'matches'>('all')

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

  // Normalize data for both mock and backend structures
  const normalizedChats: UnifiedChatMatch[] = matches.map((chat: any) => {
    // Live backend shape
    if (chat.match && chat.other_user) {
      const isVerified = chat.other_user.is_verified ?? true
      return {
        matchId: chat.match.id,
        unreadCount: chat.unread_count ?? 0,
        lastMessage: chat.last_message?.content ? {
          content: chat.last_message.content,
          createdAt: chat.last_message.created_at,
          senderId: chat.last_message.sender_id
        } : null,
        otherUser: {
          id: chat.other_user.id,
          name: chat.other_user.name,
          profileImageUrl: chat.other_user.profile_image_url || null,
          location: chat.other_user.location || 'Bangalore',
          compatibilityScore: chat.match.compatibility_score || 0,
          bio: chat.other_user.bio || '',
          isVerified: !!isVerified
        }
      }
    }

    // Mock shape
    const u = chat.user || {}
    const score = u.compatibility_score || 0
    const isVerified = u.is_verified ?? true
    return {
      matchId: chat.match_id,
      unreadCount: chat.unread_count ?? 0,
      lastMessage: chat.last_message ? {
        content: typeof chat.last_message === 'string' ? chat.last_message : chat.last_message.content,
        createdAt: chat.updated_at || null,
        senderId: chat.last_message_sender_id || null
      } : null,
      otherUser: {
        id: u.id || '',
        name: u.name || 'Roommate',
        profileImageUrl: u.profile_image_url || null,
        location: u.location || 'Bangalore',
        compatibilityScore: score,
        bio: u.bio || '',
        isVerified: !!isVerified
      }
    }
  })

  // Filter conversations
  const filteredChats = normalizedChats.filter(chat => {
    // Search filter
    const matchesSearch = chat.otherUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          chat.otherUser.location.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (!matchesSearch) return false

    // Tab filter
    if (activeTab === 'unread') return chat.unreadCount > 0
    if (activeTab === 'matches') return chat.otherUser.compatibilityScore >= 80

    return true
  })

  // Count total unread
  const totalUnread = normalizedChats.reduce((acc, curr) => acc + curr.unreadCount, 0)

  const formatTime = (dateString: string | null) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInMins = Math.floor(diffInMs / 60000)
    const diffInHours = Math.floor(diffInMs / 3600000)

    if (diffInMins < 1) return 'Just now'
    if (diffInMins < 60) return `${diffInMins}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 flex flex-col">
      <Navigation />

      {/* Breadcrumb */}
      <div className="w-full bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-850">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 text-[10px] sm:text-xs text-neutral-400 select-none">
          <Link href="/dashboard" className="hover:text-black dark:hover:text-white transition">Home</Link>
          <ChevronRight className="w-3 h-3 text-neutral-350" />
          <Link href="/profile" className="hover:text-black dark:hover:text-white transition">My Account</Link>
          <ChevronRight className="w-3 h-3 text-neutral-350" />
          <span className="text-neutral-700 dark:text-neutral-300 font-medium">Messages</span>
        </div>
      </div>

      {/* Chat Dashboard Section */}
      <main className="flex-1 w-full bg-neutral-50 dark:bg-neutral-950 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-0 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden bg-white dark:bg-neutral-900 shadow-sm" style={{ height: '700px' }}>
            
            {/* LEFT SIDEBAR: Conversations List */}
            <aside className="w-full md:w-80 flex-shrink-0 border-r border-neutral-200 dark:border-neutral-800 flex flex-col bg-white dark:bg-neutral-900">
              {/* Sidebar Header */}
              <div className="px-5 pt-5 pb-4 border-b border-neutral-100 dark:border-neutral-850">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold tracking-tight text-neutral-900 dark:text-white">Messages</h2>
                  <div className="flex items-center gap-1.5">
                    {totalUnread > 0 && (
                      <span className="text-[10px] bg-black text-white dark:bg-white dark:text-black rounded-full px-2 py-0.5 font-bold">
                        {totalUnread} Unread
                      </span>
                    )}
                    <button className="w-7 h-7 border border-neutral-200 dark:border-neutral-800 rounded-lg flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-850 transition">
                      <SquarePen className="w-3.5 h-3.5 text-neutral-400" />
                    </button>
                  </div>
                </div>
                {/* Search */}
                <div className="flex items-center gap-2 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-2 bg-neutral-50 dark:bg-neutral-950">
                  <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="flex-1 text-xs bg-transparent outline-none text-neutral-800 dark:text-neutral-100 placeholder-neutral-400"
                  />
                  <button className="w-4 h-4 flex items-center justify-center text-neutral-400">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 px-4 py-3 border-b border-neutral-100 dark:border-neutral-850">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`text-[11px] px-3 py-1 rounded-full font-semibold transition ${
                    activeTab === 'all'
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'text-neutral-550 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-850'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveTab('unread')}
                  className={`text-[11px] px-3 py-1 rounded-full font-semibold transition ${
                    activeTab === 'unread'
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'text-neutral-550 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-850'
                  }`}
                >
                  Unread
                </button>
                <button
                  onClick={() => setActiveTab('matches')}
                  className={`text-[11px] px-3 py-1 rounded-full font-semibold transition ${
                    activeTab === 'matches'
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'text-neutral-550 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-850'
                  }`}
                >
                  Matches
                </button>
              </div>

              {/* Conversation list loading / empty state */}
              <div className="flex-1 overflow-y-auto flex flex-col">
                {loading && (
                  <div className="py-8 text-center">
                    <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-black dark:border-white"></div>
                  </div>
                )}

                {!loading && filteredChats.length === 0 && (
                  <div className="py-12 text-center px-4">
                    <MessageSquare className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                    <p className="text-xs text-neutral-400">No chats found</p>
                  </div>
                )}

                {/* List Items */}
                {!loading && filteredChats.map((chat) => (
                  <Link href={`/chats/${chat.matchId}`} key={chat.matchId} className="block">
                    <div className="flex items-start gap-3 px-4 py-4 border-b border-neutral-100 dark:border-neutral-850 hover:bg-neutral-50 dark:hover:bg-neutral-850/40 cursor-pointer transition">
                      <div className="relative flex-shrink-0">
                        <div className="w-11 h-11 rounded-full overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center">
                          {chat.otherUser.profileImageUrl ? (
                            <img src={chat.otherUser.profileImageUrl} alt={chat.otherUser.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-5 h-5 text-neutral-450" />
                          )}
                        </div>
                        {chat.unreadCount > 0 ? (
                          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-black dark:bg-white border-2 border-white dark:border-neutral-900 rounded-full flex items-center justify-center text-[8px] text-white dark:text-black font-bold">
                            {chat.unreadCount}
                          </span>
                        ) : (
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-neutral-300 dark:bg-neutral-700 border-2 border-white dark:border-neutral-900 rounded-full"></span>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-bold text-neutral-900 dark:text-white truncate">{chat.otherUser.name}</span>
                          <span className="text-[9px] text-neutral-400 font-medium whitespace-nowrap">
                            {chat.lastMessage ? formatTime(chat.lastMessage.createdAt) : ''}
                          </span>
                        </div>
                        
                        <p className={`text-xs truncate ${chat.unreadCount > 0 ? 'text-black dark:text-white font-bold' : 'text-neutral-500'}`}>
                          {chat.lastMessage?.content || 'No messages yet'}
                        </p>
                        
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[9px] border border-neutral-200 dark:border-neutral-800 text-neutral-450 dark:text-neutral-400 rounded-full px-2 py-0.5 flex items-center gap-1 font-medium bg-neutral-50 dark:bg-neutral-950">
                            <MapPin className="w-2.5 h-2.5 shrink-0" />
                            {chat.otherUser.location.split(',')[0]}
                          </span>
                          <span className="text-[9px] font-bold text-neutral-550 dark:text-neutral-350">
                            {chat.otherUser.compatibilityScore}% match
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </aside>

            {/* RIGHT SIDEBAR: Chat Placeholder */}
            <main className="hidden md:flex flex-1 flex-col items-center justify-center bg-neutral-50/50 dark:bg-neutral-950/20 p-8 text-center">
              <div className="max-w-sm">
                <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-850 rounded-full flex items-center justify-center mx-auto mb-4 border border-neutral-200 dark:border-neutral-800">
                  <MessageSquare className="w-6 h-6 text-neutral-400" />
                </div>
                <h3 className="text-lg font-bold text-black dark:text-white mb-2">Your Conversations</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Select a roommate match from the sidebar list to view compatibility details and start sending messages.
                </p>
              </div>
            </main>

          </div>
        </div>
      </main>
    </div>
  )
}
