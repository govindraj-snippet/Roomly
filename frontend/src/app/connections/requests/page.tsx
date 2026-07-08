'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { discoveryApi } from '@/lib/api'
import Link from 'next/link'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import { Users, Heart, MessageCircle, AlertCircle, X, Check, Star } from 'lucide-react'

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
        return 'sent you a Super Match ⚡'
      default:
        return `sent a ${type}`
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-5xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp}>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-black dark:text-white mb-2">
              Incoming Requests
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              People who want to connect with you
            </p>
          </motion.div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          className="mb-6 border-b border-neutral-200 dark:border-neutral-800"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex gap-1">
            <Link href="/connections">
              <Button variant="ghost" className="rounded-b-none text-neutral-500 hover:text-black dark:hover:text-white h-10 px-4">
                Connections
              </Button>
            </Link>
            <Link href="/connections/requests">
              <Button variant="ghost" className="rounded-b-none border-b-2 border-black dark:border-white text-black dark:text-white bg-neutral-100/50 dark:bg-neutral-900/50 font-semibold h-10 px-4">
                Requests ({requests.length})
              </Button>
            </Link>
            <Link href="/connections/shortlists">
              <Button variant="ghost" className="rounded-b-none text-neutral-500 hover:text-black dark:hover:text-white h-10 px-4">
                Shortlists
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800 flex items-center gap-3 text-xs font-semibold"
          >
            <AlertCircle className="w-4 h-4" />
            {error}
          </motion.div>
        )}

        {/* Loading state */}
        {loading && (
          <LoadingState message="Loading requests..." />
        )}

        {/* Empty state */}
        {!loading && requests.length === 0 && !error && (
          <EmptyState
            emoji="📭"
            title="No incoming requests"
            description="When people send you connection requests, they'll appear here"
            actionText="Discover People"
            actionHref="/discover"
          />
        )}

        {/* Requests list */}
        {!loading && requests.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid gap-4"
          >
            {requests.map((request) => (
              <motion.div key={request.user.id} variants={scaleIn}>
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-all bg-white dark:bg-neutral-900 rounded-xl">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                      {/* Profile Image */}
                      <div className="w-20 h-20 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center overflow-hidden shrink-0">
                        {request.user.profile_image_url ? (
                          <img
                            src={request.user.profile_image_url}
                            alt={request.user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Users className="w-8 h-8 text-neutral-400" />
                        )}
                      </div>

                      {/* User Info */}
                      <div className="flex-1 min-w-0 text-center sm:text-left">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg text-black dark:text-white">{request.user.name}</h3>
                          {request.user.is_verified && (
                            <Badge className="bg-neutral-100 dark:bg-neutral-850 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 py-0.5 self-center sm:self-auto font-medium">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-450 font-bold uppercase tracking-wide mb-2">
                          {getActionLabel(request.action.type)}
                        </p>
                        {request.user.bio && (
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2 italic">
                            "{request.user.bio}"
                          </p>
                        )}
                        <p className="text-[10px] text-neutral-400">
                          Request sent {new Date(request.action.sent_at).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2 w-full sm:w-40 shrink-0">
                        <Button
                          size="sm"
                          onClick={() => handleRespond(request.user.id, 'connect')}
                          disabled={actionLoading === request.user.id}
                          className="w-full h-9 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold rounded-lg shadow-sm"
                        >
                          {actionLoading === request.user.id ? '...' : 'Accept'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRespond(request.user.id, 'pass')}
                          disabled={actionLoading === request.user.id}
                          className="w-full h-9 border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800"
                        >
                          {actionLoading === request.user.id ? '...' : 'Decline'}
                        </Button>
                        <Link href={`/profile/${request.user.id}`} className="text-center text-xs text-neutral-500 hover:text-black dark:hover:text-white hover:underline mt-1 font-semibold">
                          View Profile
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  )
}
