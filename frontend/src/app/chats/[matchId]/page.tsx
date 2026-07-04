'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Send } from 'lucide-react'
import { chatApi } from '@/lib/api'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'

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
          // In a real app, you'd fetch user details. For now, use what we have
          const firstMsg = response.messages[0]
          setOtherUser({
            id: otherUserId,
            name: 'Match Partner', // Would fetch from API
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
      // Restore the message on error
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
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-4 flex items-center gap-4">
            <Link href="/chats">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{otherUser?.name || 'Chat'}</h1>
              <p className="text-sm text-gray-600">Start a conversation</p>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Chat Card */}
          <Card>
            <CardContent className="p-0">
              {/* Messages Area */}
              <div className="h-[500px] overflow-y-auto p-4 space-y-4">
                {loading ? (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-2 text-gray-600">Loading messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">💬</div>
                    <h3 className="text-xl font-semibold mb-2">Start the conversation</h3>
                    <p className="text-gray-600">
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
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          message.is_mine
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        <p>{message.content}</p>
                        <p className={`text-xs mt-1 ${
                          message.is_mine ? 'text-blue-200' : 'text-gray-500'
                        }`}>
                          {new Date(message.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                          {message.is_mine && message.read_at && ' ✓✓'}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    disabled={sending}
                    className="flex-1"
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={sending || !messageInput.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
