'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import {
  MapPin, Shield, ArrowLeft, MessageCircle,
  Sparkles, Bookmark, UserRoundCheck, ShieldAlert
} from 'lucide-react'

interface PublicProfile {
  user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
    is_verified: boolean
    age?: number
  }
  compatibility_score: number
  breakdown: {
    location?: { score: number; max_score: number }
    budget?: { score: number; max_score: number }
    habits?: { score: number; max_score: number }
    cleanliness?: { score: number; max_score: number }
  }
  compatibility_factors: string[]
  preferences?: {
    preferred_city?: string
    preferred_areas?: string[]
    min_rent_budget?: number
    max_rent_budget?: number
    lifestyle_tags?: string[]
    room_type?: string
    sleep_schedule?: string
    dietary_preference?: string
    cleanliness_level?: number
    user_type?: string
  }
}

export default function PublicProfilePage() {
  const params = useParams()
  const router = useRouter()
  const userId = params?.userId as string

  const [profile, setProfile] = useState<PublicProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!userId) return
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await api.get(`/api/matches/${userId}`)
        if (data.error) {
          setError(data.error)
        } else {
          setProfile(data)
        }
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Could not load this profile.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [userId])

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
        <Navigation />
        <LoadingState message="Loading profile..." />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col">
        <Navigation />
        <div className="flex flex-col items-center justify-center flex-1 gap-4 px-6">
          <p className="text-sm text-neutral-500 text-center">{error || 'Profile not found.'}</p>
          <Button onClick={() => router.back()} variant="outline" className="text-xs font-bold h-9 gap-2">
            <ArrowLeft className="w-4 h-4" /> Go Back
          </Button>
        </div>
      </div>
    )
  }

  const { user, compatibility_score, breakdown, compatibility_factors, preferences } = profile

  // Rebuild breakdowns array in the same format as discover page
  const breakdowns = [
    breakdown?.location && { label: 'Location', value: Math.round((breakdown.location.score / breakdown.location.max_score) * 100) },
    breakdown?.budget && { label: 'Budget', value: Math.round((breakdown.budget.score / breakdown.budget.max_score) * 100) },
    breakdown?.habits && { label: 'Daily Habits', value: Math.round((breakdown.habits.score / breakdown.habits.max_score) * 100) },
    breakdown?.cleanliness && { label: 'Cleanliness', value: Math.round((breakdown.cleanliness.score / breakdown.cleanliness.max_score) * 100) },
  ].filter(Boolean) as { label: string; value: number }[]

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 flex flex-col">
      <Navigation />

      <div className="max-w-5xl mx-auto w-full px-6 py-8 flex flex-col lg:flex-row gap-8">

        {/* Left: Profile Card — same as discover foreground card */}
        <div className="flex-1 flex flex-col items-center">

          {/* Back button */}
          <div className="w-full max-w-sm mb-4 flex items-center gap-2">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Connections
            </button>
          </div>

          {/* The card — exactly matching discover's foreground card */}
          <div
            className="relative w-full max-w-sm bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl dark:shadow-black/50 flex flex-col overflow-hidden"
            style={{ height: '580px' }}
          >
            {/* Super Match Badge */}
            {compatibility_score >= 90 && (
              <div className="absolute top-4 left-4 z-10 bg-black dark:bg-white text-white dark:text-black text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-bold shadow-md">
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                Super Match
              </div>
            )}

            {/* Compatibility Score Badge */}
            <div className="absolute top-4 right-4 z-10 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs px-3 py-1.5 rounded-full font-bold shadow-sm">
              <span className="text-neutral-700 dark:text-neutral-300">{compatibility_score}% Compatible</span>
            </div>

            {/* Avatar section (58% height) */}
            <div className="bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center relative select-none" style={{ height: '58%' }}>
              {user.profile_image_url ? (
                <img
                  src={user.profile_image_url}
                  alt={user.name}
                  className="w-full h-full object-cover select-none pointer-events-none"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-neutral-200 dark:bg-neutral-900 text-7xl select-none">👤</div>
              )}
              {/* Gradient overlay */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white dark:from-neutral-900 to-transparent" />
            </div>

            {/* Identity + Info layer */}
            <div className="flex flex-col gap-3 px-6 pt-3 pb-5 flex-1 min-h-0 bg-white dark:bg-neutral-900">
              {/* Name + Location */}
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-xl font-bold text-black dark:text-white">
                    {user.name}{user.age ? `, ${user.age}` : ''}
                    {user.is_verified && (
                      <Shield className="inline w-3.5 h-3.5 ml-1.5 text-neutral-700 dark:text-neutral-300 -translate-y-0.5" />
                    )}
                  </h1>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                    {preferences?.preferred_city || 'Location not shared'}
                  </p>
                </div>
                <Link href="/connections">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 border border-neutral-200 dark:border-neutral-800 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 shrink-0"
                  >
                    <MessageCircle className="text-neutral-500 dark:text-neutral-400 w-4 h-4" />
                  </Button>
                </Link>
              </div>

              {/* Bio */}
              {user.bio && (
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2 italic">
                  "{user.bio}"
                </p>
              )}

              {/* Habit Tags */}
              <div className="flex flex-wrap gap-1.5 select-none">
                {preferences?.lifestyle_tags && preferences.lifestyle_tags.length > 0 ? (
                  preferences.lifestyle_tags.slice(0, 4).map((tag, idx) => (
                    <span key={idx} className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{tag}</span>
                  ))
                ) : (
                  <>
                    {preferences?.sleep_schedule && (
                      <span className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{preferences.sleep_schedule}</span>
                    )}
                    {preferences?.dietary_preference && (
                      <span className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{preferences.dietary_preference}</span>
                    )}
                    {preferences?.room_type && (
                      <span className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">{preferences.room_type} Room</span>
                    )}
                    {preferences?.user_type && (
                      <span className="text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">
                        {preferences.user_type === 'have_room' ? '🏠 Has Room' : '🔍 Needs Room'}
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Key Stats Grid */}
              <div className="grid grid-cols-3 gap-2 mt-auto">
                <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5 font-bold uppercase tracking-wider">Budget</p>
                  <p className="text-xs font-bold text-black dark:text-white">
                    {preferences?.min_rent_budget ? `₹${Math.round(preferences.min_rent_budget / 1000)}k` : '—'}–{preferences?.max_rent_budget ? `₹${Math.round(preferences.max_rent_budget / 1000)}k` : '—'}
                  </p>
                </div>
                <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5 font-bold uppercase tracking-wider">Room</p>
                  <p className="text-xs font-bold text-black dark:text-white capitalize">
                    {preferences?.room_type || '—'}
                  </p>
                </div>
                <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5 font-bold uppercase tracking-wider">Verified</p>
                  <p className="text-xs font-bold text-black dark:text-white flex items-center justify-center gap-1 select-none">
                    <Shield className="w-3 h-3 text-neutral-700 dark:text-neutral-300" /> ID
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar — exactly matching discover's compatibility panel */}
        <div className="w-full lg:w-64 shrink-0 flex flex-col gap-4">
          <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider mb-1">Compatibility</p>

          {/* Overall Score Circle */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col items-center gap-2 shadow-sm select-none">
            <div className="w-16 h-16 rounded-full border-4 border-black dark:border-white flex items-center justify-center">
              <span className="text-lg font-black text-black dark:text-white">{compatibility_score}%</span>
            </div>
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Match Score</p>
          </div>

          {/* Progress Bars Breakdown */}
          {breakdowns.length > 0 && (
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
          )}

          {/* Shared Traits */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
            <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300">You Both Are</p>
            <div className="flex flex-wrap gap-1.5">
              {compatibility_factors && compatibility_factors.length > 0 ? (
                compatibility_factors.slice(0, 4).map((factor, idx) => (
                  <span key={idx} className="text-[10px] font-bold bg-neutral-950 dark:bg-neutral-100 text-white dark:text-neutral-900 px-2.5 py-1 rounded-full">{factor}</span>
                ))
              ) : (
                <span className="text-[10px] text-neutral-400">No shared traits found</span>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 flex flex-col gap-2 shadow-sm">
            <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">Quick Actions</p>

            <Link href="/connections" className="w-full">
              <Button className="w-full flex items-center justify-center gap-2 bg-black dark:bg-white text-white dark:text-black text-xs py-2 h-10 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all font-bold">
                <MessageCircle className="w-3.5 h-3.5" /> Message
              </Button>
            </Link>

            <Button
              onClick={() => router.back()}
              variant="outline"
              className="w-full flex items-center justify-center gap-2 border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs py-2 h-10 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Go Back
            </Button>
          </div>

          {/* Report */}
          <button className="text-xs text-neutral-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1.5 mx-auto transition-colors font-medium">
            <ShieldAlert className="w-3.5 h-3.5" />
            Report profile
          </button>
        </div>

      </div>
    </div>
  )
}
