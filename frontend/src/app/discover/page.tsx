'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { matchesApi, discoveryApi, safetyApi, type Match } from '@/lib/api'
import Link from 'next/link'
import { ReportModal } from '@/components/ReportModal'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  MapPin, Currency, Shield, AlertCircle, Heart,
  Star, MessageCircle, X, Sparkles, Filter
} from 'lucide-react'

const getPreferredAreasArray = (val: any): string[] => {
  if (Array.isArray(val)) return val
  if (typeof val === 'string') {
    return val.split(',').map(a => a.trim()).filter(Boolean)
  }
  return []
}

export default function DiscoverPage() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [reportUserId, setReportUserId] = useState('')
  const [reportUserName, setReportUserName] = useState('')
  const [showFilters, setShowFilters] = useState(false)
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

      if (response.match_created) {
        setSuccessMessage(`🎉 ${response.message} - Match created!`)
      } else {
        setSuccessMessage(response.message)
      }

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
    if (score >= 80) return 'from-green-500 to-emerald-500'
    if (score >= 60) return 'from-blue-500 to-cyan-500'
    if (score >= 40) return 'from-yellow-500 to-orange-500'
    return 'from-gray-500 to-slate-500'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    if (score >= 60) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    if (score >= 40) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent Match'
    if (score >= 60) return 'Good Match'
    if (score >= 40) return 'Moderate Match'
    return 'Low Compatibility'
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

      <main className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp} className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2">
                Discover <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 dark:from-purple-400 dark:via-blue-400 dark:to-cyan-400">Roommates</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Find compatible roommates based on lifestyle preferences
              </p>
            </div>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant={showFilters ? 'default' : 'outline'}
              className="gap-2"
            >
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </motion.div>

          {/* Filters Panel */}
          {showFilters && (
            <motion.div
              variants={scaleIn}
              className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    placeholder="e.g., Bangalore"
                    className="h-11"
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
                    className="h-11"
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
                    className="h-11"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Button onClick={handleFilter} className="flex-1 h-11 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                    Apply Filters
                  </Button>
                  <Button onClick={clearFilters} variant="outline" className="h-11">
                    Clear
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Success/Error Messages */}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 rounded-xl border border-green-200 dark:border-green-800 flex items-center gap-3"
          >
            <Sparkles className="w-5 h-5" />
            {successMessage}
          </motion.div>
        )}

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

        {/* Loading State */}
        {loading && (
          <LoadingState message="Finding your perfect matches..." />
        )}

        {/* Empty State */}
        {!loading && matches.length === 0 && !error && (
          <EmptyState
            emoji="🔍"
            title="No matches found"
            description="Try adjusting your filters or complete your preferences to see more matches"
            actionText="Complete Preferences"
            actionHref="/preferences"
          />
        )}

        {/* Matches Grid */}
        {!loading && matches.length > 0 && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {matches.map((match, index) => (
              <motion.div key={match.user.id} variants={scaleIn}>
                <Card className="h-full border-0 shadow-xl hover:shadow-2xl transition-all bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl group overflow-hidden">
                  {/* Compatibility Score Banner */}
                  <div className={`h-2 bg-gradient-to-r ${getScoreColor(match.compatibility_score)}`} />

                  <CardContent className="p-6">
                    {/* Header with Score */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl mb-1">{match.user.name}</h3>
                        {match.user.is_verified && (
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 gap-1">
                            <Shield className="w-3 h-3" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className={`text-center px-4 py-2 rounded-xl bg-gradient-to-br ${getScoreColor(match.compatibility_score)} text-white shadow-lg`}>
                        <div className="text-2xl font-bold">{match.compatibility_score}%</div>
                        <div className="text-xs opacity-90">Match</div>
                      </div>
                    </div>

                    {/* Profile Image */}
                    <motion.div
                      className="relative mb-4 rounded-2xl overflow-hidden"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.2 }}
                    >
                      {match.user.profile_image_url ? (
                        <img
                          src={match.user.profile_image_url}
                          alt={match.user.name}
                          className="w-full h-40 object-cover"
                        />
                      ) : (
                        <div className="w-full h-40 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
                          <span className="text-6xl">👤</span>
                        </div>
                      )}
                      <div className={`absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent`}>
                        <Badge className={`mx-auto ${getScoreBgColor(match.compatibility_score)} border-0`}>
                          {getScoreLabel(match.compatibility_score)}
                        </Badge>
                      </div>
                    </motion.div>

                    {/* Bio */}
                    {match.user.bio && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 italic">
                        "{match.user.bio}"
                      </p>
                    )}

                    {/* Details */}
                    <div className="space-y-2 mb-4">
                      {match.preferences.preferred_city && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          {match.preferences.preferred_city}
                          {getPreferredAreasArray(match.preferences.preferred_areas).length > 0 && (
                            <span className="text-gray-500">
                              ({getPreferredAreasArray(match.preferences.preferred_areas).slice(0, 2).join(', ')})
                            </span>
                          )}
                        </div>
                      )}
                      {match.preferences.min_rent_budget && match.preferences.max_rent_budget && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Currency className="w-4 h-4 text-green-600 dark:text-green-400" />
                          ₹{match.preferences.min_rent_budget.toLocaleString()} - ₹{match.preferences.max_rent_budget.toLocaleString()}/month
                        </div>
                      )}
                    </div>

                    {/* Compatibility Factors */}
                    {match.compatibility_factors.length > 0 && (
                      <div className="border-t border-gray-200 dark:border-gray-800 pt-3 mb-4">
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Key Factors
                        </p>
                        <div className="space-y-1">
                          {match.compatibility_factors.slice(0, 3).map((factor, idx) => (
                            <p key={idx} className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-2">
                              <span className="w-1.5 h-1. rounded-full bg-blue-500"></span>
                              {factor}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      <motion.div whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          onClick={() => handleAction(match.user.id, 'shortlist')}
                          disabled={actionLoading === match.user.id}
                          variant="outline"
                          className="w-full h-10 border-yellow-300 hover:bg-yellow-50 dark:border-yellow-700 dark:hover:bg-yellow-950/20"
                        >
                          <Star className="w-4 h-4 text-yellow-500" />
                        </Button>
                      </motion.div>
                      <motion.div whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          onClick={() => handleAction(match.user.id, 'connect')}
                          disabled={actionLoading === match.user.id}
                          className="w-full h-10 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                        >
                          <Heart className="w-4 h-4" />
                        </Button>
                      </motion.div>
                      <motion.div whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          onClick={() => handleAction(match.user.id, 'super')}
                          disabled={actionLoading === match.user.id}
                          variant="outline"
                          className="w-full h-10 border-purple-300 hover:bg-purple-50 dark:border-purple-700 dark:hover:bg-purple-950/20"
                        >
                          <Sparkles className="w-4 h-4 text-purple-500" />
                        </Button>
                      </motion.div>
                      <motion.div whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          onClick={() => handleAction(match.user.id, 'pass')}
                          disabled={actionLoading === match.user.id}
                          variant="outline"
                          className="w-full h-10 border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                        >
                          <X className="w-4 h-4 text-gray-500" />
                        </Button>
                      </motion.div>
                    </div>

                    {/* Safety Actions */}
                    <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-800">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                        onClick={() => handleReport(match.user.id, match.user.name)}
                      >
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Report
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-1 text-xs text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                        onClick={() => handleBlock(match.user.id, match.user.name)}
                        disabled={actionLoading === match.user.id}
                      >
                        <Shield className="w-3 h-3 mr-1" />
                        Block
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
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
