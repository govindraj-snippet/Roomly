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
  Users, MessageCircle, MapPin, House,
  Calendar, Clock, Shield, Search, User as UserIcon, Settings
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
      <div className="min-h-screen bg-white dark:bg-neutral-950">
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
    },
    {
      title: 'Account Settings',
      description: 'Manage safety, blocks, & reports',
      icon: Settings,
      href: '/settings',
    },
    {
      title: 'My Connections',
      description: 'View your matches and requests',
      icon: Users,
      href: '/connections',
    },
    {
      title: 'Messages',
      description: 'Chat with your matches',
      icon: MessageCircle,
      href: '/chats',
    },
  ]

  const stats = [
    { label: 'Profile Status', value: user?.is_verified ? 'Verified' : 'Pending', icon: Shield },
    { label: 'Member Since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A', icon: Calendar },
  ]

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-5xl">
        {/* Welcome Section */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 variants={slideUp} className="text-3xl sm:text-4xl font-bold tracking-tight text-black dark:text-white mb-2">
            Welcome back, <span className="underline decoration-neutral-350 dark:decoration-neutral-700 underline-offset-4">{user?.name}!</span>
          </motion.h1>
          <motion.p variants={fadeIn} className="text-sm text-neutral-500 dark:text-neutral-400">
            Ready to find your perfect roommate?
          </motion.p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8"
        >
          {stats.map((stat, i) => (
            <motion.div key={i} variants={scaleIn}>
              <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-xl hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-800 dark:text-neutral-200">
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">{stat.label}</p>
                      <p className="text-lg font-bold text-black dark:text-white mt-0.5">{stat.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Profile Card */}
        <motion.div
          variants={slideUp}
          initial="hidden"
          animate="visible"
          className="mb-8"
        >
          <Card className="border border-neutral-200 dark:border-neutral-800 shadow-md bg-white dark:bg-neutral-900 rounded-xl">
            <CardHeader className="flex flex-row items-center gap-4 pb-4">
              <div className="w-10 h-10 rounded-xl bg-black dark:bg-white flex items-center justify-center text-white dark:text-black">
                <UserIcon className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-black dark:text-white">Your Profile</CardTitle>
                <CardDescription className="text-xs text-neutral-500">Manage your account settings</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1">Email</p>
                  <p className="text-sm font-semibold">{user?.email}</p>
                </div>
                <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 rounded-lg">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-1">Verification Status</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {user?.is_verified ? (
                      <>
                        <Shield className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                        <Badge className="bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">Verified</Badge>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-neutral-500" />
                        <Badge className="bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700">Pending</Badge>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Link href="/profile" className="flex-1">
                  <Button variant="outline" className="w-full h-11 border-neutral-300 dark:border-neutral-700 rounded-lg text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800 font-semibold">
                    Edit Profile
                  </Button>
                </Link>
                <Link href="/preferences" className="flex-1">
                  <Button className="w-full h-11 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold rounded-lg shadow-sm">
                    Update Preferences
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 variants={slideUp} className="text-xl font-bold tracking-tight mb-4">
            Quick Actions
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, i) => (
              <motion.div key={i} variants={scaleIn}>
                <Link href={action.href}>
                  <motion.div
                    className="h-full p-6 rounded-2xl border border-neutral-200 dark:border-neutral-850 bg-white dark:bg-neutral-900 hover:border-neutral-400 dark:hover:border-neutral-600 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-800 dark:text-neutral-250 mb-4 group-hover:scale-105 transition-transform">
                      <action.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base mb-1 text-black dark:text-white">{action.title}</h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">{action.description}</p>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  )
}
