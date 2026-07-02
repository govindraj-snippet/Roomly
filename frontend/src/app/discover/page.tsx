'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { matchesApi, discoveryApi, safetyApi, type Match } from '@/lib/api'
import Link from 'next/link'
import { ReportModal } from '@/components/ReportModal'

export default function DiscoverPage() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [reportUserId, setReportUserId] = useState('')
  const [reportUserName, setReportUserName] = useState('')
  const [filters, setFilters] = useState({
    city: '',
    min_budget: '',
    max_budget: ''
  })

  useEffect(() => {
    loadMatches()
  }, [])

  const loadMatches = async () => {
    try {
      setLoading(true)
      const response = await matchesApi.getMatches({
        limit: 20
      })
      setMatches(response.matches)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load matches')
    } finally {
      setLoading(false)
    }
  }

  const handleFilter = async () => {
    try {
      setLoading(true)
      const response = await matchesApi.getMatches({
        city: filters.city || undefined,
        min_budget: filters.min_budget ? parseInt(filters.min_budget) : undefined,
        max_budget: filters.max_budget ? parseInt(filters.max_budget) : undefined,
        limit: 20
      })
      setMatches(response.matches)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load matches')
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setFilters({ city: '', min_budget: '', max_budget: '' })
    loadMatches()
  }

  const handleAction = async (targetId: string, action: 'connect' | 'shortlist' | 'pass' | 'super') => {
    setActionLoading(targetId)
    setSuccessMessage('')

    try {
      let response
      switch (action) {
        case 'connect':
          response = await discoveryApi.connectUser(targetId)
          break
        case 'shortlist':
          response = await discoveryApi.shortlistUser(targetId)
          break
        case 'pass':
          response = await discoveryApi.passUser(targetId)
          break
        case 'super':
          response = await discoveryApi.superMatchUser(targetId)
          break
      }

      // Show success message
      if (response.match_created) {
        setSuccessMessage(`🎉 ${response.message} - Match created!`)
      } else {
        setSuccessMessage(response.message)
      }

      // If pass action, remove the card after a delay
      if (action === 'pass') {
        setTimeout(() => {
          setMatches(matches.filter(m => m.user.id !== targetId))
        }, 500)
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Action failed')
    } finally {
      setActionLoading(null)
    }

    // Clear success message after 3 seconds
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const handleBlock = async (targetId: string, targetName: string) => {
    if (!confirm(`Block ${targetName}? They won't appear in your search results anymore.`)) {
      return
    }

    setActionLoading(targetId)
    setSuccessMessage('')

    try {
      await safetyApi.blockUser(targetId)
      setSuccessMessage(`${targetName} has been blocked`)
      setTimeout(() => {
        setMatches(matches.filter(m => m.user.id !== targetId))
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
    if (score >= 80) return 'text-green-600 bg-green-100'
    if (score >= 60) return 'text-blue-600 bg-blue-100'
    if (score >= 40) return 'text-yellow-600 bg-yellow-100'
    return 'text-gray-600 bg-gray-100'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match'
    if (score >= 60) return 'Good Match'
    if (score >= 40) return 'Moderate Match'
    return 'Low Compatibility'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Discover Roommates</h1>
            <p className="text-gray-600">Find compatible roommates based on lifestyle preferences</p>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    placeholder="e.g., Bangalore"
                  />
                </div>
                <div>
                  <Label htmlFor="min_budget">Min Budget (₹)</Label>
                  <Input
                    id="min_budget"
                    type="number"
                    value={filters.min_budget}
                    onChange={(e) => setFilters({ ...filters, min_budget: e.target.value })}
                    placeholder="5000"
                  />
                </div>
                <div>
                  <Label htmlFor="max_budget">Max Budget (₹)</Label>
                  <Input
                    id="max_budget"
                    type="number"
                    value={filters.max_budget}
                    onChange={(e) => setFilters({ ...filters, max_budget: e.target.value })}
                    placeholder="25000"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Button onClick={handleFilter} className="flex-1">
                    Apply Filters
                  </Button>
                  <Button onClick={clearFilters} variant="outline">
                    Clear
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Success message */}
          {successMessage && (
            <div className="mb-6 p-4 bg-green-100 text-green-700 rounded animate-pulse">
              {successMessage}
            </div>
          )}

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
              <p className="mt-2 text-gray-600">Loading matches...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && matches.length === 0 && !error && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-2">No matches found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your filters or complete your preferences to see more matches
              </p>
              <Link href="/preferences">
                <Button>Complete Preferences</Button>
              </Link>
            </div>
          )}

          {/* Matches grid */}
          {!loading && matches.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matches.map((match) => (
                <Card key={match.user.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{match.user.name}</h3>
                        {match.user.is_verified && (
                          <span className="text-xs text-blue-600">✓ Verified</span>
                        )}
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(match.compatibility_score)}`}>
                        {match.compatibility_score}%
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{getScoreLabel(match.compatibility_score)}</p>
                  </CardHeader>
                  <CardContent>
                    {/* Profile Image */}
                    {match.user.profile_image_url ? (
                      <img
                        src={match.user.profile_image_url}
                        alt={match.user.name}
                        className="w-full h-32 object-cover rounded mb-3"
                      />
                    ) : (
                      <div className="w-full h-32 bg-gray-200 rounded mb-3 flex items-center justify-center">
                        <span className="text-4xl">👤</span>
                      </div>
                    )}

                    {/* Bio */}
                    {match.user.bio && (
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {match.user.bio}
                      </p>
                    )}

                    {/* Location */}
                    {match.preferences.preferred_city && (
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <span className="mr-1">📍</span>
                        {match.preferences.preferred_city}
                        {match.preferences.preferred_areas.length > 0 && (
                          <span className="ml-1">
                            ({match.preferences.preferred_areas.slice(0, 2).join(', ')})
                          </span>
                        )}
                      </div>
                    )}

                    {/* Budget */}
                    {match.preferences.min_rent_budget && match.preferences.max_rent_budget && (
                      <div className="flex items-center text-sm text-gray-600 mb-3">
                        <span className="mr-1">💰</span>
                        ₹{match.preferences.min_rent_budget.toLocaleString()} - ₹{match.preferences.max_rent_budget.toLocaleString()}/month
                      </div>
                    )}

                    {/* Compatibility Factors */}
                    {match.compatibility_factors.length > 0 && (
                      <div className="border-t pt-3 mt-3">
                        <p className="text-xs font-semibold text-gray-700 mb-2">Key Factors:</p>
                        <div className="space-y-1">
                          {match.compatibility_factors.slice(0, 3).map((factor, idx) => (
                            <p key={idx} className="text-xs text-gray-600">
                              {factor}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="grid grid-cols-4 gap-2 mt-4">
                      <Button
                        size="sm"
                        onClick={() => handleAction(match.user.id, 'shortlist')}
                        disabled={actionLoading === match.user.id}
                        variant="outline"
                        className="text-xs"
                      >
                        {actionLoading === match.user.id ? '...' : '⭐ Save'}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleAction(match.user.id, 'connect')}
                        disabled={actionLoading === match.user.id}
                        className="text-xs bg-blue-600 hover:bg-blue-700"
                      >
                        {actionLoading === match.user.id ? '...' : '🤝 Connect'}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleAction(match.user.id, 'super')}
                        disabled={actionLoading === match.user.id}
                        variant="outline"
                        className="text-xs bg-purple-100 hover:bg-purple-200 text-purple-700"
                      >
                        {actionLoading === match.user.id ? '...' : '💜 Super'}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleAction(match.user.id, 'pass')}
                        disabled={actionLoading === match.user.id}
                        variant="outline"
                        className="text-xs text-gray-500"
                      >
                        {actionLoading === match.user.id ? '...' : '✕ Pass'}
                      </Button>
                    </div>
                    {/* Safety Actions */}
                    <div className="flex gap-2 mt-2 pt-2 border-t">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 flex-1"
                        onClick={() => handleReport(match.user.id, match.user.name)}
                      >
                        Report
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs text-gray-600 hover:bg-gray-100 flex-1"
                        onClick={() => handleBlock(match.user.id, match.user.name)}
                      >
                        Block
                      </Button>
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
