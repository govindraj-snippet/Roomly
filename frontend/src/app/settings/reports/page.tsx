'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { safetyApi } from '@/lib/api'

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

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  under_review: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-800',
  dismissed: 'bg-gray-100 text-gray-800'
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
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">My Reports</h1>
            <p className="text-gray-600">View the status of reports you've filed</p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading reports...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && reports.length === 0 && !error && (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-xl font-semibold mb-2">No reports filed</h3>
                <p className="text-gray-600">
                  If you encounter any issues with other users, you can report them
                </p>
              </CardContent>
            </Card>
          )}

          {/* Reports list */}
          {!loading && reports.length > 0 && (
            <div className="space-y-4">
              {reports.map((report) => (
                <Card key={report.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{report.reported_user.name}</h3>
                        <p className="text-sm text-gray-600">
                          {REASON_LABELS[report.reason] || report.reason}
                        </p>
                      </div>
                      <Badge className={STATUS_COLORS[report.status]}>
                        {report.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </Badge>
                    </div>

                    {report.description && (
                      <p className="text-sm text-gray-700 mb-3 bg-gray-50 p-3 rounded">
                        {report.description}
                      </p>
                    )}

                    <div className="text-xs text-gray-400">
                      Filed {new Date(report.created_at).toLocaleString()}
                      {report.resolved_at && (
                        <span> • Resolved {new Date(report.resolved_at).toLocaleDateString()}</span>
                      )}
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
