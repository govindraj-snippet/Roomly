'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { safetyApi } from '@/lib/api'
import Link from 'next/link'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import { Shield, ShieldAlert, ArrowLeft, Trash2, UserCheck, Users } from 'lucide-react'

interface Block {
  id: string
  blocked_user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
  }
  reason: string | null
  created_at: string
}

export default function BlockedUsersPage() {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [unblocking, setUnblocking] = useState<string | null>(null)

  useEffect(() => {
    loadBlocks()
  }, [])

  const loadBlocks = async () => {
    try {
      setLoading(true)
      const response = await safetyApi.getMyBlocks()
      setBlocks(response.blocks)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load blocked users')
    } finally {
      setLoading(false)
    }
  }

  const handleUnblock = async (blockId: string, userName: string) => {
    if (!confirm(`Are you sure you want to unblock ${userName}?`)) {
      return
    }

    setUnblocking(blockId)
    setSuccessMessage('')

    try {
      await safetyApi.unblockUser(blockId)
      setSuccessMessage(`${userName} has been unblocked`)
      setBlocks(blocks.filter(b => b.id !== blockId))
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to unblock user')
    } finally {
      setUnblocking(null)
    }

    setTimeout(() => setSuccessMessage(''), 3000)
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-4xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp} className="flex items-center gap-4 mb-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" className="rounded-full border border-neutral-200 dark:border-neutral-850 hover:bg-neutral-100 dark:hover:bg-neutral-900">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-black dark:text-white mb-1">
                Blocked Users
              </h1>
              <p className="text-xs text-neutral-550 dark:text-neutral-400">
                Manage users you've blocked from appearing in your roommate search
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Info Alert */}
        <Alert className="mb-6 border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-xl">
          <AlertDescription className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-neutral-450 flex-shrink-0 mt-0.5" />
            <span>
              Blocked users won't appear in your discovery, search results, or be able to send you connection requests.
            </span>
          </AlertDescription>
        </Alert>

        {/* Success message */}
        {successMessage && (
          <div className="mb-4 p-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-850 dark:text-neutral-200 rounded-xl text-xs font-semibold">
            {successMessage}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-955/20 text-red-650 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <LoadingState message="Loading blocked users..." />
        )}

        {/* Empty state */}
        {!loading && blocks.length === 0 && !error && (
          <EmptyState
            emoji="🛡️"
            title="No blocked users"
            description="You haven't blocked anyone yet"
            actionText="Discover People"
            actionHref="/discover"
          />
        )}

        {/* Blocks list */}
        {!loading && blocks.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {blocks.map((block) => (
              <motion.div key={block.id} variants={scaleIn}>
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-all bg-white dark:bg-neutral-900 rounded-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      {/* Profile Image */}
                      <div className="w-16 h-16 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center overflow-hidden shrink-0">
                        {block.blocked_user.profile_image_url ? (
                          <img
                            src={block.blocked_user.profile_image_url}
                            alt={block.blocked_user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Users className="w-6 h-6 text-neutral-400" />
                        )}
                      </div>

                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-base text-black dark:text-white truncate">{block.blocked_user.name}</h3>
                        {block.reason && (
                          <p className="text-xs text-neutral-500 mt-1 italic">
                            Reason: {block.reason.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </p>
                        )}
                        <p className="text-[10px] text-neutral-400 mt-1">
                          Blocked {new Date(block.created_at).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Unblock Button */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnblock(block.id, block.blocked_user.name)}
                        disabled={unblocking === block.id}
                        className="h-9 border-neutral-350 dark:border-neutral-700 text-xs font-semibold rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 shrink-0"
                      >
                        {unblocking === block.id ? 'Unblocking...' : 'Unblock'}
                      </Button>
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
