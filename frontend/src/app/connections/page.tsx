'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { discoveryApi, safetyApi } from '@/lib/api'
import Link from 'next/link'
import { ReportModal } from '@/components/ReportModal'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  Users, Heart, Shield, MessageCircle, AlertCircle,
  UserX, Calendar, TrendingUp, Check, Star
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
      setIncomingCount(response.total)
    } catch (err) {
      // Silently fail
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
    if (score >= 80) return 'from-green-500 to-emerald-500'
    if (score >= 60) return 'from-blue-500 to-cyan-500'
    return 'from-gray-500 to-slate-500'
  }

  const getMatchTypeLabel = (type: string) => {
    switch (type) {
      case 'mutual_connect':
        return { label: 'Mutual Connect', icon: Heart, color: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' }
      case 'super_match':
        return { label: 'Super Match', icon: Star, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' }
      case 'chat_request':
        return { label: 'Chat Request', icon: MessageCircle, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' }
      default:
        return { label: type, icon: Heart, color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' }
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
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/20">
      <Navigation />

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 -right-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-1/4 -left-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.45, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </div>

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-5xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp}>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              My <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 dark:from-purple-400 dark:via-blue-400 dark:to-cyan-400">Connections</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              People you've matched with
            </p>
          </motion.div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          className="mb-6 border-b border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex gap-1">
            <Link href="/connections">
              <Button variant="ghost" className="rounded-b-none border-b-2 border-blue-500 text-blue-600 bg-blue-50/50 dark:bg-blue-950/20">
                Connections ({connections.length})
              </Button>
            </Link>
            <Link href="/connections/requests">
              <Button variant="ghost" className="rounded-b-none gap-2">
                Requests
                {incomingCount > 0 && (
                  <Badge className="bg-red-500 text-white">{incomingCount}</Badge>
                )}
              </Button>
            </Link>
            <Link href="/connections/shortlists">
              <Button variant="ghost" className="rounded-b-none">
                Shortlists
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Success message */}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 rounded-xl border border-green-200 dark:border-green-800 flex items-center gap-3"
          >
            <Check className="w-5 h-5" />
            {successMessage}
          </motion.div>
        )}

        {/* Error message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5" />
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
            className="grid gap-6"
          >
            {connections.map((connection) => {
              const matchType = getMatchTypeLabel(connection.match.match_type)
              const MatchTypeIcon = matchType.icon

              return (
                <motion.div key={connection.match.id} variants={scaleIn}>
                  <Card className="border-0 shadow-xl hover:shadow-2xl transition-all bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-6">
                        {/* Profile Image */}
                        <motion.div
                          className="relative"
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 p-0.5">
                            {connection.user.profile_image_url ? (
                              <img
                                src={connection.user.profile_image_url}
                                alt={connection.user.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                <Users className="w-10 h-10 text-gray-400" />
                              </div>
                            )}
                          </div>
                          {/* Compatibility Badge */}
                          <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-br ${getScoreColor(connection.match.compatibility_score)} text-white text-xs font-semibold shadow`}>
                            {connection.match.compatibility_score}%
                          </div>
                        </motion.div>

                        {/* User Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <h3 className="font-bold text-xl">{connection.user.name}</h3>
                            <Badge className={matchType.color}>
                              <MatchTypeIcon className="w-3 h-3 mr-1" />
                              {matchType.label}
                            </Badge>
                          </div>

                          {connection.user.bio && (
                            <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                              {connection.user.bio}
                            </p>
                          )}

                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              Connected {formatDate(connection.match.matched_at)}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2">
                          <Link href={`/chats/${connection.match.id}`} className="w-full">
                            <Button
                              size="sm"
                              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow"
                            >
                              <MessageCircle className="w-4 h-4 mr-2" />
                              Message
                            </Button>
                          </Link>
                          <Link href={`/profile/${connection.user.id}`} className="w-full">
                            <Button size="sm" variant="outline" className="w-full">
                              View Profile
                            </Button>
                          </Link>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                              onClick={() => handleReport(connection.user.id, connection.user.name)}
                            >
                              <AlertCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="flex-1 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                              onClick={() => handleBlock(connection.user.id, connection.user.name)}
                              disabled={actionLoading === connection.user.id}
                            >
                              {actionLoading === connection.user.id ? (
                                <motion.div
                                  className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full"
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
