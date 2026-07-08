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
  MapPin, Wallet, Sparkles, SlidersHorizontal, Sparkle, ArrowUpRight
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



  const getCleanlinessLabel = (level: number) => {
    switch (level) {
      case 5: return 'Immaculate ✨'
      case 4: return 'Very Clean 🧹'
      case 3: return 'Moderate 👍'
      case 2: return 'Lax 😅'
      case 1: return 'Messy 🤷'
      default: return 'Moderate'
    }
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

  const getScoreGradients = (score: number) => {
    if (score >= 80) return { start: '#10B981', end: '#059669' }
    if (score >= 60) return { start: '#3B82F6', end: '#06B6D4' }
    if (score >= 40) return { start: '#F59E0B', end: '#D97706' }
    return { start: '#6B7280', end: '#4B5563' }
  }

  const getInitialsGradient = (name: string) => {
    const gradients = [
      'from-pink-500 to-rose-500',
      'from-purple-500 to-indigo-500',
      'from-blue-500 to-cyan-500',
      'from-teal-500 to-emerald-500',
      'from-amber-500 to-orange-500',
    ]
    const charCode = name.charCodeAt(0) || 0
    return gradients[charCode % gradients.length]
  }

  const getMockDetails = (userId: string, workPattern: string) => {
    const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    
    const occupations: Record<string, string[]> = {
      wfh: ['SDE (Remote)', 'UI/UX Designer', 'Freelance Writer', 'Data Analyst'],
      office: ['Software Engineer', 'Financial Analyst', 'Consultant', 'Marketing Specialist'],
      student: ['Masters Student', 'PhD Scholar', 'Undergrad Fresher', 'MBA Student'],
      freelance: ['Graphic Designer', 'Content Creator', 'Independent Developer', 'Photographer'],
      other: ['Professional', 'Consultant', 'Creative Lead', 'Founder']
    }
    const orgs: Record<string, string[]> = {
      wfh: ['Razorpay', 'Atlassian', 'GitLab', 'TCS'],
      office: ['Amazon', 'Goldman Sachs', 'Deloitte', 'Google'],
      student: ['IISc Bangalore', 'NIFT', 'IIM Bangalore', 'PES University'],
      freelance: ['Upwork', 'Fiverr', 'Dribbble', 'Self-employed'],
      other: ['Bengaluru Startups', 'Design Studio', 'Consultancy Co', 'Co-working Group']
    }
    const moveInDates = ['Immediate', 'Within 2 weeks', 'Next month', 'August 1st', 'Flexible']
    const languages = [['English, Hindi'], ['English, Kannada'], ['English, Tamil'], ['English, Telugu'], ['English, Marathi']]
    
    const pattern = workPattern || 'other'
    const occList = occupations[pattern] || occupations.other
    const orgList = orgs[pattern] || orgs.other
    
    return {
      occupation: occList[hash % occList.length],
      org: orgList[hash % orgList.length],
      moveInDate: moveInDates[hash % moveInDates.length],
      languages: languages[hash % languages.length][0],
    }
  }

  const getHabitBadges = (pref: any) => {
    const badges: any[] = []
    if (!pref) return badges

    if (pref.smoking_preference === 'non_smoker') badges.push({ text: 'Non-smoker', emoji: '🚭', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' })
    else if (pref.smoking_preference === 'smoker') badges.push({ text: 'Smoker', emoji: '🚬', color: 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 border-red-100 dark:border-red-900/30' })
    else if (pref.smoking_preference === 'occasional') badges.push({ text: 'Occasional Smoker', emoji: '🌬️', color: 'bg-orange-50 text-orange-700 dark:bg-orange-950/20 dark:text-orange-400 border-orange-100 dark:border-orange-900/30' })

    if (pref.drinking_preference === 'non_drinker') badges.push({ text: 'Non-drinker', emoji: '🚫🍺', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' })
    else if (pref.drinking_preference === 'social_drinker') badges.push({ text: 'Social Drinker', emoji: '🍻', color: 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border-blue-100 dark:border-blue-900/30' })
    else if (pref.drinking_preference === 'regular_drinker') badges.push({ text: 'Regular Drinker', emoji: '🥂', color: 'bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400 border-purple-100 dark:border-purple-900/30' })

    if (pref.dietary_preference === 'vegetarian') badges.push({ text: 'Vegetarian', emoji: '🥗', color: 'bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 border-green-100 dark:border-green-900/30' })
    else if (pref.dietary_preference === 'vegan') badges.push({ text: 'Vegan', emoji: '🌱', color: 'bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 border-green-100 dark:border-green-900/30' })
    else if (pref.dietary_preference === 'non_vegetarian') badges.push({ text: 'Non-Veg', emoji: '🍗', color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/30' })
    else if (pref.dietary_preference === 'eggetarian') badges.push({ text: 'Eggetarian', emoji: '🥚', color: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/20 dark:text-yellow-400 border-yellow-100 dark:border-yellow-900/30' })

    if (pref.sleep_schedule === 'early_bird') badges.push({ text: 'Early Bird', emoji: '🌅', color: 'bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-400 border-sky-100 dark:border-sky-900/30' })
    else if (pref.sleep_schedule === 'night_owl') badges.push({ text: 'Night Owl', emoji: '🦉', color: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30' })

    if (pref.work_pattern === 'wfh') badges.push({ text: 'WFH', emoji: '💻', color: 'bg-teal-50 text-teal-700 dark:bg-teal-950/20 dark:text-teal-400 border-teal-100 dark:border-teal-900/30' })
    else if (pref.work_pattern === 'office') badges.push({ text: 'Office', emoji: '🏢', color: 'bg-slate-50 text-slate-700 dark:bg-slate-950/20 dark:text-slate-400 border-slate-100 dark:border-slate-900/30' })
    else if (pref.work_pattern === 'student') badges.push({ text: 'Student', emoji: '📚', color: 'bg-violet-50 text-violet-700 dark:bg-violet-950/20 dark:text-violet-400 border-violet-100 dark:border-violet-900/30' })

    if (pref.room_type === 'private') badges.push({ text: 'Private Room', emoji: '🚪', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' })
    else if (pref.room_type === 'shared') badges.push({ text: 'Shared Room', emoji: '👥', color: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30' })

    return badges
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8FAFC] via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/20">
      <Navigation />

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none opacity-40 dark:opacity-20">
        <div className="absolute top-1/4 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <main className="container mx-auto px-4 py-8 relative z-10">
        {/* Title */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp} className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight">
                Search <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 dark:from-purple-400 dark:via-blue-400 dark:to-cyan-400">Roommates</span>
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                Find highly compatible roommate matches based on custom criteria filters
              </p>
            </div>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant={showFilters ? 'default' : 'outline'}
              className="gap-2 rounded-xl"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </motion.div>
        </motion.div>

        {/* Messaging banners */}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 rounded-xl border border-green-200 dark:border-green-800 flex items-center gap-3"
          >
            <Sparkles className="w-5 h-5 animate-pulse" />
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

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full lg:w-80 flex-shrink-0"
            >
              <Card className="border border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-xl rounded-3xl overflow-hidden backdrop-blur-xl">
                <CardHeader className="p-6 pb-4 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-lg flex items-center gap-2 text-gray-900 dark:text-white">
                      <Filter className="w-5 h-5 text-indigo-500" />
                      Filter Criteria
                    </h3>
                    <Button onClick={clearFilters} variant="ghost" size="sm" className="text-xs text-gray-400 font-bold hover:text-gray-900 dark:hover:text-white">
                      Clear all
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-5">
                  {/* Location */}
                  <div className="space-y-1.5">
                    <Label htmlFor="search-city" className="text-xs font-bold text-gray-400 uppercase tracking-widest">City</Label>
                    <Input
                      id="search-city"
                      value={filters.city}
                      onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                      placeholder="e.g., Bangalore"
                      className="h-11 rounded-xl"
                    />
                  </div>

                  {/* Budget Range */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Budget (₹/month)</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        value={filters.min_budget}
                        onChange={(e) => setFilters({ ...filters, min_budget: e.target.value })}
                        placeholder="Min"
                        className="h-11 rounded-xl"
                      />
                      <Input
                        type="number"
                        value={filters.max_budget}
                        onChange={(e) => setFilters({ ...filters, max_budget: e.target.value })}
                        placeholder="Max"
                        className="h-11 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* Room Type */}
                  {filterOptions && (
                    <div className="space-y-1.5">
                      <Label htmlFor="room-type" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Room Type</Label>
                      <select
                        id="room-type"
                        value={filters.room_type}
                        onChange={(e) => setFilters({ ...filters, room_type: e.target.value })}
                        className="w-full h-11 px-3 border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 text-sm font-semibold focus:outline-none"
                      >
                        <option value="">Any type</option>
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
                        { field: 'smoking', label: 'Smoking Habits', options: filterOptions.smoking_preferences },
                        { field: 'drinking', label: 'Drinking Habits', options: filterOptions.drinking_preferences },
                        { field: 'dietary', label: 'Dietary Preference', options: filterOptions.dietary_preferences },
                        { field: 'sleep_schedule', label: 'Sleep Schedule', options: filterOptions.sleep_schedules },
                      ].map(({ field, label, options }) => (
                        <div key={field} className="space-y-1.5">
                          <Label htmlFor={field} className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</Label>
                          <select
                            id={field}
                            value={filters[field as keyof typeof filters]}
                            onChange={(e) => setFilters({ ...filters, [field]: e.target.value })}
                            className="w-full h-11 px-3 border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 text-sm font-semibold focus:outline-none"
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
                  <div className="space-y-1.5">
                    <Label htmlFor="cleanliness" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Cleanliness</Label>
                    <select
                      id="cleanliness"
                      value={filters.cleanliness}
                      onChange={(e) => setFilters({ ...filters, cleanliness: e.target.value })}
                      className="w-full h-11 px-3 border border-gray-200 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 text-sm font-semibold focus:outline-none"
                    >
                      <option value="">Any level</option>
                      {[1, 2, 3, 4, 5].map((level) => (
                        <option key={level} value={level.toString()}>
                          {level} - {getCleanlinessLabel(level)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Button
                    onClick={handleSearch}
                    className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold rounded-xl shadow-md shadow-indigo-500/10 pt-1"
                    disabled={searching}
                  >
                    {searching ? 'Filtering...' : 'Apply Filters'}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Results Grid */}
          <div className="flex-1">
            {loading && (
              <LoadingState message="Loading match results..." />
            )}

            {!loading && results.length === 0 && !error && (
              <EmptyState
                emoji="🔍"
                title="No roommate matches found"
                description="Try broadening your filter preferences or city location"
              />
            )}

            {!loading && results.length > 0 && (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                {results.map((result, index) => {
                  const habitBadges = getHabitBadges(result?.preferences)
                  const userName = result?.user?.name || 'Roommate'
                  const targetId = result?.user?.id || ''
                  const initials = userName.split(' ').filter(Boolean).map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
                  
                  const score = 75 + (index * 4) % 21 // Mock compatibility score for search users
                  const scoreRadius = 22
                  const circumference = 2 * Math.PI * scoreRadius
                  const strokeDashoffset = circumference - (score / 100) * circumference
                  const grads = getScoreGradients(score)

                  const mock = getMockDetails(targetId, result?.preferences?.work_pattern || 'other')

                  return (
                    <motion.div key={targetId || index} variants={scaleIn}>
                      <Card className="h-full border border-gray-100 dark:border-gray-800 shadow-xl hover:shadow-2xl transition-all duration-300 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl group overflow-hidden flex flex-col justify-between rounded-3xl">
                        <div className="flex-1">
                          {/* Profile Header Image/Avatar */}
                          <div className="relative">
                            {result?.user?.profile_image_url ? (
                              <div className="relative h-40 w-full overflow-hidden">
                                <img
                                  src={result.user.profile_image_url}
                                  alt={userName}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-80" />
                              </div>
                            ) : (
                              <div className={`w-full h-40 bg-gradient-to-br ${getInitialsGradient(userName)} flex items-center justify-center relative overflow-hidden`}>
                                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]"></div>
                                <span className="text-4xl font-extrabold text-white tracking-widest relative z-10 drop-shadow-md">{initials}</span>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                              </div>
                            )}

                            {/* Circular Compatibility Score (SVG) */}
                            <div className="absolute top-4 right-4 z-20 flex items-center justify-center bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-full p-1.5 shadow-xl border border-gray-100 dark:border-gray-800">
                              <div className="relative w-12 h-12 flex items-center justify-center">
                                <svg className="w-12 h-12 rotate-[-90deg]">
                                  <circle
                                    className="text-gray-100 dark:text-gray-800"
                                    strokeWidth="3.5"
                                    stroke="currentColor"
                                    fill="transparent"
                                    r={scoreRadius}
                                    cx="24"
                                    cy="24"
                                  />
                                  <circle
                                    strokeWidth="3.5"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    stroke="url(#score-gradient)"
                                    fill="transparent"
                                    r={scoreRadius}
                                    cx="24"
                                    cy="24"
                                  />
                                  <defs>
                                    <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor={grads.start} />
                                      <stop offset="100%" stopColor={grads.end} />
                                    </linearGradient>
                                  </defs>
                                </svg>
                                <span className="absolute text-xs font-extrabold text-gray-800 dark:text-gray-200">
                                  {score}%
                                </span>
                              </div>
                            </div>

                            {/* Match Level Label Badge */}
                            <div className="absolute bottom-3 left-4">
                              <Badge className={`${getScoreBgColor(score)} border-0 backdrop-blur-md px-3 py-1 shadow-md font-semibold text-xs rounded-full`}>
                                {getScoreLabel(score)}
                              </Badge>
                            </div>
                          </div>

                          {/* Card details body */}
                          <CardContent className="p-6 space-y-4">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h3 className="font-extrabold text-xl text-gray-900 dark:text-white tracking-tight">{userName}</h3>
                                {result?.user?.is_verified && (
                                  <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 gap-1 border-0 shadow-sm rounded-full">
                                    <Shield className="w-3.5 h-3.5 fill-blue-500/10" />
                                    Verified
                                  </Badge>
                                )}
                              </div>
                              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">
                                {mock.occupation} • <span className="text-indigo-500 font-semibold">{mock.org}</span>
                              </p>
                            </div>

                            {/* Bio */}
                            {result?.user?.bio && (
                              <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 italic leading-relaxed pl-3 border-l-2 border-indigo-500/30">
                                "{result.user.bio}"
                              </p>
                            )}

                            {/* City and Budget details */}
                            <div className="flex flex-wrap gap-2 text-[10px] font-bold text-gray-500">
                              {result?.preferences?.preferred_city && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/60 shadow-sm text-gray-700 dark:text-gray-300">
                                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                                  {result.preferences.preferred_city}
                                </div>
                              )}
                              {result?.preferences?.min_rent_budget && result?.preferences?.max_rent_budget && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800/60 shadow-sm text-gray-700 dark:text-gray-300">
                                  <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                                  ₹{result.preferences.min_rent_budget.toLocaleString()} - ₹{result.preferences.max_rent_budget.toLocaleString()}
                                </div>
                              )}
                            </div>

                            {/* Lifestyle badges */}
                            {habitBadges.length > 0 && (
                              <div className="space-y-1.5">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Habit tags</span>
                                <div className="flex flex-wrap gap-1">
                                  {habitBadges.slice(0, 3).map((badge, idx) => (
                                    <div
                                      key={idx}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-[10px] rounded-full border shadow-sm font-semibold ${badge.color}`}
                                    >
                                      <span>{badge.emoji}</span>
                                      <span>{badge.text}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Verification info / Move in */}
                            <div className="pt-2 border-t border-gray-100 dark:border-gray-800/60 flex items-center justify-between text-[10px] font-semibold text-gray-400">
                              <span>Move-in: <strong className="text-gray-600 dark:text-gray-300">{mock.moveInDate}</strong></span>
                              <span>Languages: <strong className="text-gray-600 dark:text-gray-300">{mock.languages}</strong></span>
                            </div>
                          </CardContent>
                        </div>

                        {/* CTA actions */}
                        <div className="p-6 pt-0 space-y-3">
                          {/* View details */}


                          {/* Quick matches buttons */}
                          <div className="grid grid-cols-3 gap-2">
                            <motion.div whileTap={{ scale: 0.95 }} className="w-full">
                              <Button
                                size="sm"
                                onClick={() => handleAction(targetId, 'shortlist')}
                                disabled={actionLoading === targetId}
                                variant="outline"
                                className="w-full h-10 rounded-xl border-yellow-200 hover:bg-yellow-50 dark:border-yellow-900/40 dark:hover:bg-yellow-950/20"
                                title="Shortlist"
                              >
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500/20" />
                              </Button>
                            </motion.div>
                            <motion.div whileTap={{ scale: 0.95 }} className="w-full">
                              <Button
                                size="sm"
                                onClick={() => handleAction(targetId, 'connect')}
                                disabled={actionLoading === targetId}
                                className="w-full h-10 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 shadow-md shadow-blue-500/10"
                                title="Connect"
                              >
                                <Heart className="w-4 h-4 text-white fill-white/20" />
                              </Button>
                            </motion.div>
                            <motion.div whileTap={{ scale: 0.95 }} className="w-full">
                              <Button
                                size="sm"
                                onClick={() => handleAction(targetId, 'pass')}
                                disabled={actionLoading === targetId}
                                variant="outline"
                                className="w-full h-10 rounded-xl border-gray-200 hover:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800"
                                title="Pass"
                              >
                                <X className="w-4 h-4 text-gray-500" />
                              </Button>
                            </motion.div>
                          </div>

                          {/* Report & Block actions */}
                          <div className="flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-800/60">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="flex-1 text-[10px] h-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg"
                              onClick={() => handleReport(targetId, userName)}
                            >
                              <AlertCircle className="w-3.5 h-3.5 mr-1" />
                              Report
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="flex-1 text-[10px] h-8 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg"
                              onClick={() => handleBlock(targetId, userName)}
                              disabled={actionLoading === targetId}
                            >
                              <Shield className="w-3.5 h-3.5 mr-1" />
                              Block
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  )
                })}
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
