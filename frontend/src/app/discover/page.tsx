'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { matchesApi, discoveryApi, safetyApi, type Match } from '@/lib/api'
import Link from 'next/link'
import { ReportModal } from '@/components/ReportModal'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  MapPin, AlertCircle, Heart, Star, X, Sparkles, Filter,
  House, Settings, Info, Bell, Check, UserRoundCheck, Bookmark,
  Shield, ShieldAlert, ChevronDown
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

  // Tinder Card Stack States
  const [currentIndex, setCurrentIndex] = useState(0)
  const [superMatchesLeft, setSuperMatchesLeft] = useState(2)
  const [activity, setActivity] = useState({
    connected: 8,
    shortlisted: 14,
    passed: 23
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
      setCurrentIndex(0)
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
      setCurrentIndex(0)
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
          setActivity(prev => ({ ...prev, connected: prev.connected + 1 }))
          break
        case 'shortlist':
          response = await discoveryApi.shortlistUser(targetId)
          setActivity(prev => ({ ...prev, shortlisted: prev.shortlisted + 1 }))
          break
        case 'pass':
          response = await discoveryApi.passUser(targetId)
          setActivity(prev => ({ ...prev, passed: prev.passed + 1 }))
          break
        case 'super':
          response = await discoveryApi.superMatchUser(targetId)
          setSuperMatchesLeft(prev => Math.max(0, prev - 1))
          setActivity(prev => ({ ...prev, connected: prev.connected + 1 }))
          break
      }

      if (response.match_created) {
        setSuccessMessage(`🎉 ${response.message} - Match created!`)
      } else {
        setSuccessMessage(response.message)
      }

      // Move to next card
      setCurrentIndex(prev => prev + 1)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Action failed')
    } finally {
      setActionLoading(null)
    }

    setTimeout(() => setSuccessMessage(''), 3000)
  }

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (loading || matches.length === 0 || currentIndex >= matches.length || reportModalOpen) return
      
      const currentMatch = matches[currentIndex]
      
      if (e.key === 'ArrowLeft') {
        // Pass
        handleAction(currentMatch.user.id, 'pass')
      } else if (e.key === 'ArrowRight') {
        // Connect
        handleAction(currentMatch.user.id, 'connect')
      } else if (e.key === 'ArrowUp') {
        // Super Match
        if (superMatchesLeft > 0) {
          handleAction(currentMatch.user.id, 'super')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex, matches, loading, superMatchesLeft, reportModalOpen])

  const handleBlock = async (targetId: string, targetName: string) => {
    if (!confirm(`Block ${targetName}? They won't appear in your search results anymore.`)) {
      return
    }

    setActionLoading(targetId)
    setSuccessMessage('')

    try {
      await safetyApi.blockUser(targetId)
      setSuccessMessage(`${targetName} has been blocked`)
      
      // Move to next card and filter matches
      setMatches(prev => prev.filter(m => m.user.id !== targetId))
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

  // Current match data
  const hasMatches = matches.length > 0 && currentIndex < matches.length
  const currentMatch = hasMatches ? matches[currentIndex] : null
  
  // Sidebar "Up Next" match queue
  const matchQueue = hasMatches ? matches.slice(currentIndex + 1, currentIndex + 6) : []
  const remainingCount = hasMatches ? matches.length - currentIndex - 1 : 0

  // Deterministic breakdowns for compatibility scores
  const getBreakdowns = (score: number) => {
    return [
      { label: 'Budget Overlap', value: Math.min(100, score + 4) },
      { label: 'Lifestyle Fit', value: Math.max(20, score - 2) },
      { label: 'Sleep Schedule', value: Math.max(20, score - 5) },
      { label: 'Cleanliness', value: Math.min(100, score + 1) },
      { label: 'Location', value: Math.min(100, score + 2) }
    ]
  }

  const breakdowns = currentMatch ? getBreakdowns(currentMatch.compatibility_score) : []

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      {/* Sub-Navigation Filter Bar */}
      <div id="filter-bar" className="w-full bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-850 px-6 py-3 sticky top-[65px] z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-neutral-500 font-bold uppercase tracking-wider">Filter by:</span>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-sm border-neutral-300 dark:border-neutral-700 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              <Filter className="w-3.5 h-3.5" />
              Budget & City
              <ChevronDown className="w-3 h-3 text-neutral-400" />
            </Button>
            {hasMatches && (
              <span className="text-xs text-neutral-400">
                Showing match stack of <span className="font-bold text-neutral-700 dark:text-neutral-300">{matches.length - currentIndex} profiles</span>
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2 self-end md:self-auto">
            {showFilters && (
              <Button onClick={clearFilters} variant="ghost" className="text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500">
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Expandable filters dropdown block */}
        {showFilters && (
          <div className="max-w-7xl mx-auto mt-4 p-4 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-4 items-end animate-none">
            <div>
              <Label htmlFor="city" className="text-xs font-bold uppercase tracking-wider text-neutral-500">City</Label>
              <Input
                id="city"
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                placeholder="e.g., Bangalore"
                className="h-10 mt-1.5 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
              />
            </div>
            <div>
              <Label htmlFor="min_budget" className="text-xs font-bold uppercase tracking-wider text-neutral-500">Min Budget (₹)</Label>
              <Input
                id="min_budget"
                type="number"
                value={filters.min_budget}
                onChange={(e) => setFilters({ ...filters, min_budget: e.target.value })}
                placeholder="5000"
                className="h-10 mt-1.5 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
              />
            </div>
            <div>
              <Label htmlFor="max_budget" className="text-xs font-bold uppercase tracking-wider text-neutral-500">Max Budget (₹)</Label>
              <Input
                id="max_budget"
                type="number"
                value={filters.max_budget}
                onChange={(e) => setFilters({ ...filters, max_budget: e.target.value })}
                placeholder="25000"
                className="h-10 mt-1.5 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleFilter} className="flex-1 h-10 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold">
                Apply
              </Button>
              <Button onClick={() => setShowFilters(false)} variant="outline" className="h-10 border-neutral-300 dark:border-neutral-700">
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Main Discovery Area */}
      <main id="discovery-main" className="w-full bg-neutral-50 dark:bg-neutral-950 px-6 py-12">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Left Sidebar — Match Queue */}
          <div id="match-queue" className="w-full lg:w-64 shrink-0 flex flex-col gap-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider">Up Next</p>
              <span className="text-xs text-neutral-400">{remainingCount} remaining</span>
            </div>

            {/* Queue List */}
            <div className="flex flex-row lg:flex-col gap-3 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none w-full">
              {matchQueue.map((match, idx) => (
                <div 
                  key={match.user.id}
                  className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 flex items-center gap-3 shrink-0 w-56 lg:w-full hover:border-neutral-400 dark:hover:border-neutral-600 transition-all cursor-pointer select-none"
                  onClick={() => setCurrentIndex(currentIndex + idx + 1)}
                >
                  {match.user.profile_image_url ? (
                    <img src={match.user.profile_image_url} alt={match.user.name} className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 object-cover shrink-0 border border-neutral-200 dark:border-neutral-800"/>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-lg font-bold shrink-0 border border-neutral-200 dark:border-neutral-800">👤</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-black dark:text-white truncate">{match.user.name}{match.user.age ? `, ${match.user.age}` : ''}</p>
                    <p className="text-xs text-neutral-400 truncate">{match.preferences.preferred_city || 'Unknown Location'}</p>
                  </div>
                  <span className="text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-1.5 py-0.5 rounded-full shrink-0 font-bold">{match.compatibility_score}%</span>
                </div>
              ))}
              
              {matchQueue.length === 0 && (
                <div className="bg-white/40 dark:bg-neutral-900/40 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl p-4 text-center w-full">
                  <p className="text-xs text-neutral-400">Queue empty</p>
                </div>
              )}
            </div>

            {/* Your Activity Summary */}
            <div className="mt-4 border-t border-neutral-200 dark:border-neutral-800 pt-4 hidden lg:flex flex-col">
              <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider mb-3">Your Activity</p>
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserRoundCheck className="text-neutral-400 w-4 h-4" />
                    <span className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">Connected</span>
                  </div>
                  <span className="text-xs font-bold text-black dark:text-white bg-neutral-200/50 dark:bg-neutral-800 px-2 py-0.5 rounded-full">{activity.connected}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bookmark className="text-neutral-400 w-4 h-4" />
                    <span className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">Shortlisted</span>
                  </div>
                  <span className="text-xs font-bold text-black dark:text-white bg-neutral-200/50 dark:bg-neutral-800 px-2 py-0.5 rounded-full">{activity.shortlisted}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <X className="text-neutral-400 w-4 h-4" />
                    <span className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">Passed</span>
                  </div>
                  <span className="text-xs font-bold text-black dark:text-white bg-neutral-200/50 dark:bg-neutral-800 px-2 py-0.5 rounded-full">{activity.passed}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center — Profile Card Stack */}
          <div id="card-stack" className="flex-1 w-full flex flex-col items-center select-none">
            
            {/* Success / Error Banners */}
            {successMessage && (
              <div className="w-full max-w-md mb-4 p-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-xl text-xs font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-neutral-500" />
                {successMessage}
              </div>
            )}
            
            {error && (
              <div className="w-full max-w-md mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {loading ? (
              <div className="w-full max-w-md h-[600px] flex items-center justify-center">
                <LoadingState message="Finding compatible roommates..." />
              </div>
            ) : !hasMatches ? (
              <div className="w-full max-w-md h-[600px] flex items-center justify-center">
                <EmptyState
                  emoji="🔍"
                  title="No matches found"
                  description="Try adjusting your filters or complete your preferences to see more matches"
                  actionText="Reset Filters"
                  onAction={clearFilters}
                />
              </div>
            ) : (
              <>
                {/* Progress Indicators */}
                <div className="w-full max-w-md flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {[...Array(Math.min(5, matches.length))].map((_, i) => (
                        <div 
                          key={i} 
                          className={`w-6 h-1.5 rounded-full transition-colors ${i === currentIndex % 5 ? 'bg-black dark:bg-white' : 'bg-neutral-200 dark:bg-neutral-800'}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-neutral-400 font-bold">{currentIndex + 1} of {matches.length}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium">{superMatchesLeft} Super Matches left</span>
                  </div>
                </div>

                {/* Stack Container */}
                <div className="relative w-full max-w-md" style={{ height: '620px' }}>
                  
                  {/* Background Card 3 (Deepest) */}
                  {currentIndex + 2 < matches.length && (
                    <div className="absolute inset-x-0 top-4 mx-auto w-[88%] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm" style={{ height: '540px', zIndex: 1, transform: 'translateY(16px) scale(0.94)', opacity: 0.5 }}></div>
                  )}

                  {/* Background Card 2 */}
                  {currentIndex + 1 < matches.length && (
                    <div className="absolute inset-x-0 top-0 mx-auto w-[94%] bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-md" style={{ height: '560px', zIndex: 2, transform: 'translateY(8px) scale(0.97)', opacity: 0.85 }}></div>
                  )}

                  {/* Foreground Card */}
                  {currentMatch && (
                    <motion.div 
                      key={currentMatch.user.id}
                      className="absolute inset-x-0 top-0 w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl dark:shadow-black/50 flex flex-col overflow-hidden hover:-translate-y-1 transition-all duration-200" 
                      style={{ height: '580px', zIndex: 3 }}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0, x: -100 }}
                      transition={{ duration: 0.3 }}
                    >
                      {/* Super Match Badge */}
                      {currentMatch.compatibility_score >= 90 && (
                        <div className="absolute top-4 left-4 z-10 bg-black dark:bg-white text-white dark:text-black text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-bold shadow-md">
                          <Sparkles className="w-3.5 h-3.5 fill-current" />
                          Super Match
                        </div>
                      )}

                      {/* Compatibility Score Badge */}
                      <div className="absolute top-4 right-4 z-10 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs px-3 py-1.5 rounded-full font-bold shadow-sm">
                        <span className="text-neutral-700 dark:text-neutral-300">{currentMatch.compatibility_score}% Compatible</span>
                      </div>

                      {/* Visual Layer - Avatar (58% height) */}
                      <div className="bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center relative select-none" style={{ height: '58%' }}>
                        {currentMatch.user.profile_image_url ? (
                          <img 
                            src={currentMatch.user.profile_image_url} 
                            alt={currentMatch.user.name} 
                            className="w-full h-full object-cover select-none pointer-events-none"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-neutral-200 dark:bg-neutral-900 text-7xl select-none">👤</div>
                        )}
                        {/* Gradient overlay at bottom */}
                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-neutral-900 to-transparent"></div>
                      </div>

                      {/* Identity + Info Layer */}
                      <div className="flex flex-col gap-3 px-6 pt-3 pb-5 flex-1 min-h-0 bg-white dark:bg-neutral-900">
                        {/* Name + Location + Bookmark Save */}
                        <div className="flex items-start justify-between">
                          <div>
                            <h2 className="text-xl font-bold text-black dark:text-white">
                              {currentMatch.user.name}{currentMatch.user.age ? `, ${currentMatch.user.age}` : ''}
                            </h2>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                              {currentMatch.preferences.preferred_city || 'Unknown Location'}
                            </p>
                          </div>
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={actionLoading === currentMatch.user.id}
                            onClick={() => handleAction(currentMatch.user.id, 'shortlist')}
                            className="w-8 h-8 border border-neutral-200 dark:border-neutral-800 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 shrink-0"
                          >
                            <Bookmark className="text-neutral-500 dark:text-neutral-400 w-4 h-4" />
                          </Button>
                        </div>

                        {/* Bio */}
                        {currentMatch.user.bio && (
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2 italic">
                            "{currentMatch.user.bio}"
                          </p>
                        )}

                        {/* Habit Tags */}
                        <div className="flex flex-wrap gap-1.5 select-none">
                          {currentMatch.preferences.lifestyle_tags && currentMatch.preferences.lifestyle_tags.length > 0 ? (
                            currentMatch.preferences.lifestyle_tags.slice(0, 4).map((tag, idx) => (
                              <span key={idx} className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{tag}</span>
                            ))
                          ) : (
                            <>
                              {currentMatch.preferences.sleep_schedule && (
                                <span className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{currentMatch.preferences.sleep_schedule}</span>
                              )}
                              {currentMatch.preferences.dietary_preference && (
                                <span className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{currentMatch.preferences.dietary_preference}</span>
                              )}
                              {currentMatch.preferences.room_type && (
                                <span className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{currentMatch.preferences.room_type} Type</span>
                              )}
                            </>
                          )}
                        </div>

                        {/* Key Stats Grid */}
                        <div className="grid grid-cols-3 gap-2 mt-auto">
                          <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg p-2.5 text-center">
                            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5 font-bold uppercase tracking-wider">Budget</p>
                            <p className="text-xs font-bold text-black dark:text-white">
                              {currentMatch.preferences.min_rent_budget ? `₹${Math.round(currentMatch.preferences.min_rent_budget/1000)}k` : '₹10k'}–{currentMatch.preferences.max_rent_budget ? `₹${Math.round(currentMatch.preferences.max_rent_budget/1000)}k` : '₹20k'}
                            </p>
                          </div>
                          <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg p-2.5 text-center">
                            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5 font-bold uppercase tracking-wider">Move-in</p>
                            <p className="text-xs font-bold text-black dark:text-white">Mar 2026</p>
                          </div>
                          <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg p-2.5 text-center">
                            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5 font-bold uppercase tracking-wider">Verified</p>
                            <p className="text-xs font-bold text-black dark:text-white flex items-center justify-center gap-1 select-none">
                              <Shield className="w-3 h-3 text-neutral-700 dark:text-neutral-300" /> ID
                            </p>
                          </div>
                        </div>

                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Control Bar - Swipe Actions */}
                <div id="control-bar" className="flex items-center gap-6 mt-8">
                  {/* Pass */}
                  <div className="flex flex-col items-center gap-1">
                    <Button 
                      disabled={actionLoading === currentMatch?.user.id}
                      onClick={() => currentMatch && handleAction(currentMatch.user.id, 'pass')}
                      className="w-14 h-14 border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 rounded-full flex items-center justify-center hover:border-neutral-500 dark:hover:border-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800 shadow-sm text-neutral-500"
                    >
                      <X className="w-6 h-6 text-neutral-500 dark:text-neutral-400" />
                    </Button>
                    <span className="text-[10px] text-neutral-450 dark:text-neutral-500 font-bold uppercase">Pass</span>
                  </div>

                  {/* Super Match */}
                  <div className="flex flex-col items-center gap-1">
                    <Button 
                      disabled={actionLoading === currentMatch?.user.id || superMatchesLeft === 0}
                      onClick={() => currentMatch && handleAction(currentMatch.user.id, 'super')}
                      className="w-10 h-10 border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 rounded-full flex items-center justify-center hover:border-neutral-500 dark:hover:border-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800 shadow-sm text-neutral-500"
                    >
                      <Sparkles className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                    </Button>
                    <span className="text-[10px] text-neutral-450 dark:text-neutral-500 font-bold uppercase">Super</span>
                  </div>

                  {/* Connect */}
                  <div className="flex flex-col items-center gap-1">
                    <Button 
                      disabled={actionLoading === currentMatch?.user.id}
                      onClick={() => currentMatch && handleAction(currentMatch.user.id, 'connect')}
                      className="w-14 h-14 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center hover:bg-neutral-800 dark:hover:bg-neutral-200 shadow-lg"
                    >
                      <UserRoundCheck className="w-6 h-6" />
                    </Button>
                    <span className="text-[10px] text-neutral-700 dark:text-neutral-300 font-bold uppercase">Connect</span>
                  </div>

                  {/* Shortlist / Save */}
                  <div className="flex flex-col items-center gap-1">
                    <Button 
                      disabled={actionLoading === currentMatch?.user.id}
                      onClick={() => currentMatch && handleAction(currentMatch.user.id, 'shortlist')}
                      className="w-10 h-10 border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 rounded-full flex items-center justify-center hover:border-neutral-500 dark:hover:border-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800 shadow-sm text-neutral-500"
                    >
                      <Bookmark className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                    </Button>
                    <span className="text-[10px] text-neutral-450 dark:text-neutral-500 font-bold uppercase">Save</span>
                  </div>
                </div>

                {/* Keyboard Shortcut Hints */}
                <div className="mt-6 flex items-center gap-4 text-neutral-400 select-none">
                  <span className="text-[10px] flex items-center gap-1 font-medium">
                    <kbd className="border border-neutral-200 dark:border-neutral-800 rounded px-1.5 py-0.5 bg-white dark:bg-neutral-900 text-[10px] font-bold text-neutral-400">←</kbd>
                    Pass
                  </span>
                  <span className="text-[10px] flex items-center gap-1 font-medium">
                    <kbd className="border border-neutral-200 dark:border-neutral-800 rounded px-1.5 py-0.5 bg-white dark:bg-neutral-900 text-[10px] font-bold text-neutral-400">→</kbd>
                    Connect
                  </span>
                  <span className="text-[10px] flex items-center gap-1 font-medium">
                    <kbd className="border border-neutral-200 dark:border-neutral-800 rounded px-1.5 py-0.5 bg-white dark:bg-neutral-900 text-[10px] font-bold text-neutral-400">↑</kbd>
                    Super Match
                  </span>
                </div>
              </>
            )}

          </div>

          {/* Right Sidebar — Compatibility Breakdown */}
          {currentMatch && (
            <div id="compatibility-panel" className="w-full lg:w-64 shrink-0 flex flex-col gap-4">
              <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider mb-1">Compatibility</p>

              {/* Overall Score Circle */}
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col items-center gap-2 shadow-sm select-none">
                <div className="w-16 h-16 rounded-full border-4 border-black dark:border-white flex items-center justify-center">
                  <span className="text-lg font-black text-black dark:text-white">{currentMatch.compatibility_score}%</span>
                </div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Match Score</p>
              </div>

              {/* Progress Bars Breakdown */}
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col gap-3 shadow-sm select-none">
                <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">Breakdown</p>
                <div className="flex flex-col gap-3">
                  {breakdowns.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-neutral-500">{item.label}</span>
                        <span className="text-[11px] font-bold text-neutral-700 dark:text-neutral-300">{item.value}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-black dark:bg-white rounded-full transition-all duration-350" 
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shared Traits */}
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                <p className="text-xs font-bold text-neutral-750 dark:text-neutral-300">You Both Are</p>
                <div className="flex flex-wrap gap-1.5">
                  {currentMatch.compatibility_factors && currentMatch.compatibility_factors.length > 0 ? (
                    currentMatch.compatibility_factors.slice(0, 4).map((factor, idx) => (
                      <span key={idx} className="text-[10px] font-bold bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-900 px-2.5 py-1 rounded-full">{factor}</span>
                    ))
                  ) : (
                    <>
                      <span className="text-[10px] font-bold bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-900 px-2.5 py-1 rounded-full">Quiet</span>
                      <span className="text-[10px] font-bold bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-900 px-2.5 py-1 rounded-full">Neat</span>
                    </>
                  )}
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col gap-2 shadow-sm">
                <p className="text-xs font-bold text-neutral-750 dark:text-neutral-300 mb-1">Quick Actions</p>
                
                <Button 
                  disabled={actionLoading === currentMatch.user.id}
                  onClick={() => handleAction(currentMatch.user.id, 'connect')}
                  className="w-full flex items-center justify-center gap-2 bg-black dark:bg-white text-white dark:text-black text-xs py-2 h-10 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all font-bold"
                >
                  <UserRoundCheck className="w-3.5 h-3.5" /> Send Connect Request
                </Button>
                
                <Button 
                  disabled={actionLoading === currentMatch.user.id || superMatchesLeft === 0}
                  onClick={() => handleAction(currentMatch.user.id, 'super')}
                  variant="outline" 
                  className="w-full flex items-center justify-center gap-2 border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs py-2 h-10 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5 text-neutral-500" /> Use Super Match
                </Button>
                
                <Button 
                  disabled={actionLoading === currentMatch.user.id}
                  onClick={() => handleAction(currentMatch.user.id, 'shortlist')}
                  variant="outline" 
                  className="w-full flex items-center justify-center gap-2 border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs py-2 h-10 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all font-bold"
                >
                  <Bookmark className="w-3.5 h-3.5 text-neutral-500" /> Add to Shortlist
                </Button>
              </div>

              {/* Report profile link */}
              <button 
                onClick={() => handleReport(currentMatch.user.id, currentMatch.user.name)}
                className="text-xs text-neutral-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1.5 mx-auto transition-colors font-medium"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Report profile
              </button>

            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer id="footer" className="w-full bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 px-6 py-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-black dark:bg-white rounded-md flex items-center justify-center">
              <House className="text-white dark:text-black w-3 h-3" />
            </div>
            <span className="text-sm font-bold text-black dark:text-white">Roomly</span>
            <span className="text-xs text-neutral-300 dark:text-neutral-750 mx-2">·</span>
            <span className="text-xs text-neutral-450 dark:text-neutral-500">© 2026 All rights reserved.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="text-xs text-neutral-400 hover:text-black dark:hover:text-white">Privacy</Link>
            <Link href="/terms" className="text-xs text-neutral-400 hover:text-black dark:hover:text-white">Terms</Link>
            <Link href="/faq" className="text-xs text-neutral-400 hover:text-black dark:hover:text-white">Help</Link>
          </div>
        </div>
      </footer>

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
