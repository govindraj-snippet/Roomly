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
  MapPin, Shield, AlertCircle, Heart,
  Star, MessageCircle, X, Sparkles, Filter, Wallet, Sparkle, ArrowUpRight
} from 'lucide-react'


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
    else if (pref.work_pattern === 'office') badges.push({ text: 'Office (9-6)', emoji: '🏢', color: 'bg-slate-50 text-slate-700 dark:bg-slate-950/20 dark:text-slate-400 border-slate-100 dark:border-slate-900/30' })
    else if (pref.work_pattern === 'student') badges.push({ text: 'Student', emoji: '📚', color: 'bg-violet-50 text-violet-700 dark:bg-violet-950/20 dark:text-violet-400 border-violet-100 dark:border-violet-900/30' })
    else if (pref.work_pattern === 'freelance') badges.push({ text: 'Freelancer', emoji: '✍️', color: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950/20 dark:text-fuchsia-400 border-fuchsia-100 dark:border-fuchsia-900/30' })

    if (pref.room_type === 'private') badges.push({ text: 'Private Room', emoji: '🚪', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' })
    else if (pref.room_type === 'shared') badges.push({ text: 'Shared Room', emoji: '👥', color: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30' })

    return badges
  }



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
            {matches.map((match, index) => {
              const habitBadges = getHabitBadges(match?.preferences)
              const userName = match?.user?.name || 'Roommate'
              const targetId = match?.user?.id || ''
              const initials = userName.split(' ').filter(Boolean).map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
              const score = match?.compatibility_score ?? 0
              const scoreRadius = 22
              const circumference = 2 * Math.PI * scoreRadius
              const strokeDashoffset = circumference - (score / 100) * circumference
              const grads = getScoreGradients(score)
              
              const mock = getMockDetails(targetId, match?.preferences?.work_pattern || 'other')

              return (
                <motion.div key={targetId || index} variants={scaleIn}>
                  <Card className="h-full border border-gray-100 dark:border-gray-800 shadow-xl hover:shadow-2xl transition-all duration-300 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl group overflow-hidden flex flex-col justify-between rounded-3xl">
                    <div className="flex-1">
                      {/* Banner with Compatibility Ring */}
                      <div className="relative">
                        {/* Profile Image or Initial Avatar */}
                        {match?.user?.profile_image_url ? (
                          <div className="relative h-44 w-full overflow-hidden">
                            <img
                              src={match.user.profile_image_url}
                              alt={userName}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-80" />
                          </div>
                        ) : (
                          <div className={`w-full h-44 bg-gradient-to-br ${getInitialsGradient(userName)} flex items-center justify-center relative overflow-hidden`}>
                            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]"></div>
                            <span className="text-5xl font-extrabold text-white tracking-widest relative z-10 drop-shadow-md">{initials}</span>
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

                        {/* Match Label Badge */}
                        <div className="absolute bottom-3 left-4">
                          <Badge className={`${getScoreBgColor(score)} border-0 backdrop-blur-md px-3 py-1 shadow-md font-semibold text-xs rounded-full`}>
                            {getScoreLabel(score)}
                          </Badge>
                        </div>
                      </div>

                      <CardContent className="p-6 space-y-4">
                        {/* Name and Verification */}
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-extrabold text-2xl text-gray-900 dark:text-white tracking-tight">{userName}</h3>
                            {match?.user?.is_verified && (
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
                        {match?.user?.bio && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 italic leading-relaxed pl-3 border-l-2 border-indigo-500/30">
                            "{match.user.bio}"
                          </p>
                        )}

                        {/* Details (Location, Budget) */}
                        <div className="flex flex-wrap gap-2 text-xs">
                          {match?.preferences?.preferred_city && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 text-gray-700 dark:text-gray-300 font-semibold border border-gray-100 dark:border-gray-800/60 shadow-sm">
                              <MapPin className="w-3.5 h-3.5 text-blue-500" />
                              {match.preferences.preferred_city}
                              {match.preferences.preferred_areas && match.preferences.preferred_areas.length > 0 && (
                                <span className="text-gray-400 font-normal">
                                  ({match.preferences.preferred_areas.slice(0, 1).join(', ')})
                                </span>
                              )}
                            </div>
                          )}
                          {match?.preferences?.min_rent_budget && match?.preferences?.max_rent_budget && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 text-gray-700 dark:text-gray-300 font-semibold border border-gray-100 dark:border-gray-800/60 shadow-sm">
                              <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                              ₹{match.preferences.min_rent_budget.toLocaleString()} - ₹{match.preferences.max_rent_budget.toLocaleString()}
                            </div>
                          )}
                        </div>

                        {/* Lifestyle Badges */}
                        {habitBadges.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Lifestyle Habits</span>
                            <div className="flex flex-wrap gap-1.5">
                              {habitBadges.slice(0, 4).map((badge, idx) => (
                                <div
                                  key={idx}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border shadow-sm font-medium ${badge.color}`}
                                >
                                  <span>{badge.emoji}</span>
                                  <span>{badge.text}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Key Compatibility Factors */}
                        {match?.compatibility_factors && match.compatibility_factors.length > 0 && (
                          <div className="pt-2 border-t border-gray-100 dark:border-gray-800/60 space-y-1.5">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-indigo-500" />
                              Highlights
                            </span>
                            <div className="space-y-1">
                              {match.compatibility_factors.slice(0, 2).map((factor, idx) => (
                                <div key={idx} className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1.5">
                                  <Sparkle className="w-3 h-3 text-indigo-500/60 flex-shrink-0" />
                                  <span className="line-clamp-1">{factor}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Move-in and Languages details */}
                        <div className="pt-2 border-t border-gray-100 dark:border-gray-800/60 flex items-center justify-between text-[10px] font-semibold text-gray-400">
                          <span>Move-in: <strong className="text-gray-600 dark:text-gray-300">{mock.moveInDate}</strong></span>
                          <span>Languages: <strong className="text-gray-600 dark:text-gray-300">{mock.languages}</strong></span>
                        </div>
                      </CardContent>
                    </div>

                    <div className="p-6 pt-0 space-y-3">


                      {/* Action Buttons */}
                      <div className="grid grid-cols-4 gap-2">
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
                            onClick={() => handleAction(targetId, 'super')}
                            disabled={actionLoading === targetId}
                            variant="outline"
                            className="w-full h-10 rounded-xl border-purple-200 hover:bg-purple-50 dark:border-purple-900/40 dark:hover:bg-purple-950/20"
                            title="Super Match"
                          >
                            <Sparkles className="w-4 h-4 text-purple-500" />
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

                      {/* Safety Actions */}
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
