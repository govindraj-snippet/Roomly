'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { discoveryApi, safetyApi } from '@/lib/api'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { ReportModal } from '@/components/ReportModal'

interface Connection {
  match: {
    id: string
    match_type: string
    status: string
    compatibility_score: number
    matched_at: string
  }
  user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
  }
}

export default function ConnectionsPage() {
  const [connections, setConnections] = useState<Connection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [incomingCount, setIncomingCount] = useState(0)
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [reportUserId, setReportUserId] = useState('')
  const [reportUserName, setReportUserName] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    loadConnections()
    loadIncomingCount()
  }, [])

  const loadConnections = async () => {
    try {
      setLoading(true)
      const response = await discoveryApi.getMyConnections()
      setConnections(response.connections)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load connections')
    } finally {
      setLoading(false)
    }
  }

  const loadIncomingCount = async () => {
    try {
      const response = await discoveryApi.getIncomingRequests()
      setIncomingCount(response.total)
    } catch (err) {
      // Silently fail - don't show error for count loading
    }
  }

  const handleBlock = async (targetId: string, targetName: string) => {
    if (!confirm(`Block ${targetName}? This will remove them from your connections and they won't be able to message you.`)) {
      return
    }

    setActionLoading(targetId)
    setSuccessMessage('')

    try {
      await safetyApi.blockUser(targetId)
      setSuccessMessage(`${targetName} has been blocked`)
      setTimeout(() => {
        setConnections(connections.filter(c => c.user.id !== targetId))
      }, 500)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to block user')
    } finally {
      setActionLoading(null)
    }

    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const handleReport = (userId: string, userName: string) => {
    setReportUserId(userId)
    setReportUserName(userName)
    setReportModalOpen(true)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-blue-600'
    return 'text-gray-600'
  }

  const getMatchTypeLabel = (type: string) => {
    switch (type) {
      case 'mutual_connect':
        return 'Mutual Connect'
      case 'super_match':
        return 'Super Match'
      case 'chat_request':
        return 'Chat Request'
      default:
        return type
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">My Connections</h1>
            <p className="text-gray-600">People you've matched with</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b">
            <Link href="/connections">
              <button className="px-4 py-2 border-b-2 border-blue-500 text-blue-600 font-semibold">
                Connections ({connections.length})
              </button>
            </Link>
            <Link href="/connections/requests">
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800 flex items-center gap-2">
                Requests
                {incomingCount > 0 && (
                  <Badge className="bg-red-500 text-white">{incomingCount}</Badge>
                )}
              </button>
            </Link>
            <Link href="/connections/shortlists">
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800">
                Shortlists
              </button>
            </Link>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Success message */}
          {successMessage && (
            <div className="mb-6 p-4 bg-green-100 text-green-700 rounded animate-pulse">
              {successMessage}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading connections...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && connections.length === 0 && !error && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-xl font-semibold mb-2">No connections yet</h3>
              <p className="text-gray-600 mb-4">
                Start connecting with people to see your matches here
              </p>
              <Link href="/discover">
                <Button>Discover People</Button>
              </Link>
            </div>
          )}

          {/* Connections list */}
          {!loading && connections.length > 0 && (
            <div className="space-y-4">
              {connections.map((connection) => (
                <Card key={connection.match.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Profile Image */}
                      {connection.user.profile_image_url ? (
                        <img
                          src={connection.user.profile_image_url}
                          alt={connection.user.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-2xl">👤</span>
                        </div>
                      )}

                      {/* User Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{connection.user.name}</h3>
                          <span className={`text-sm font-semibold ${getScoreColor(connection.match.compatibility_score)}`}>
                            {connection.match.compatibility_score}% compatible
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {getMatchTypeLabel(connection.match.match_type)}
                        </p>
                        {connection.user.bio && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {connection.user.bio}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-2">
                          Connected {new Date(connection.match.matched_at).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2">
                        <Link href={`/chats/${connection.match.id}`} className="w-full">
                          <Button size="sm" className="w-full">
                            Message
                          </Button>
                        </Link>
                        <Button size="sm" variant="outline">
                          View Profile
                        </Button>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 flex-1"
                            onClick={() => handleReport(connection.user.id, connection.user.name)}
                          >
                            Report
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-gray-600 hover:bg-gray-100 flex-1"
                            onClick={() => handleBlock(connection.user.id, connection.user.name)}
                            disabled={actionLoading === connection.user.id}
                          >
                            {actionLoading === connection.user.id ? '...' : 'Block'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        userId={reportUserId}
        userName={reportUserName}
      />
    </div>
  )
}
