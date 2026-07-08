'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { usersApi } from '@/lib/api'
import { isAuthenticated, clearTokens } from '@/lib/auth'
import type { User as ProfileUser } from "../../lib/types"
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  Users, MessageCircle, MapPin, Calendar, Clock, Zap, Shield,
  UserPlus, Search, User as UserIcon, ShieldCheck, Heart, Sparkles
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<ProfileUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login')
      return
    }

    const fetchUser = async () => {
      try {
        const userData = await usersApi.getMyProfile()
        setUser(userData)
      } catch (err) {
        clearTokens()
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <LoadingState message="Loading your dashboard..." />
      </div>
    )
  }

  const quickActions = [
    {
      title: 'Discover Roommates',
      description: 'Browse compatible matches in your area',
      icon: Search,
      href: '/discover',
      color: 'from-blue-600 to-cyan-500',
      bgColor: 'bg-blue-50/50 dark:bg-blue-950/20'
    },
    {
      title: 'Advanced Search',
      description: 'Filter by specific preferences & locations',
      icon: MapPin,
      href: '/search',
      color: 'from-emerald-600 to-teal-500',
      bgColor: 'bg-emerald-50/50 dark:bg-emerald-950/20'
    },
    {
      title: 'My Connections',
      description: 'View your shortlist & roommate matches',
      icon: Users,
      href: '/connections',
      color: 'from-purple-600 to-pink-500',
      bgColor: 'bg-purple-50/50 dark:bg-purple-950/20'
    },
    {
      title: 'Secure Messages',
      description: 'Chat with compatible matching partners',
      icon: MessageCircle,
      href: '/chats',
      color: 'from-yellow-600 to-orange-500',
      bgColor: 'bg-yellow-50/50 dark:bg-yellow-950/20'
    },
  ]

  const userName = user?.name || 'Roommate'
  const initials = userName.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2)

  // Calculate profile completeness trust score
  let trustScore = 40
  if (user?.is_verified) trustScore += 30
  if (user?.phone) trustScore += 15
  if (user?.profile_image_url) trustScore += 15

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8FAFC] via-white to-blue-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/10">
      <Navigation />

      {/* Background Blurs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none opacity-40 dark:opacity-20">
        <div className="absolute top-1/4 -right-40 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -left-40 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px]" />
      </div>

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-5xl space-y-8">
        
        {/* Profile/Welcome Cover Banner */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[28px] overflow-hidden shadow-xl"
        >
          {/* Cover gradient */}
          <div className="h-32 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 relative">
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:12px_12px]" />
          </div>

          <div className="p-6 pt-0 relative flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4 text-center md:text-left">
              {/* Profile Image / Initial Avatar overlapping */}
              <div className="w-24 h-24 rounded-full bg-white dark:bg-gray-900 p-1 shadow-2xl relative -mt-10">
                <div className="w-full h-full rounded-full overflow-hidden bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
                  {user?.profile_image_url ? (
                    <img src={user.profile_image_url} alt={userName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{initials}</span>
                  )}
                </div>
              </div>

              <div className="space-y-1 mb-1">
                <h2 className="text-3xl font-black text-gray-900 dark:text-white flex items-center justify-center md:justify-start gap-2">
                  Welcome back, {userName}!
                  {user?.is_verified && (
                    <ShieldCheck className="w-6 h-6 text-blue-500 fill-blue-500/10" />
                  )}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold">
                  You are viewing your matching activity dashboard
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 mb-1">
              <Link href="/profile">
                <Button variant="outline" className="rounded-xl h-10 px-5 font-bold text-xs">
                  Edit Profile
                </Button>
              </Link>
              <Link href="/preferences">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl h-10 px-5 font-bold text-xs shadow-md shadow-blue-500/10">
                  Update Questionnaire
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Trust indicator */}
          <motion.div variants={scaleIn}>
            <Card className="border border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-lg rounded-[24px] overflow-hidden">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Trust index Score</span>
                  <span className="text-3xl font-black text-gray-900 dark:text-white block">{trustScore}%</span>
                  <div className="w-32 bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-400 to-blue-500 h-full rounded-full" style={{ width: `${trustScore}%` }} />
                  </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Verification Status */}
          <motion.div variants={scaleIn}>
            <Card className="border border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-lg rounded-[24px] overflow-hidden">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Identity Verification</span>
                  <span className="text-xl font-extrabold text-gray-900 dark:text-white block">
                    {user?.is_verified ? 'Host Verified' : 'Verification Pending'}
                  </span>
                  <span className="text-[10px] text-gray-400 block font-semibold">
                    {user?.is_verified ? 'Government ID confirmed' : 'Verify ID to boost matching priority'}
                  </span>
                </div>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${user?.is_verified ? 'bg-blue-50 text-blue-600' : 'bg-yellow-50 text-yellow-600'}`}>
                  {user?.is_verified ? <Shield className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Member Registration */}
          <motion.div variants={scaleIn}>
            <Card className="border border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 shadow-lg rounded-[24px] overflow-hidden">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Account Status</span>
                  <span className="text-xl font-extrabold text-gray-900 dark:text-white block">Member Active</span>
                  <span className="text-[10px] text-gray-400 block font-semibold">
                    Registered: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center text-purple-600">
                  <Calendar className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Quick Actions grid */}
        <div className="space-y-4">
          <h3 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-1.5 pl-1">
            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, idx) => (
              <motion.div key={idx} whileHover={{ y: -6, scale: 1.01 }}>
                <Link href={action.href}>
                  <Card className="h-full border border-gray-100 dark:border-gray-800/80 shadow-md hover:shadow-xl transition-all duration-300 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl group overflow-hidden flex flex-col justify-between rounded-[24px] p-6 cursor-pointer">
                    <div>
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform shadow-md`}>
                        <action.icon className="w-5 h-5" />
                      </div>
                      <h4 className="font-extrabold text-lg text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {action.title}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                        {action.description}
                      </p>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Complete Onboarding Banner */}
        <motion.div
          variants={slideUp}
          initial="hidden"
          animate="visible"
          className="mt-8"
        >
          <Card className="border border-purple-100 dark:border-purple-900/30 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20 shadow-xl rounded-[28px] overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none text-8xl">💡</div>
            <CardContent className="p-8 flex flex-col md:flex-row items-center gap-6 justify-between relative z-10">
              <div className="flex items-start gap-4 text-center md:text-left">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white flex-shrink-0 shadow-md mx-auto md:mx-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">Boost Compatibility Match Rates</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xl leading-relaxed">
                    Complete the onboarding questionnaire to ensure potential roommates inspect verified compatibility score breakdown statistics on cleanliness, budgets, and habits!
                  </p>
                </div>
              </div>
              <Link href="/preferences">
                <Button className="h-11 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-bold shadow-md shadow-indigo-500/10">
                  Configure Preferences <UserPlus className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}