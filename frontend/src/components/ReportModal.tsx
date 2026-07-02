'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { safetyApi } from '@/lib/api'
import { X } from 'lucide-react'

interface ReportModalProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  userName: string
  matchId?: string
}

const REPORT_REASONS = [
  { value: 'harassment', label: 'Harassment' },
  { value: 'inappropriate_behavior', label: 'Inappropriate Behavior' },
  { value: 'fake_profile', label: 'Fake Profile' },
  { value: 'scam', label: 'Scam' },
  { value: 'other', label: 'Other' }
]

export function ReportModal({ isOpen, onClose, userId, userName, matchId }: ReportModalProps) {
  const [reason, setReason] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async () => {
    if (!reason) {
      setError('Please select a reason')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess(false)

    try {
      await safetyApi.createReport({
        reported_user_id: userId,
        reason,
        description: description || undefined,
        match_id: matchId
      })
      setSuccess(true)
      setTimeout(() => {
        onClose()
        // Reset form
        setReason('')
        setDescription('')
        setSuccess(false)
      }, 2000)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit report')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Report {userName}</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {success ? (
            <div className="p-4 bg-green-100 text-green-700 rounded text-center">
              Report submitted successfully. We'll review it shortly.
            </div>
          ) : (
            <>
              <div>
                <Label htmlFor="reason">Reason *</Label>
                <select
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="">Select a reason</option>
                  {REPORT_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide additional details about the issue..."
                  rows={4}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-100 text-red-700 rounded text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={submitting || !reason}
                  className="flex-1"
                >
                  {submitting ? 'Submitting...' : 'Submit Report'}
                </Button>
                <Button variant="outline" onClick={onClose} disabled={submitting}>
                  Cancel
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
