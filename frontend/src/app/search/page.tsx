'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { searchApi, discoveryApi, safetyApi } from '@/lib/api'
import { ReportModal } from '@/components/ReportModal'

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

  // Search filters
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
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Search Roommates</h1>
            <p className="text-gray-600">Find compatible roommates using advanced filters</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Filters Sidebar */}
            <Card className="lg:w-80 flex-shrink-0 h-fit">
              <CardHeader>
                <h3 className="font-semibold text-lg">Filters</h3>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Location */}
                <div>
                  <Label htmlFor="search-city">City</Label>
                  <Input
                    id="search-city"
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    placeholder="e.g., Bangalore"
                  />
                </div>

                {/* Budget Range */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="min-budget">Min Budget (₹)</Label>
                    <Input
                      id="min-budget"
                      type="number"
                      value={filters.min_budget}
                      onChange={(e) => setFilters({ ...filters, min_budget: e.target.value })}
                      placeholder="5000"
                    />
                  </div>
                  <div>
                    <Label htmlFor="max-budget">Max Budget (₹)</Label>
                    <Input
                      id="max-budget"
                      type="number"
                      value={filters.max_budget}
                      onChange={(e) => setFilters({ ...filters, max_budget: e.target.value })}
                      placeholder="25000"
                    />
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
                      className="w-full px-3 py-2 border rounded-md"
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
                  <>
                    <div>
                      <Label htmlFor="smoking">Smoking Preference</Label>
                      <select
                        id="smoking"
                        value={filters.smoking}
                        onChange={(e) => setFilters({ ...filters, smoking: e.target.value })}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="">Any</option>
                        {filterOptions.smoking_preferences.map((pref) => (
                          <option key={pref} value={pref}>
                            {pref.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="drinking">Drinking Preference</Label>
                      <select
                        id="drinking"
                        value={filters.drinking}
                        onChange={(e) => setFilters({ ...filters, drinking: e.target.value })}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="">Any</option>
                        {filterOptions.drinking_preferences.map((pref) => (
                          <option key={pref} value={pref}>
                            {pref.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="dietary">Dietary Preference</Label>
                      <select
                        id="dietary"
                        value={filters.dietary}
                        onChange={(e) => setFilters({ ...filters, dietary: e.target.value })}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="">Any</option>
                        {filterOptions.dietary_preferences.map((pref) => (
                          <option key={pref} value={pref}>
                            {pref.charAt(0).toUpperCase() + pref.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="sleep-schedule">Sleep Schedule</Label>
                      <select
                        id="sleep-schedule"
                        value={filters.sleep_schedule}
                        onChange={(e) => setFilters({ ...filters, sleep_schedule: e.target.value })}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="">Any</option>
                        {filterOptions.sleep_schedules.map((schedule) => (
                          <option key={schedule} value={schedule}>
                            {schedule.split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="cleanliness">Cleanliness Level</Label>
                      <select
                        id="cleanliness"
                        value={filters.cleanliness}
                        onChange={(e) => setFilters({ ...filters, cleanliness: e.target.value })}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="">Any</option>
                        {[1, 2, 3, 4, 5].map((level) => (
                          <option key={level} value={level.toString()}>
                            {level} - {getCleanlinessLabel(level)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleSearch} className="flex-1" disabled={searching}>
                    {searching ? 'Searching...' : 'Search'}
                  </Button>
                  <Button onClick={clearFilters} variant="outline">
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <div className="flex-1">
              {/* Success message */}
              {successMessage && (
                <div className="mb-4 p-4 bg-green-100 text-green-700 rounded animate-pulse">
                  {successMessage}
                </div>
              )}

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
                  <p className="mt-2 text-gray-600">Loading search results...</p>
                </div>
              )}

              {/* Empty state */}
              {!loading && results.length === 0 && !error && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-xl font-semibold mb-2">No results found</h3>
                    <p className="text-gray-600 mb-4">
                      Try adjusting your filters to see more results
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Results grid */}
              {!loading && results.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {results.map((result) => (
                    <Card key={result.user.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <h3 className="font-semibold text-lg">{result.user.name}</h3>
                          {result.user.is_verified && (
                            <Badge variant="secondary" className="text-xs">✓ Verified</Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        {/* Profile Image */}
                        {result.user.profile_image_url ? (
                          <img
                            src={result.user.profile_image_url}
                            alt={result.user.name}
                            className="w-full h-32 object-cover rounded mb-3"
                          />
                        ) : (
                          <div className="w-full h-32 bg-gray-200 rounded mb-3 flex items-center justify-center">
                            <span className="text-4xl">👤</span>
                          </div>
                        )}

                        {/* Bio */}
                        {result.user.bio && (
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {result.user.bio}
                          </p>
                        )}

                        {/* Quick Info */}
                        <div className="space-y-1 text-sm text-gray-600 mb-3">
                          {result.preferences.preferred_city && (
                            <div className="flex items-center">
                              <span className="mr-1">📍</span>
                              {result.preferences.preferred_city}
                            </div>
                          )}
                          {result.preferences.min_rent_budget && result.preferences.max_rent_budget && (
                            <div className="flex items-center">
                              <span className="mr-1">💰</span>
                              ₹{result.preferences.min_rent_budget.toLocaleString()} - ₹{result.preferences.max_rent_budget.toLocaleString()}/month
                            </div>
                          )}
                          {result.preferences.cleanliness_level && (
                            <div className="flex items-center">
                              <span className="mr-1">🧹</span>
                              {getCleanlinessLabel(result.preferences.cleanliness_level)}
                            </div>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-3 gap-2 mt-4">
                          <Button
                            size="sm"
                            onClick={() => handleAction(result.user.id, 'shortlist')}
                            disabled={actionLoading === result.user.id}
                            variant="outline"
                            className="text-xs"
                          >
                            {actionLoading === result.user.id ? '...' : '⭐ Save'}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleAction(result.user.id, 'connect')}
                            disabled={actionLoading === result.user.id}
                            className="text-xs bg-blue-600 hover:bg-blue-700"
                          >
                            {actionLoading === result.user.id ? '...' : '🤝 Connect'}
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleAction(result.user.id, 'pass')}
                            disabled={actionLoading === result.user.id}
                            variant="outline"
                            className="text-xs text-gray-500"
                          >
                            {actionLoading === result.user.id ? '...' : '✕ Pass'}
                          </Button>
                        </div>
                        {/* Safety Actions */}
                        <div className="flex gap-2 mt-2 pt-2 border-t">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 flex-1"
                            onClick={() => handleReport(result.user.id, result.user.name)}
                          >
                            Report
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-gray-600 hover:bg-gray-100 flex-1"
                            onClick={() => handleBlock(result.user.id, result.user.name)}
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
