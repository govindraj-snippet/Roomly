'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Send } from 'lucide-react'
import { chatApi } from '@/lib/api'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'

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

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Poll for new messages every 3 seconds
  useEffect(() => {
    loadMessages()

    const interval = setInterval(() => {
      loadMessages(false) // Don't show loading indicator during polling
    }, 3000)

    return () => clearInterval(interval)
  }, [matchId])

  const loadMessages = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      const response = await chatApi.getMessages(matchId)

      setMessages(response.messages)

      // Extract other user info from messages
      if (response.messages.length > 0) {
        const otherUserId = response.messages.find((m: Message) => !m.is_mine)?.sender_id
        if (otherUserId) {
          setOtherUser({
            id: otherUserId,
            name: 'Match Partner', // In a real app, would fetch from API or database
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

  const sendMessage = async () => {
    if (!messageInput.trim()) return

    setSending(true)
    const content = messageInput
    setMessageInput('')

    try {
      const response = await chatApi.sendMessage(matchId, content)

      // Add the new message to the list
      const newMessage: Message = {
        ...response.message,
        is_mine: true,
        read_at: null
      }
      setMessages(prev => [...prev, newMessage])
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
      sendMessage()
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/chats">
            <Button variant="ghost" size="sm" className="hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-black dark:text-white">{otherUser?.name || 'Chat'}</h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Start a conversation</p>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Chat Card */}
        <Card className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden shadow-sm">
          <CardContent className="p-0">
            {/* Messages Area */}
            <div className="h-[460px] overflow-y-auto p-4 space-y-4">
              {loading ? (
                <LoadingState message="Loading messages..." />
              ) : messages.length === 0 ? (
                <div className="text-center py-16 flex flex-col items-center">
                  <div className="text-5xl mb-4">💬</div>
                  <h3 className="text-lg font-bold text-black dark:text-white mb-2">Start the conversation</h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-xs">
                    Say hello and break the ice!
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.is_mine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                        message.is_mine
                          ? 'bg-black text-white dark:bg-white dark:text-black rounded-tr-none'
                          : 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200 rounded-tl-none border border-neutral-200 dark:border-neutral-800'
                      }`}
                    >
                      <p className="leading-relaxed break-words">{message.content}</p>
                      <p className={`text-[9px] mt-1 text-right select-none ${
                        message.is_mine 
                          ? 'text-neutral-300 dark:text-neutral-600' 
                          : 'text-neutral-400 dark:text-neutral-550'
                      }`}>
                        {new Date(message.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                        {message.is_mine && message.read_at && ' • Read'}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-neutral-200 dark:border-neutral-800 p-4 bg-neutral-50/50 dark:bg-neutral-900/50">
              <div className="flex gap-2">
                <Input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message..."
                  disabled={sending}
                  className="flex-1 h-10 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                />
                <Button
                  onClick={sendMessage}
                  disabled={sending || !messageInput.trim()}
                  className="w-10 h-10 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white rounded-lg flex items-center justify-center shrink-0 shadow-sm"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
