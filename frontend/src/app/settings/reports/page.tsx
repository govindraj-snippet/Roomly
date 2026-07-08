'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { safetyApi } from '@/lib/api'
import Link from 'next/link'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import { ShieldAlert, ArrowLeft, Clock, Check, Eye } from 'lucide-react'

interface Report {
  id: string
  reported_user: {
    id: string
    name: string
  }
  reason: string
  description: string | null
  status: string
  created_at: string
  resolved_at: string | null
}

const REASON_LABELS: Record<string, string> = {
  harassment: 'Harassment',
  inappropriate_behavior: 'Inappropriate Behavior',
  fake_profile: 'Fake Profile',
  scam: 'Scam',
  other: 'Other'
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700' },
  under_review: { label: 'Under Review', className: 'bg-neutral-100 text-neutral-800 dark:bg-neutral-850 dark:text-neutral-300 border border-neutral-350 dark:border-neutral-705' },
  resolved: { label: 'Resolved', className: 'bg-black text-white dark:bg-white dark:text-black font-bold' },
  dismissed: { label: 'Dismissed', className: 'bg-neutral-50 text-neutral-400 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800' }
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      setLoading(true)
      const response = await safetyApi.getMyReports()
      setReports(response.reports)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load reports')
    } finally {
      setLoading(false)
    }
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
                My Reports
              </h1>
              <p className="text-xs text-neutral-550 dark:text-neutral-400">
                View the status of safety reports you've filed
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-3 bg-red-50 dark:bg-red-955/20 text-red-655 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <LoadingState message="Loading reports..." />
        )}

        {/* Empty state */}
        {!loading && reports.length === 0 && !error && (
          <EmptyState
            emoji="📋"
            title="No reports filed"
            description="If you encounter any issues with other users, you can report them directly from their profile card"
            actionText="Discover People"
            actionHref="/discover"
          />
        )}

        {/* Reports list */}
        {!loading && reports.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {reports.map((report) => {
              const status = STATUS_CONFIG[report.status] || { label: report.status, className: 'bg-neutral-100 text-neutral-500' }
              return (
                <motion.div key={report.id} variants={scaleIn}>
                  <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-all bg-white dark:bg-neutral-900 rounded-xl">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
                        <div>
                          <h3 className="font-bold text-base text-black dark:text-white">{report.reported_user.name}</h3>
                          <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider mt-0.5">
                            {REASON_LABELS[report.reason] || report.reason}
                          </p>
                        </div>
                        <Badge className={`${status.className} text-[10px] font-bold py-0.5`}>
                          {status.label}
                        </Badge>
                      </div>

                      {report.description && (
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-4 bg-neutral-50 dark:bg-neutral-950 p-3 rounded-lg border border-neutral-100 dark:border-neutral-850 italic">
                          "{report.description}"
                        </p>
                      )}

                      <div className="text-[10px] text-neutral-405 font-medium flex items-center gap-1.5 border-t border-neutral-100 dark:border-neutral-850 pt-3">
                        <Clock className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Filed {new Date(report.created_at).toLocaleString()}</span>
                        {report.resolved_at && (
                          <>
                            <span className="text-neutral-300">•</span>
                            <span className="text-neutral-700 dark:text-neutral-300 font-bold">Resolved {new Date(report.resolved_at).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </main>
    </div>
  )
}
