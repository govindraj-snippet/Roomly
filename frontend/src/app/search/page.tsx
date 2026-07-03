'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { searchApi, discoveryApi, safetyApi } from '@/lib/api'
import { ReportModal } from '@/components/ReportModal'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  Search, Filter, X, Shield, AlertCircle, Heart, Star,
  MapPin, DollarSign, Sparkles, SlidersHorizontal
} from 'lucide-react'

interface SearchResult {
  user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
    is_verified: boolean
  }
  preferences: {
    preferred_city: string | null
    preferred_areas: string[]
    min_rent_budget: number | null
    max_rent_budget: number | null
    room_type: string | null
    smoking_preference: string | null
    drinking_preference: string | null
    dietary_preference: string | null
    sleep_schedule: string | null
    cleanliness_level: number | null
    guest_policy: string | null
    work_pattern: string | null
  }
}

interface FilterOptions {
  room_types: string[]
  smoking_preferences: string[]
  drinking_preferences: string[]
  dietary_preferences: string[]
  sleep_schedules: string[]
  cleanliness_levels: number[]
  guest_policies: string[]
  work_patterns: string[]
}

export default function SearchPage() {
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [reportModalOpen, setReportModalOpen] = useState(false)
  const [reportUserId, setReportUserId] = useState('')
  const [reportUserName, setReportUserName] = useState('')
  const [showFilters, setShowFilters] = useState(true)

  const [filters, setFilters] = useState({
    city: '',
    min_budget: '',
    max_budget: '',
    room_type: '',
    smoking: '',
    drinking: '',
    dietary: '',
    sleep_schedule: '',
    cleanliness: ''
  })

  useEffect(() => {
    loadFilterOptions()
    loadResults()
  }, [])

  const loadFilterOptions = async () => {
    try {
      const response = await searchApi.getSearchFilters()
      setFilterOptions(response)
    } catch (err) {
      console.error('Failed to load filter options:', err)
    }
  }

  const loadResults = async (searchFilters = filters) => {
    try {
      setSearching(true)
      const params = {
        city: searchFilters.city || undefined,
        min_budget: searchFilters.min_budget ? parseInt(searchFilters.min_budget) : undefined,
        max_budget: searchFilters.max_budget ? parseInt(searchFilters.max_budget) : undefined,
        room_type: searchFilters.room_type || undefined,
        smoking: searchFilters.smoking || undefined,
        drinking: searchFilters.drinking || undefined,
        dietary: searchFilters.dietary || undefined,
        sleep_schedule: searchFilters.sleep_schedule || undefined,
        cleanliness: searchFilters.cleanliness ? parseInt(searchFilters.cleanliness) : undefined,
        limit: 50
      }

      const response = await searchApi.searchUsers(params)
      setResults(response.results)
      setError('')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to search users')
    } finally {
      setSearching(false)
      setLoading(false)
    }
  }

  const handleSearch = () => {
    loadResults(filters)
  }

  const clearFilters = () => {
    const clearedFilters = {
      city: '',
      min_budget: '',
      max_budget: '',
      room_type: '',
      smoking: '',
      drinking: '',
      dietary: '',
      sleep_schedule: '',
      cleanliness: ''
    }
    setFilters(clearedFilters)
    loadResults(clearedFilters)
  }

  const handleAction = async (targetId: string, action: 'connect' | 'shortlist' | 'pass') => {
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
      }

      setSuccessMessage(response.message)

      if (action === 'pass') {
        setTimeout(() => {
          setResults(results.filter(r => r.user.id !== targetId))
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
        setResults(results.filter(r => r.user.id !== targetId))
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

  const getCleanlinessLabel = (level: number | null) => {
    if (level === null) return 'Not specified'
    if (level === 1) return 'Very Relaxed'
    if (level === 2) return 'Relaxed'
    if (level === 3) return 'Moderate'
    if (level === 4) return 'Particular'
    if (level === 5) return 'Very Particular'
    return 'Unknown'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/20">
      <Navigation />

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 -right-40 w-96 h-96 bg-cyan-500/10 dark:bg-cyan-500/5 rounded-full blur-3xl"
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
                Advanced <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 dark:from-cyan-400 dark:via-blue-400 dark:to-purple-400">Search</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Find compatible roommates using advanced filters
              </p>
            </div>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant={showFilters ? 'default' : 'outline'}
              className="gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </Button>
          </motion.div>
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

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:w-80 flex-shrink-0"
            >
              <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl sticky top-24">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Filter className="w-5 h-5" />
                      Filters
                    </h3>
                    <Button onClick={clearFilters} variant="ghost" size="sm">
                      Clear all
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {/* Location */}
                  <div>
                    <Label htmlFor="search-city">City</Label>
                    <Input
                      id="search-city"
                      value={filters.city}
                      onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                      placeholder="e.g., Bangalore"
                      className="h-10"
                    />
                  </div>

                  {/* Budget Range */}
                  <div className="space-y-2">
                    <Label>Budget Range (₹/month)</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Input
                          type="number"
                          value={filters.min_budget}
                          onChange={(e) => setFilters({ ...filters, min_budget: e.target.value })}
                          placeholder="Min"
                          className="h-10"
                        />
                      </div>
                      <div>
                        <Input
                          type="number"
                          value={filters.max_budget}
                          onChange={(e) => setFilters({ ...filters, max_budget: e.target.value })}
                          placeholder="Max"
                          className="h-10"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Room Type */}
                  {filterOptions && (
                    <div>
                      <Label htmlFor="room-type">Room Type</Label>
                      <select
                        id="room-type"
                        value={filters.room_type}
                        onChange={(e) => setFilters({ ...filters, room_type: e.target.value })}
                        className="w-full px-3 py-2.5 border rounded-lg bg-white dark:bg-gray-900"
                      >
                        <option value="">Any</option>
                        {filterOptions.room_types.map((type) => (
                          <option key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Habits */}
                  {filterOptions && (
                    <div className="space-y-4">
                      {[
                        { field: 'smoking', label: 'Smoking', options: filterOptions.smoking_preferences },
                        { field: 'drinking', label: 'Drinking', options: filterOptions.drinking_preferences },
                        { field: 'dietary', label: 'Dietary', options: filterOptions.dietary_preferences },
                        { field: 'sleep_schedule', label: 'Sleep', options: filterOptions.sleep_schedules },
                      ].map(({ field, label, options }) => (
                        <div key={field}>
                          <Label htmlFor={field}>{label}</Label>
                          <select
                            id={field}
                            value={filters[field as keyof typeof filters]}
                            onChange={(e) => setFilters({ ...filters, [field]: e.target.value })}
                            className="w-full px-3 py-2.5 border rounded-lg bg-white dark:bg-gray-900"
                          >
                            <option value="">Any</option>
                            {options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Cleanliness */}
                  <div>
                    <Label htmlFor="cleanliness">Cleanliness Level</Label>
                    <select
                      id="cleanliness"
                      value={filters.cleanliness}
                      onChange={(e) => setFilters({ ...filters, cleanliness: e.target.value })}
                      className="w-full px-3 py-2.5 border rounded-lg bg-white dark:bg-gray-900"
                    >
                      <option value="">Any</option>
                      {[1, 2, 3, 4, 5].map((level) => (
                        <option key={level} value={level.toString()}>
                          {level} - {getCleanlinessLabel(level)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={handleSearch}
                      className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                      disabled={searching}
                    >
                      {searching ? 'Searching...' : 'Search'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Results */}
          <div className="flex-1">
            {/* Loading state */}
            {loading && (
              <LoadingState message="Loading search results..." />
            )}

            {/* Empty state */}
            {!loading && results.length === 0 && !error && (
              <EmptyState
                emoji="🔍"
                title="No results found"
                description="Try adjusting your filters to see more results"
              />
            )}

            {/* Results grid */}
            {!loading && results.length > 0 && (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
              >
                {results.map((result) => (
                  <motion.div key={result.user.id} variants={scaleIn}>
                    <Card className="border-0 shadow-xl hover:shadow-2xl transition-all bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl h-full">
                      <CardContent className="p-5">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg">{result.user.name}</h3>
                            {result.user.is_verified && (
                              <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 gap-1 mt-1">
                                <Shield className="w-3 h-3" />
                                Verified
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Profile Image */}
                        <motion.div
                          className="relative mb-4 rounded-xl overflow-hidden"
                          whileHover={{ scale: 1.02 }}
                          transition={{ duration: 0.2 }}
                        >
                          {result.user.profile_image_url ? (
                            <img
                              src={result.user.profile_image_url}
                              alt={result.user.name}
                              className="w-full h-36 object-cover"
                            />
                          ) : (
                            <div className="w-full h-36 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
                              <span className="text-5xl">👤</span>
                            </div>
                          )}
                        </motion.div>

                        {/* Bio */}
                        {result.user.bio && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                            {result.user.bio}
                          </p>
                        )}

                        {/* Quick Info */}
                        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                          {result.preferences.preferred_city && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-blue-600" />
                              {result.preferences.preferred_city}
                            </div>
                          )}
                          {result.preferences.min_rent_budget && result.preferences.max_rent_budget && (
                            <div className="flex items-center gap-2">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              ₹{result.preferences.min_rent_budget?.toLocaleString()} - ₹{result.preferences.max_rent_budget?.toLocaleString()}/month
                            </div>
                          )}
                          {result.preferences.cleanliness_level && (
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-purple-600" />
                              {getCleanlinessLabel(result.preferences.cleanliness_level)}
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-3 gap-2 mb-3">
                          <motion.div whileTap={{ scale: 0.95 }}>
                            <Button
                              size="sm"
                              onClick={() => handleAction(result.user.id, 'shortlist')}
                              disabled={actionLoading === result.user.id}
                              variant="outline"
                              className="w-full border-yellow-300 hover:bg-yellow-50 dark:border-yellow-700"
                            >
                              <Star className="w-4 h-4 text-yellow-500" />
                            </Button>
                          </motion.div>
                          <motion.div whileTap={{ scale: 0.95 }}>
                            <Button
                              size="sm"
                              onClick={() => handleAction(result.user.id, 'connect')}
                              disabled={actionLoading === result.user.id}
                              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
                            >
                              <Heart className="w-4 h-4" />
                            </Button>
                          </motion.div>
                          <motion.div whileTap={{ scale: 0.95 }}>
                            <Button
                              size="sm"
                              onClick={() => handleAction(result.user.id, 'pass')}
                              disabled={actionLoading === result.user.id}
                              variant="outline"
                              className="w-full"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </motion.div>
                        </div>

                        {/* Safety Actions */}
                        <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-800">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="flex-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                            onClick={() => handleReport(result.user.id, result.user.name)}
                          >
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Report
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="flex-1 text-xs text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                            onClick={() => handleBlock(result.user.id, result.user.name)}
                          >
                            Block
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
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
