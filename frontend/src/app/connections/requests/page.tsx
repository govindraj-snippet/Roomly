'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { discoveryApi } from '@/lib/api'
import Link from 'next/link'

interface IncomingRequest {
  user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
    is_verified: boolean
  }
  action: {
    type: string
    sent_at: string
  }
}

export default function IncomingRequestsPage() {
  const [requests, setRequests] = useState<IncomingRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      setLoading(true)
      const response = await discoveryApi.getIncomingRequests()
      setRequests(response.requests)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load requests')
    } finally {
      setLoading(false)
    }
  }

  const handleRespond = async (targetId: string, action: 'connect' | 'pass') => {
    setActionLoading(targetId)

    try {
      if (action === 'connect') {
        await discoveryApi.connectUser(targetId)
      } else {
        await discoveryApi.passUser(targetId)
      }

      // Remove the request from the list
      setRequests(requests.filter(req => req.user.id !== targetId))
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Action failed')
    } finally {
      setActionLoading(null)
    }
  }

  const getActionLabel = (type: string) => {
    switch (type) {
      case 'connect':
        return 'wants to connect'
      case 'super_match':
        return 'sent you a Super Match 💜'
      default:
        return `sent a ${type}`
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Incoming Requests</h1>
            <p className="text-gray-600">People who want to connect with you</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b">
            <Link href="/connections">
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800">
                Connections
              </button>
            </Link>
            <Link href="/connections/shortlists">
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800">
                Shortlists
              </button>
            </Link>
            <Link href="/connections/requests">
              <button className="px-4 py-2 border-b-2 border-blue-500 text-blue-600 font-semibold">
                Requests ({requests.length})
              </button>
            </Link>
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
              <p className="mt-2 text-gray-600">Loading requests...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && requests.length === 0 && !error && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold mb-2">No incoming requests</h3>
              <p className="text-gray-600 mb-4">
                When people send you connection requests, they'll appear here
              </p>
              <Link href="/discover">
                <Button>Discover People</Button>
              </Link>
            </div>
          )}

          {/* Requests list */}
          {!loading && requests.length > 0 && (
            <div className="space-y-4">
              {requests.map((request) => (
                <Card key={request.user.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Profile Image */}
                      {request.user.profile_image_url ? (
                        <img
                          src={request.user.profile_image_url}
                          alt={request.user.name}
                          className="w-20 h-20 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-3xl">👤</span>
                        </div>
                      )}

                      {/* User Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-xl">{request.user.name}</h3>
                          {request.user.is_verified && (
                            <span className="text-xs text-blue-600">✓ Verified</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {getActionLabel(request.action.type)}
                        </p>
                        {request.user.bio && (
                          <p className="text-sm text-gray-700 line-clamp-2">
                            {request.user.bio}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-2">
                          Request sent {new Date(request.action.sent_at).toLocaleString()}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleRespond(request.user.id, 'connect')}
                          disabled={actionLoading === request.user.id}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {actionLoading === request.user.id ? '...' : '✓ Accept'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRespond(request.user.id, 'pass')}
                          disabled={actionLoading === request.user.id}
                        >
                          {actionLoading === request.user.id ? '...' : '✕ Decline'}
                        </Button>
                        <Link
                          href={`/discover/${request.user.id}`}
                          className="text-center text-sm text-blue-600 hover:underline mt-1"
                        >
                          View Profile
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
