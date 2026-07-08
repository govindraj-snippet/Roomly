'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft, Send, ShieldCheck, MapPin, Image as ImageIcon,
  Paperclip, Flame, Sparkles, Smile, ShieldAlert
} from 'lucide-react'
import { chatApi } from '@/lib/api'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Navigation } from '@/components/layout/Navigation'

interface Message {
  id: string
  match_id: string
  sender_id: string
  content: string
  created_at: string
  read_at: string | null
  is_mine: boolean
}

interface OtherUser {
  id: string
  name: string
  profile_image_url: string | null
}

const QUICK_REPLIES = [
  "Hey! Let's schedule a call? 📞",
  "Is the room still available? 🏠",
  "What is the move-in date? 📅",
  "Hey, let's meet in a public cafe! ☕"
]

export default function ChatDetailPage() {
  const params = useParams()
  const router = useRouter()
  const matchId = params.matchId as string

  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [messageInput, setMessageInput] = useState('')
  const [otherUser, setOtherUser] = useState<OtherUser | null>(null)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    loadMessages()

    const interval = setInterval(() => {
      loadMessages(false)
    }, 3000)

    return () => clearInterval(interval)
  }, [matchId])

  const loadMessages = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      const response = await chatApi.getMessages(matchId)
      setMessages(response.messages)

      if (response.messages.length > 0) {
        const otherUserId = response.messages.find((m: Message) => !m.is_mine)?.sender_id
        if (otherUserId) {
          setOtherUser({
            id: otherUserId,
            name: 'Match Partner',
            profile_image_url: null
          })
        }
      }
    } catch (err: any) {
      if (showLoading) {
        setError(err.response?.data?.detail || 'Failed to load messages')
      }
    } finally {
      if (showLoading) setLoading(false)
    }
  }

  const sendMessage = async (textToSend?: string) => {
    const text = textToSend || messageInput
    if (!text.trim()) return

    setSending(true)
    if (!textToSend) setMessageInput('')

    try {
      const response = await chatApi.sendMessage(matchId, text)
      const newMessage: Message = {
        ...response.message,
        is_mine: true,
        read_at: null
      }
      setMessages(prev => [...prev, newMessage])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send message')
      if (!textToSend) setMessageInput(text)
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Initials generator
  const partnerName = otherUser?.name || 'Roommate'
  const initials = partnerName.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8FAFC] via-white to-blue-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/10">
      <Navigation />

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          
          {/* Top Info Bar / Back */}
          <div className="flex items-center justify-between bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-100 dark:border-gray-800 p-4 rounded-[20px] shadow-sm">
            <div className="flex items-center gap-3">
              <Link href="/chats">
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              
              <div className="flex items-center gap-2.5">
                {otherUser?.profile_image_url ? (
                  <img
                    src={otherUser.profile_image_url}
                    alt={partnerName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
                    {initials}
                  </div>
                )}
                <div>
                  <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-1">
                    {partnerName}
                    <ShieldCheck className="w-4 h-4 text-blue-500 fill-blue-500/10" />
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Active compatibility match</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <Badge className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30 gap-1 rounded-full font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Verified Match
            </Badge>
          </div>

          {/* Safety Hints Banner */}
          <div className="bg-amber-50/70 dark:bg-yellow-950/10 border border-amber-200/50 dark:border-yellow-900/30 px-5 py-3 rounded-[16px] text-xs text-amber-800 dark:text-yellow-500 flex items-start gap-2.5 shadow-sm">
            <ShieldAlert className="w-4.5 h-4.5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Safety Reminder</span>: Never share personal banking details or pay a deposit before inspecting the property in person. Try to meet roommate candidates in well-lit public spots.
            </div>
          </div>

          {/* Chat Container Card */}
          <Card className="border border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-xl rounded-[24px] overflow-hidden backdrop-blur-xl flex flex-col justify-between h-[600px]">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30 dark:bg-gray-950/15">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2">
                  <motion.div
                    className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  <span className="text-xs font-semibold">Decrypting secure chat...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4">
                  <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-3xl">
                    👋
                  </div>
                  <div>
                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">Break the ice</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                      Say hello to {partnerName}! Express interest in scheduling a meeting or discussing the room listing.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.is_mine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4.5 py-3 shadow-sm ${
                          message.is_mine
                            ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-br-none'
                            : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-none border border-gray-100 dark:border-gray-700/60'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{message.content}</p>
                        
                        <div className="flex items-center justify-end gap-1 mt-1.5 opacity-80 text-[10px]">
                          <span>
                            {new Date(message.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          {message.is_mine && (
                            <span className="text-indigo-200 ml-0.5">
                              {message.read_at ? '✓✓ read' : '✓ sent'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Bottom Actions + Input Panel */}
            <div className="border-t border-gray-100 dark:border-gray-800 p-4 space-y-3 bg-white/95 dark:bg-gray-900/95">
              
              {/* Quick Replies Carousel */}
              <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar">
                {QUICK_REPLIES.map((reply, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(reply)}
                    disabled={sending}
                    className="flex-shrink-0 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-800 text-xs font-semibold bg-gray-50/50 hover:bg-indigo-50 hover:border-indigo-200 dark:bg-gray-900 dark:hover:bg-indigo-950/20 dark:hover:border-indigo-900 transition-all text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    {reply}
                  </button>
                ))}
              </div>

              {/* Rich input box */}
              <div className="flex items-center gap-2">
                {/* Media options */}
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-indigo-500" title="Attach file">
                    <Paperclip className="h-4.5 w-4.5" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-indigo-500" title="Share photo">
                    <ImageIcon className="h-4.5 w-4.5" />
                  </Button>
                </div>

                {/* Text entry field */}
                <Input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={`Write a message to ${partnerName}...`}
                  disabled={sending}
                  className="flex-1 h-11 border border-gray-200 dark:border-gray-800 rounded-xl px-4 focus-visible:ring-indigo-500 bg-gray-50/30 dark:bg-gray-950/25"
                />

                {/* Send */}
                <Button
                  onClick={() => sendMessage()}
                  disabled={sending || !messageInput.trim()}
                  className="h-11 w-11 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md shadow-indigo-500/10 p-0"
                >
                  <Send className="h-4.5 w-4.5" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
