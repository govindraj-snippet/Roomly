'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { chatApi } from '@/lib/api'
import Link from 'next/link'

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Messages</h1>
            <p className="text-gray-600">Chat with your matches</p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading chats...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && matches.length === 0 && !error && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-xl font-semibold mb-2">No conversations yet</h3>
              <p className="text-gray-600 mb-4">
                Connect with people to start chatting
              </p>
              <Link href="/discover">
                <Button>Discover People</Button>
              </Link>
            </div>
          )}

          {/* Chats list */}
          {!loading && matches.length > 0 && (
            <div className="space-y-2">
              {matches.map((chat) => (
                <Link key={chat.match.id} href={`/chats/${chat.match.id}`}>
                  <Card className="hover:bg-gray-50 transition-colors cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* Profile Image */}
                        {chat.other_user.profile_image_url ? (
                          <img
                            src={chat.other_user.profile_image_url}
                            alt={chat.other_user.name}
                            className="w-14 h-14 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-2xl">👤</span>
                          </div>
                        )}

                        {/* User Info & Last Message */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{chat.other_user.name}</h3>
                            {chat.unread_count > 0 && (
                              <Badge className="bg-blue-600 text-white">
                                {chat.unread_count}
                              </Badge>
                            )}
                          </div>
                          {chat.last_message ? (
                            <div className="flex items-center gap-2">
                              <p className="text-sm text-gray-600 truncate">
                                {chat.last_message.sender_id === chat.other_user.id ? '' : 'You: '}
                                {chat.last_message.content}
                              </p>
                              <span className="text-xs text-gray-400 whitespace-nowrap">
                                {chat.last_message.created_at
                                  ? new Date(chat.last_message.created_at).toLocaleDateString()
                                  : ''}
                              </span>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-400">No messages yet</p>
                          )}
                        </div>

                        {/* Compatibility Score */}
                        <div className="text-right">
                          <div className={`text-sm font-semibold ${
                            chat.match.compatibility_score >= 70 ? 'text-green-600' :
                            chat.match.compatibility_score >= 50 ? 'text-blue-600' :
                            'text-gray-500'
                          }`}>
                            {chat.match.compatibility_score}%
                          </div>
                          <p className="text-xs text-gray-400">match</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
