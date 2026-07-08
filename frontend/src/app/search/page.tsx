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
  MapPin, DollarSign, Sparkles, SlidersHorizontal, UserRoundCheck, Bookmark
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
        smoking_preference: searchFilters.smoking || undefined,
        drinking_preference: searchFilters.drinking || undefined,
        dietary_preference: searchFilters.dietary || undefined,
        sleep_schedule: searchFilters.sleep_schedule || undefined,
        cleanliness_level: searchFilters.cleanliness ? parseInt(searchFilters.cleanliness) : undefined,
      }

      const response = await searchApi.searchUsers(params)
      setResults(response.results)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to search roommates')
    } finally {
      setSearching(false)
      setLoading(false)
    }
  }

  const handleSearch = () => {
    loadResults()
  }

  const clearFilters = () => {
    const cleared = {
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
    setFilters(cleared)
    loadResults(cleared)
  }

  const handleAction = async (targetId: string, action: 'connect' | 'shortlist' | 'pass') => {
    setActionLoading(targetId)
    setSuccessMessage('')

    try {
      let response
      if (action === 'connect') {
        response = await discoveryApi.connectUser(targetId)
      } else if (action === 'shortlist') {
        response = await discoveryApi.shortlistUser(targetId)
      } else {
        response = await discoveryApi.passUser(targetId)
      }

      if (action === 'pass') {
        setResults(results.filter(r => r.user.id !== targetId))
        setSuccessMessage('Profile passed')
      } else if (response.match_created) {
        setSuccessMessage(`🎉 ${response.message} - Match created!`)
      } else {
        setSuccessMessage(response.message)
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
      setResults(results.filter(r => r.user.id !== targetId))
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

  const getCleanlinessLabel = (level: number) => {
    if (level === 1) return 'Casual'
    if (level === 2) return 'Moderate'
    if (level === 3) return 'Tidy'
    if (level === 4) return 'Particular'
    if (level === 5) return 'Very Particular'
    return 'Unknown'
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-7xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp} className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-black dark:text-white mb-2">
                Advanced Search
              </h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Find compatible roommates using advanced filters
              </p>
            </div>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant={showFilters ? 'default' : 'outline'}
              className={`gap-2 h-9 text-xs font-semibold rounded-lg ${
                showFilters 
                  ? 'bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200' 
                  : 'border-neutral-350 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-500 hover:text-black dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </Button>
          </motion.div>
        </motion.div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-6 p-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-850 dark:text-neutral-200 rounded-xl text-xs font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-neutral-600 dark:text-neutral-450" />
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 bg-red-50 dark:bg-red-955/20 border border-red-200 dark:border-red-800 text-red-650 dark:text-red-400 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Filters Sidebar */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full lg:w-80 shrink-0"
            >
              <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl sticky top-24">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm flex items-center gap-2 text-black dark:text-white uppercase tracking-wider">
                      <Filter className="w-4 h-4 text-neutral-450" />
                      Filters
                    </h3>
                    <Button onClick={clearFilters} variant="ghost" size="sm" className="text-xs text-neutral-450 hover:text-black dark:hover:text-white">
                      Clear all
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Location */}
                  <div className="space-y-1">
                    <Label htmlFor="search-city" className="text-xs font-bold uppercase tracking-wider text-neutral-500">City</Label>
                    <Input
                      id="search-city"
                      value={filters.city}
                      onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                      placeholder="e.g., Bangalore"
                      className="h-10 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                  </div>

                  {/* Budget Range */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-neutral-500">Budget Range (₹/mo)</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        value={filters.min_budget}
                        onChange={(e) => setFilters({ ...filters, min_budget: e.target.value })}
                        placeholder="Min"
                        className="h-10 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                      />
                      <Input
                        type="number"
                        value={filters.max_budget}
                        onChange={(e) => setFilters({ ...filters, max_budget: e.target.value })}
                        placeholder="Max"
                        className="h-10 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                      />
                    </div>
                  </div>

                  {/* Room Type */}
                  {filterOptions && (
                    <div className="space-y-1">
                      <Label htmlFor="room-type" className="text-xs font-bold uppercase tracking-wider text-neutral-500">Room Type</Label>
                      <select
                        id="room-type"
                        value={filters.room_type}
                        onChange={(e) => setFilters({ ...filters, room_type: e.target.value })}
                        className="w-full h-10 px-3 border border-neutral-300 dark:border-neutral-700 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-neutral-400"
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
                    <div className="space-y-3">
                      {[
                        { field: 'smoking', label: 'Smoking', options: filterOptions.smoking_preferences },
                        { field: 'drinking', label: 'Drinking', options: filterOptions.drinking_preferences },
                        { field: 'dietary', label: 'Dietary', options: filterOptions.dietary_preferences },
                        { field: 'sleep_schedule', label: 'Sleep', options: filterOptions.sleep_schedules },
                      ].map(({ field, label, options }) => (
                        <div key={field} className="space-y-1">
                          <Label htmlFor={field} className="text-xs font-bold uppercase tracking-wider text-neutral-500">{label}</Label>
                          <select
                            id={field}
                            value={filters[field as keyof typeof filters]}
                            onChange={(e) => setFilters({ ...filters, [field]: e.target.value })}
                            className="w-full h-10 px-3 border border-neutral-300 dark:border-neutral-700 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-neutral-400"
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
                  <div className="space-y-1">
                    <Label htmlFor="cleanliness" className="text-xs font-bold uppercase tracking-wider text-neutral-500">Cleanliness Level</Label>
                    <select
                      id="cleanliness"
                      value={filters.cleanliness}
                      onChange={(e) => setFilters({ ...filters, cleanliness: e.target.value })}
                      className="w-full h-10 px-3 border border-neutral-300 dark:border-neutral-700 rounded-lg bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-neutral-400"
                    >
                      <option value="">Any</option>
                      {[1, 2, 3, 4, 5].map((level) => (
                        <option key={level} value={level.toString()}>
                          {level} - {getCleanlinessLabel(level)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Action Button */}
                  <div className="pt-2">
                    <Button
                      onClick={handleSearch}
                      disabled={searching}
                      className="w-full h-10 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold rounded-lg shadow-sm"
                    >
                      {searching ? 'Searching...' : 'Search'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Results Area */}
          <div className="flex-1 w-full">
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

            {/* Results Grid */}
            {!loading && results.length > 0 && (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
              >
                {results.map((result) => (
                  <motion.div key={result.user.id} variants={scaleIn} className="h-full">
                    <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm hover:shadow-md transition-all bg-white dark:bg-neutral-900 rounded-2xl h-full flex flex-col overflow-hidden">
                      <CardContent className="p-5 flex flex-col flex-1">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3 shrink-0">
                          <div>
                            <h3 className="font-bold text-base text-black dark:text-white">{result.user.name}</h3>
                            {result.user.is_verified && (
                              <Badge className="bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 gap-1 mt-1 border border-neutral-200 dark:border-neutral-700 py-0.5 text-[10px] font-semibold">
                                <Shield className="w-3 h-3 text-neutral-600 dark:text-neutral-400" />
                                Verified
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Profile Image */}
                        <div className="relative mb-4 rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-950 aspect-video shrink-0 border border-neutral-100 dark:border-neutral-900">
                          {result.user.profile_image_url ? (
                            <img
                              src={result.user.profile_image_url}
                              alt={result.user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl select-none">👤</div>
                          )}
                        </div>

                        {/* Bio */}
                        {result.user.bio && (
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4 line-clamp-2 italic">
                            "{result.user.bio}"
                          </p>
                        )}

                        {/* Quick Info */}
                        <div className="space-y-2 text-xs text-neutral-500 dark:text-neutral-400 mb-6 mt-auto">
                          {result.preferences.preferred_city && (
                            <div className="flex items-center gap-2 font-medium">
                              <MapPin className="w-4 h-4 text-neutral-400" />
                              {result.preferences.preferred_city}
                            </div>
                          )}
                          {result.preferences.min_rent_budget && result.preferences.max_rent_budget && (
                            <div className="flex items-center gap-2 font-bold text-neutral-700 dark:text-neutral-300">
                              <DollarSign className="w-4 h-4 text-neutral-450" />
                              ₹{result.preferences.min_rent_budget?.toLocaleString()} - ₹{result.preferences.max_rent_budget?.toLocaleString()}/month
                            </div>
                          )}
                          {result.preferences.cleanliness_level && (
                            <div className="flex items-center gap-2 font-medium">
                              <Sparkles className="w-4 h-4 text-neutral-400" />
                              {getCleanlinessLabel(result.preferences.cleanliness_level)} Cleanliness
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-3 gap-2 mb-3 shrink-0 pt-3 border-t border-neutral-100 dark:border-neutral-850">
                          <Button
                            size="sm"
                            onClick={() => handleAction(result.user.id, 'shortlist')}
                            disabled={actionLoading === result.user.id}
                            variant="outline"
                            className="w-full h-9 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-lg text-neutral-500"
                          >
                            <Bookmark className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            size="sm"
                            onClick={() => handleAction(result.user.id, 'connect')}
                            disabled={actionLoading === result.user.id}
                            className="w-full h-9 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white rounded-lg"
                          >
                            <UserRoundCheck className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            size="sm"
                            onClick={() => handleAction(result.user.id, 'pass')}
                            disabled={actionLoading === result.user.id}
                            variant="outline"
                            className="w-full h-9 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded-lg text-neutral-500"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>

                        {/* Safety Actions */}
                        <div className="flex gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-850 justify-center shrink-0">
                          <button
                            className="text-[10px] text-neutral-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 font-bold"
                            onClick={() => handleReport(result.user.id, result.user.name)}
                          >
                            Report
                          </button>
                          <span className="text-neutral-300">|</span>
                          <button
                            className="text-[10px] text-neutral-400 hover:text-black dark:hover:text-white flex items-center gap-1 font-bold"
                            onClick={() => handleBlock(result.user.id, result.user.name)}
                          >
                            Block
                          </button>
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
