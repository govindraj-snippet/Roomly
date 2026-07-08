'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { discoveryApi } from '@/lib/api'
import Link from 'next/link'
import { ReportModal } from '@/components/ReportModal'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  Users, Heart, Shield, MessageCircle, AlertCircle,
  UserX, Calendar, Check, Star
} from 'lucide-react'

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
      setIncomingCount(response.total || response.requests?.length || 0)
    } catch (err) {
      // Silently fail
    }
  }

  const handleRemoveRoommate = async (matchId: string, targetName: string) => {
    if (!confirm(`Remove ${targetName} as a roommate connection?\n\nYour chat history will be preserved, but you won't be able to message each other anymore.`)) {
      return
    }

    setActionLoading(matchId)
    setError('')
    setSuccessMessage('')

    try {
      await discoveryApi.removeRoommate(matchId)
      // Immediately remove from local state (functional update avoids stale closure)
      setConnections(prev => prev.filter(c => c.match.id !== matchId))
      setSuccessMessage(`You've removed ${targetName} as a roommate connection`)
      // Also reload from server after a beat to stay in sync
      setTimeout(() => loadConnections(), 800)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to remove connection. Please try again.')
    } finally {
      setActionLoading(null)
    }

    setTimeout(() => setSuccessMessage(''), 4000)
  }

  const handleReport = (userId: string, userName: string) => {
    setReportUserId(userId)
    setReportUserName(userName)
    setReportModalOpen(true)
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-black text-white dark:bg-white dark:text-black'
    return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200'
  }

  const getMatchTypeLabel = (type: string) => {
    switch (type) {
      case 'mutual_connect':
        return { label: 'Mutual Connect', icon: Heart, color: 'bg-neutral-100 text-neutral-850 dark:bg-neutral-800 dark:text-neutral-200 border border-neutral-350 dark:border-neutral-700' }
      case 'super_match':
        return { label: 'Super Match', icon: Star, color: 'bg-black text-white dark:bg-white dark:text-black' }
      case 'chat_request':
        return { label: 'Chat Request', icon: MessageCircle, color: 'bg-neutral-100 text-neutral-755 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700' }
      default:
        return { label: type, icon: Heart, color: 'bg-neutral-50 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-450 border border-neutral-200 dark:border-neutral-700' }
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / 86400000)

    if (diffInDays === 0) return 'Today'
    if (diffInDays === 1) return 'Yesterday'
    if (diffInDays < 7) return `${diffInDays} days ago`
    return date.toLocaleDateString()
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
              My Connections
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              People you've matched with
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
              <Button variant="ghost" className="rounded-b-none border-b-2 border-black dark:border-white text-black dark:text-white bg-neutral-100/50 dark:bg-neutral-900/50 font-semibold h-10 px-4">
                Connections ({connections.length})
              </Button>
            </Link>
            <Link href="/connections/requests">
              <Button variant="ghost" className="rounded-b-none gap-2 text-neutral-500 hover:text-black dark:hover:text-white h-10 px-4">
                Requests
                {incomingCount > 0 && (
                  <Badge className="bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold">{incomingCount}</Badge>
                )}
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Success message */}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center gap-3 text-xs font-semibold"
          >
            <Check className="w-4 h-4 text-neutral-500" />
            {successMessage}
          </motion.div>
        )}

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
          <LoadingState message="Loading your connections..." />
        )}

        {/* Empty state */}
        {!loading && connections.length === 0 && !error && (
          <EmptyState
            emoji="👥"
            title="No connections yet"
            description="Start connecting with people to see your matches here"
            actionText="Discover People"
            actionHref="/discover"
          />
        )}

        {/* Connections list */}
        {!loading && connections.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid gap-4"
          >
            {connections.map((connection) => {
              const matchType = getMatchTypeLabel(connection.match.match_type)
              const MatchTypeIcon = matchType.icon

              return (
                <motion.div key={connection.match.id} variants={scaleIn}>
                  <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-all bg-white dark:bg-neutral-900 rounded-xl">
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                        {/* Profile Image */}
                        <motion.div
                          className="relative shrink-0"
                          whileHover={{ scale: 1.03 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="w-20 h-20 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center overflow-hidden">
                            {connection.user.profile_image_url ? (
                              <img
                                src={connection.user.profile_image_url}
                                alt={connection.user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Users className="w-8 h-8 text-neutral-400" />
                            )}
                          </div>
                          {/* Compatibility Badge */}
                          <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full ${getScoreBgColor(connection.match.compatibility_score)} text-[10px] font-bold shadow-sm border border-neutral-200 dark:border-neutral-850`}>
                            {connection.match.compatibility_score}%
                          </div>
                        </motion.div>

                        {/* User Info */}
                        <div className="flex-1 min-w-0 text-center sm:text-left">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                            <h3 className="font-bold text-lg text-black dark:text-white">{connection.user.name}</h3>
                            <Badge className={`${matchType.color} font-medium py-0.5 self-center sm:self-auto`}>
                              <MatchTypeIcon className="w-3.5 h-3.5 mr-1" />
                              {matchType.label}
                            </Badge>
                          </div>

                          {connection.user.bio && (
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3 line-clamp-2 italic">
                              "{connection.user.bio}"
                            </p>
                          )}

                          <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-neutral-450 dark:text-neutral-500 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              Connected {formatDate(connection.match.matched_at)}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2 w-full sm:w-40 shrink-0">
                          <Link href={`/chats?matchId=${connection.match.id}`} className="w-full">
                            <Button
                              size="sm"
                              className="w-full h-9 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold rounded-lg shadow-sm"
                            >
                              <MessageCircle className="w-4 h-4 mr-2" />
                              Message
                            </Button>
                          </Link>
                          <Link href={`/profile/${connection.user.id}`} className="w-full">
                            <Button size="sm" variant="outline" className="w-full h-9 border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800">
                              View Profile
                            </Button>
                          </Link>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="flex-1 h-9 text-red-650 hover:text-red-750 hover:bg-red-50 dark:hover:bg-red-950/20 border border-neutral-200 dark:border-neutral-800"
                              onClick={() => handleReport(connection.user.id, connection.user.name)}
                            >
                              <AlertCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="flex-1 h-9 text-neutral-500 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-[10px] font-bold gap-1"
                              onClick={() => handleRemoveRoommate(connection.match.id, connection.user.name)}
                              disabled={actionLoading === connection.match.id}
                              title="Remove roommate connection"
                            >
                              {actionLoading === connection.match.id ? (
                                <motion.div
                                  className="w-4 h-4 border-2 border-neutral-600 border-t-transparent rounded-full"
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                />
                              ) : (
                                <UserX className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </main>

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
