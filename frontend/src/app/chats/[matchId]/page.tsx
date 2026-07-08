'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { chatApi } from '@/lib/api'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  Search, SlidersHorizontal, SquarePen, MessageSquare,
  Check, CheckCheck, Clock, MapPin, User, ChevronRight,
  Plus, Smile, Paperclip, Send, ShieldCheck, Flag,
  MoreVertical, Star, Eye, ArrowLeft, ShieldAlert
} from 'lucide-react'

interface UnifiedChatMatch {
  matchId: string
  isRemoved: boolean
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
    factors: any[]
    lifestyleTags: string[]
    roomType?: string
    budgetRange?: string
  }
}

interface UnifiedMessage {
  id: string
  matchId: string
  senderId: string
  content: string
  createdAt: string
  isMine: boolean
  readAt: string | null
}

export default function ChatDetailPage() {
  const params = useParams()
  const router = useRouter()
  const matchId = params.matchId as string

  const [matches, setMatches] = useState<any[]>([])
  const [messages, setMessages] = useState<UnifiedMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [sidebarLoading, setSidebarLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [messageInput, setMessageInput] = useState('')
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'matches'>('all')

  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Load sidebar conversations
  const loadSidebar = async () => {
    try {
      setSidebarLoading(true)
      const response = await chatApi.getChatMatches()
      setMatches(response.matches)
    } catch (err) {
      console.error('Failed to load chats list sidebar:', err)
    } finally {
      setSidebarLoading(false)
    }
  }

  // Load chat messages
  const loadMessages = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      const response = await chatApi.getMessages(matchId)
      
      const normalizedMessages: UnifiedMessage[] = response.messages.map((m: any) => ({
        id: m.id,
        matchId: m.match_id,
        senderId: m.sender_id,
        content: m.content,
        createdAt: m.created_at,
        isMine: m.is_mine ?? (m.sender_id === 'me' || m.sender_id === 'CURRENT_USER_ID'),
        readAt: m.read_at || (m.read ? m.created_at : null)
      }))

      setMessages(normalizedMessages)
    } catch (err: any) {
      if (showLoading) {
        setError(err.response?.data?.detail || 'Failed to load messages')
      }
    } finally {
      if (showLoading) setLoading(false)
    }
  }

  // Initial load
  useEffect(() => {
    loadSidebar()
    loadMessages(true)
  }, [matchId])

  // Polling for messages
  useEffect(() => {
    const interval = setInterval(() => {
      loadMessages(false)
    }, 4000)
    return () => clearInterval(interval)
  }, [matchId])

  // Normalize sidebar chats
  const normalizedChats: UnifiedChatMatch[] = matches.map((chat: any) => {
    if (chat.match && chat.other_user) {
      const isVerified = chat.other_user.is_verified ?? true
      return {
        matchId: chat.match.id,
        isRemoved: !!chat.match.is_removed,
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
          isVerified: !!isVerified,
          factors: chat.match.compatibility_factors || [],
          lifestyleTags: []
        }
      }
    }

    const u = chat.user || {}
    const score = u.compatibility_score || 0
    const isVerified = u.is_verified ?? true
    return {
      matchId: chat.match_id,
      isRemoved: false,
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
        isVerified: !!isVerified,
        factors: u.factors || [],
        lifestyleTags: u.lifestyle_tags || [],
        roomType: u.room_type,
        budgetRange: u.budget_range
      }
    }
  })

  // Extract active partner profile info
  const activeChat = normalizedChats.find(c => c.matchId === matchId)
  const otherUser = activeChat?.otherUser || null

  // Filter sidebar list
  const filteredChats = normalizedChats.filter(chat => {
    const matchesSearch = chat.otherUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          chat.otherUser.location.toLowerCase().includes(searchQuery.toLowerCase())
    if (!matchesSearch) return false

    if (activeTab === 'unread') return chat.unreadCount > 0
    if (activeTab === 'matches') return chat.otherUser.compatibilityScore >= 80

    return true
  })

  const totalUnread = normalizedChats.reduce((acc, curr) => acc + curr.unreadCount, 0)

  const handleSendMessage = async () => {
    if (!messageInput.trim()) return

    setSending(true)
    const content = messageInput
    setMessageInput('')

    try {
      const response = await chatApi.sendMessage(matchId, content)
      
      const newMsg: UnifiedMessage = {
        id: response.message.id,
        matchId: response.message.match_id,
        senderId: response.message.sender_id,
        content: response.message.content,
        createdAt: response.message.created_at,
        isMine: true,
        readAt: null
      }
      setMessages(prev => [...prev, newMsg])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send message')
      setMessageInput(content)
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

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

  // Construct matching traits sentences
  const getMatchingTraitsText = () => {
    if (!otherUser) return ''
    const matches = otherUser.factors
      .filter((f: any) => f.type === 'match' || (typeof f === 'string' && !f.toLowerCase().includes('clash')))
      .map((f: any) => typeof f === 'string' ? f : f.label)
    
    if (matches.length > 0) {
      return `You and ${otherUser.name} share compatibility — ${matches.slice(0, 3).join(', ').toLowerCase()}.`
    }
    return `You and ${otherUser.name} have lifestyle preferences in sync.`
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

      {/* Chat Dashboard Container */}
      <main className="flex-1 w-full bg-neutral-50 dark:bg-neutral-950 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-0 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden bg-white dark:bg-neutral-900 shadow-sm animate-fade-in" style={{ height: '700px' }}>
            
            {/* LEFT SIDEBAR: Conversations List (Hidden on mobile detail views) */}
            <aside className="hidden md:flex w-80 flex-shrink-0 border-r border-neutral-200 dark:border-neutral-800 flex-col bg-white dark:bg-neutral-900">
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

              {/* Conversation List */}
              <div className="flex-1 overflow-y-auto flex flex-col">
                {sidebarLoading ? (
                  <div className="py-8 text-center">
                    <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-black dark:border-white"></div>
                  </div>
                ) : filteredChats.map((chat) => {
                  const isActive = chat.matchId === matchId
                  return (
                    <Link href={`/chats/${chat.matchId}`} key={chat.matchId} className="block">
                      <div className={`flex items-start gap-3 px-4 py-4 border-b border-neutral-100 dark:border-neutral-850 cursor-pointer transition ${
                        isActive 
                          ? 'bg-black text-white dark:bg-white dark:text-black' 
                          : 'hover:bg-neutral-50 dark:hover:bg-neutral-850/40'
                      }`}>
                        <div className="relative flex-shrink-0">
                          <div className={`w-11 h-11 rounded-full overflow-hidden border ${isActive ? 'border-neutral-700 dark:border-neutral-300' : 'border-neutral-200 dark:border-neutral-800'} bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center`}>
                            {chat.otherUser.profileImageUrl ? (
                              <img src={chat.otherUser.profileImageUrl} alt={chat.otherUser.name} className="w-full h-full object-cover" />
                            ) : (
                              <User className={`w-5 h-5 ${isActive ? 'text-neutral-400' : 'text-neutral-450'}`} />
                            )}
                          </div>
                          {chat.unreadCount > 0 ? (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-black dark:bg-white border-2 border-white dark:border-neutral-900 rounded-full flex items-center justify-center text-[8px] text-white dark:text-black font-bold">
                              {chat.unreadCount}
                            </span>
                          ) : (
                            <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-white dark:border-neutral-900 rounded-full ${isActive ? 'bg-white dark:bg-neutral-900' : 'bg-neutral-350'}`}></span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className={`text-xs font-bold truncate ${isActive ? 'text-white dark:text-black' : 'text-neutral-900 dark:text-white'}`}>{chat.otherUser.name}</span>
                            <span className={`text-[9px] ${isActive ? 'text-neutral-450' : 'text-neutral-400'} font-medium`}>
                              {chat.lastMessage ? formatTime(chat.lastMessage.createdAt) : ''}
                            </span>
                          </div>

                          <p className={`text-xs truncate ${isActive ? 'text-neutral-300 dark:text-neutral-700' : chat.unreadCount > 0 ? 'text-black dark:text-white font-bold' : 'text-neutral-500'}`}>
                            {chat.lastMessage?.content || 'No messages yet'}
                          </p>

                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={`text-[9px] border rounded-full px-2 py-0.5 flex items-center gap-1 font-medium ${
                              isActive
                                ? 'border-neutral-800 bg-neutral-900 text-neutral-400 dark:border-neutral-200 dark:bg-neutral-100 dark:text-neutral-600'
                                : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-450 dark:text-neutral-400'
                            }`}>
                              <MapPin className="w-2.5 h-2.5 shrink-0" />
                              {chat.otherUser.location.split(',')[0]}
                            </span>
                            <span className={`text-[9px] font-bold ${isActive ? 'text-white/80 dark:text-black/80' : 'text-neutral-550'}`}>
                              {chat.otherUser.compatibilityScore}% match
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </aside>

            {/* RIGHT SIDEBAR: Active Chat Window */}
            <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-neutral-900">
              
              {/* Chat Header */}
              {otherUser ? (
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex-shrink-0">
                  <div className="flex items-center gap-3">
                    <Link href="/chats" className="md:hidden block mr-1">
                      <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full border border-neutral-200 dark:border-neutral-800">
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                    </Link>
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center">
                        {otherUser.profileImageUrl ? (
                          <img src={otherUser.profileImageUrl} alt={otherUser.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-5 h-5 text-neutral-450" />
                        )}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-black dark:bg-white border-2 border-white dark:border-neutral-900 rounded-full"></span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold tracking-tight text-neutral-900 dark:text-white truncate">{otherUser.name}</h3>
                        <span className="text-[9px] sm:text-[10px] bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 rounded-full px-2 py-0.5 flex items-center gap-1 font-bold">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-pulse"></span> Online
                        </span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-[11px] text-neutral-400 font-medium overflow-hidden whitespace-nowrap">
                        <span className="truncate">{otherUser.bio.split('.')[0] || 'Roommate'}</span>
                        <span className="text-neutral-200 dark:text-neutral-800">•</span>
                        <span className="truncate flex items-center gap-0.5">
                          <MapPin className="w-3 h-3 text-neutral-300" />
                          {otherUser.location.split(',')[0]}
                        </span>
                        {otherUser.isVerified && (
                          <>
                            <span className="text-neutral-200 dark:text-neutral-800">•</span>
                            <span className="flex items-center gap-0.5 text-black dark:text-white font-bold text-[9px] uppercase tracking-wider">
                              <ShieldCheck className="w-3 h-3 text-neutral-400" /> Verified
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <Link href={`/profile/${otherUser.id}`}>
                      <button className="hidden sm:flex text-xs border border-neutral-200 dark:border-neutral-850 text-neutral-600 dark:text-neutral-350 px-3 py-1.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-850 font-semibold items-center gap-1.5">
                        <User className="w-3 h-3" /> View Match
                      </button>
                    </Link>
                    <Link href="/settings">
                      <button className="text-xs border border-neutral-200 dark:border-neutral-850 text-neutral-500 hover:text-red-500 px-3 py-1.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-850 font-semibold flex items-center gap-1.5">
                        <Flag className="w-3 h-3 text-neutral-400" /> Report
                      </button>
                    </Link>
                    <button className="w-8 h-8 border border-neutral-200 dark:border-neutral-850 rounded-lg flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-850 transition text-neutral-400">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 border-b border-neutral-100 dark:border-neutral-850">
                  <div className="h-10 bg-neutral-100 dark:bg-neutral-850 animate-pulse rounded-lg"></div>
                </div>
              )}

              {/* Match Card Banner */}
              {otherUser && (
                <div className="mx-4 sm:mx-6 mt-4 flex-shrink-0 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 bg-neutral-50 dark:bg-neutral-950/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center flex-shrink-0">
                      <Star className="w-4 h-4 text-white dark:text-black fill-current" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <p className="text-xs font-bold text-neutral-900 dark:text-white">Compatibility Score · {otherUser.compatibilityScore}%</p>
                      <p className="text-[11px] text-neutral-450 dark:text-neutral-400 leading-relaxed font-medium">
                        {getMatchingTraitsText()}
                      </p>
                    </div>
                  </div>
                  <Link href={`/discover`}>
                    <button className="text-[11px] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-350 px-3 py-1.5 rounded-lg hover:bg-white dark:hover:bg-neutral-900 transition flex items-center gap-1.5 flex-shrink-0 font-semibold bg-white dark:bg-neutral-900">
                      <Eye className="w-3.5 h-3.5" /> Full Stack
                    </button>
                  </Link>
                </div>
              )}

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 flex flex-col gap-4" style={{ minHeight: 0 }}>
                {/* Date divider */}
                <div className="flex items-center gap-3 my-2 shrink-0 select-none">
                  <div className="flex-1 h-px bg-neutral-100 dark:bg-neutral-850"></div>
                  <span className="text-[10px] text-neutral-400 font-bold px-2 uppercase tracking-widest">Conversation Started</span>
                  <div className="flex-1 h-px bg-neutral-100 dark:bg-neutral-850"></div>
                </div>

                {loading ? (
                  <LoadingState message="Loading messages..." />
                ) : messages.length === 0 ? (
                  <div className="text-center py-16 flex flex-col items-center justify-center flex-1">
                    <div className="text-5xl mb-3 animate-bounce">👋</div>
                    <h3 className="text-sm font-bold text-black dark:text-white mb-1">Say Hello to {otherUser?.name || 'your match'}</h3>
                    <p className="text-xs text-neutral-400 max-w-xs leading-relaxed">
                      Discuss move-in schedules, budget splits, shared chores, and verify compatibility details!
                    </p>
                  </div>
                ) : (
                  messages.map((message, index) => {
                    const isFirstOfGroup = index === 0 || messages[index - 1].senderId !== message.senderId
                    return (
                      <div
                        key={message.id}
                        className={`flex items-end gap-2.5 max-w-[80%] ${message.isMine ? 'ml-auto flex-row-reverse' : ''}`}
                      >
                        {/* Avatar only shown for incoming and first in block */}
                        {!message.isMine && (
                          <div className="w-7 h-7 rounded-full overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center shrink-0">
                            {isFirstOfGroup ? (
                              otherUser?.profileImageUrl ? (
                                <img src={otherUser.profileImageUrl} alt={otherUser.name} className="w-full h-full object-cover" />
                              ) : (
                                <User className="w-3.5 h-3.5 text-neutral-450" />
                              )
                            ) : (
                              <div className="w-full h-full bg-transparent"></div>
                            )}
                          </div>
                        )}

                        <div className="flex flex-col gap-1">
                          <div className={`px-4 py-2.5 text-sm leading-relaxed rounded-2xl ${
                            message.isMine
                              ? 'bg-black text-white dark:bg-white dark:text-black rounded-tr-sm'
                              : 'bg-neutral-100 text-neutral-850 dark:bg-neutral-800 dark:text-neutral-200 rounded-bl-sm border border-neutral-200/50 dark:border-neutral-800'
                          }`}>
                            <p className="break-words">{message.content}</p>
                          </div>
                          
                          <div className={`flex items-center gap-1.5 px-1 ${message.isMine ? 'justify-end' : 'justify-start'}`}>
                            <span className="text-[9px] text-neutral-400 font-bold select-none">
                              {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {message.isMine && (
                              message.readAt ? (
                                <div className="flex items-center gap-0.5 text-neutral-450 dark:text-neutral-400 font-bold text-[9px] select-none">
                                  <CheckCheck className="w-3 h-3 text-neutral-450" />
                                  <span>Seen</span>
                                </div>
                              ) : (
                                <Check className="w-3 h-3 text-neutral-350 select-none" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}

                {sending && (
                  <div className="flex items-end gap-2.5 max-w-[80%] ml-auto flex-row-reverse animate-pulse">
                    <div className="flex flex-col gap-1">
                      <div className="bg-neutral-400 text-white dark:bg-neutral-700 dark:text-neutral-400 rounded-2xl rounded-tr-sm px-4 py-2.5">
                        <p className="text-xs">Sending message...</p>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Footer Area */}
              {activeChat?.isRemoved ? (
                <div className="flex-shrink-0 border-t border-neutral-200 dark:border-neutral-800 px-5 py-4 bg-neutral-50 dark:bg-neutral-900">
                  <div className="flex items-center justify-center gap-2.5 py-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 font-semibold">
                      This roommate connection was removed — chat history is preserved
                    </p>
                    <div className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                  </div>
                </div>
              ) : (
              <div className="flex-shrink-0 border-t border-neutral-200 dark:border-neutral-800 px-5 py-4 bg-white dark:bg-neutral-900">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button className="w-9 h-9 border border-neutral-200 dark:border-neutral-850 rounded-xl flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-850 transition text-neutral-500">
                      <Plus className="w-4 h-4" />
                    </button>
                    <button className="w-9 h-9 border border-neutral-200 dark:border-neutral-850 rounded-xl flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-neutral-850 transition text-neutral-500">
                      <Smile className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 flex items-center gap-2 border border-neutral-200 dark:border-neutral-800 rounded-full px-4 py-2 bg-neutral-50 dark:bg-neutral-950 hover:bg-white dark:hover:bg-neutral-900 hover:border-neutral-400 dark:hover:border-neutral-700 transition">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Type a message..."
                      disabled={sending || !otherUser}
                      className="flex-1 text-sm bg-transparent outline-none text-neutral-700 dark:text-neutral-100 placeholder-neutral-400"
                    />
                    <button className="w-6 h-6 flex items-center justify-center text-neutral-400 hover:text-neutral-600 shrink-0">
                      <Paperclip className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={handleSendMessage}
                    disabled={sending || !messageInput.trim() || !otherUser}
                    className="w-10 h-10 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center hover:bg-neutral-800 dark:hover:bg-neutral-200 transition shrink-0 disabled:opacity-40"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-4 mt-2.5 px-1 select-none flex-wrap">
                  <span className="text-[10px] text-neutral-400 flex items-center gap-1 font-semibold leading-none">
                    <ShieldCheck className="w-3.5 h-3.5 text-neutral-300" /> End-to-end encrypted
                  </span>
                  <span className="text-[10px] text-neutral-400 flex items-center gap-1 font-semibold leading-none">
                    <ShieldAlert className="w-3.5 h-3.5 text-neutral-300" /> Never share bank details or personal numbers in chat
                  </span>
                </div>
              </div>
              )}

            </main>

          </div>
        </div>
      </main>
    </div>
  )
}
