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
import { Users, Bookmark, Star, ArrowRight } from 'lucide-react'

interface Shortlist {
  user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
  }
  shortlisted_at: string
}

export default function ShortlistsPage() {
  const [shortlists, setShortlists] = useState<Shortlist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadShortlists()
  }, [])

  const loadShortlists = async () => {
    try {
      setLoading(true)
      const response = await discoveryApi.getMyShortlists()
      setShortlists(response.shortlists)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load shortlists')
    } finally {
      setLoading(false)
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
              My Shortlists
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              People you've saved for later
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
              <Button variant="ghost" className="rounded-b-none text-neutral-500 hover:text-black dark:hover:text-white h-10 px-4">
                Requests
              </Button>
            </Link>
            <Link href="/connections/shortlists">
              <Button variant="ghost" className="rounded-b-none border-b-2 border-black dark:border-white text-black dark:text-white bg-neutral-100/50 dark:bg-neutral-900/50 font-semibold h-10 px-4">
                Shortlists ({shortlists.length})
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-800 text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <LoadingState message="Loading shortlists..." />
        )}

        {/* Empty state */}
        {!loading && shortlists.length === 0 && !error && (
          <EmptyState
            emoji="⭐"
            title="No shortlists yet"
            description="Save people you're interested in to view them later"
            actionText="Discover People"
            actionHref="/discover"
          />
        )}

        {/* Shortlists list */}
        {!loading && shortlists.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {shortlists.map((item) => (
              <motion.div key={item.user.id} variants={scaleIn}>
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-all bg-white dark:bg-neutral-900 rounded-xl">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Profile Image */}
                      <div className="w-16 h-16 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 flex items-center justify-center overflow-hidden shrink-0">
                        {item.user.profile_image_url ? (
                          <img
                            src={item.user.profile_image_url}
                            alt={item.user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Users className="w-6 h-6 text-neutral-400" />
                        )}
                      </div>

                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-base text-black dark:text-white mb-1 truncate">{item.user.name}</h3>
                        {item.user.bio && (
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2 line-clamp-2 italic">
                            "{item.user.bio}"
                          </p>
                        )}
                        <p className="text-[10px] text-neutral-400">
                          Saved {new Date(item.shortlisted_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-850">
                      <Link href="/discover" className="w-full">
                        <Button size="sm" className="w-full h-9 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold rounded-lg shadow-sm">
                          View in Discover <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                        </Button>
                      </Link>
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
