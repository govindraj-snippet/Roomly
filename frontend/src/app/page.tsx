'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  fadeIn,
  slideUp,
  slideInLeft,
  scaleIn,
  staggerContainer,
  buttonPress
} from '@/lib/animations'
import { useTheme } from '@/hooks/useTheme'
import {
  Moon, Sun, MapPin, Sparkles, Heart, Star, Search, ShieldCheck,
  Compass, ArrowRight, Shield, MessageCircle, HelpCircle, ChevronRight
} from 'lucide-react'

const MOCK_ROOMMATES = [
  {
    id: 'roommate-1',
    name: 'Ananya Sharma',
    compatibility_score: 96,
    budget: '15K - 20K',
    occupation: 'UX Designer at Razorpay',
    sleep_schedule: 'Early bird 🌅',
    cleanliness: 'Cleanliness: 5/5 ✨',
    tags: ['🎨 Arts', '🍳 Cooking', '🏃‍♀️ Fitness'],
    initials: 'AS',
    gradient: 'from-pink-500 to-rose-500'
  },
  {
    id: 'roommate-2',
    name: 'Rohan Mehta',
    compatibility_score: 91,
    budget: '10K - 15K',
    occupation: 'SDE-2 at Amazon',
    sleep_schedule: 'Night owl 🦉',
    cleanliness: 'Cleanliness: 4/5 ✨',
    tags: ['🎮 Gaming', '⚽ Football', '🍿 Movies'],
    initials: 'RM',
    gradient: 'from-purple-500 to-indigo-500'
  },
  {
    id: 'roommate-3',
    name: 'Sarah D\'Souza',
    compatibility_score: 87,
    budget: '20K - 25K',
    occupation: 'Research Fellow at IISc',
    sleep_schedule: 'Flexible 🔄',
    cleanliness: 'Cleanliness: 5/5 ✨',
    tags: ['📚 Reading', '🌱 Gardening', '🎹 Music'],
    initials: 'SD',
    gradient: 'from-teal-500 to-emerald-500'
  }
]

const POPULAR_AREAS = [
  { name: 'Indiranagar', listings: 124, emoji: '🌳' },
  { name: 'Koramangala', listings: 198, emoji: '☕' },
  { name: 'HSR Layout', listings: 165, emoji: '🚲' },
  { name: 'Whitefield', listings: 92, emoji: '🏢' },
  { name: 'Jayanagar', listings: 88, emoji: '🏠' }
]

export default function HomePage() {
  const { isDark, toggleTheme } = useTheme()
  const [searchCity, setSearchCity] = useState('')
  const [searchBudget, setSearchBudget] = useState('')

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-gray-950 text-gray-900 dark:text-gray-100 overflow-hidden font-sans">
      {/* Background patterns */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none opacity-40 dark:opacity-20">
        <motion.div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px]"
          animate={{ y: [0, -20, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[120px]"
          animate={{ y: [0, -30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </div>

      {/* Header */}
      <motion.header
        className="border-b border-gray-100 dark:border-gray-900 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="text-3xl filter drop-shadow-sm">🏠</span>
            <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 tracking-tight">
              Roomly
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600 dark:text-gray-400">
            <Link href="/discover" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Discover</Link>
            <Link href="/search" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Find Homes</Link>
            <Link href="/faq" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Help</Link>
          </nav>

          <div className="flex items-center gap-4">
            <motion.button
              onClick={toggleTheme}
              className="p-2.5 rounded-full bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all border border-gray-100 dark:border-gray-800"
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
            >
              {isDark ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </motion.button>

            <Link href="/login">
              <Button variant="ghost" className="font-semibold text-sm h-10 px-5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900">
                Log In
              </Button>
            </Link>
            <Link href="/register">
              <Button className="font-semibold text-sm h-10 px-6 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md shadow-indigo-500/20" {...buttonPress}>
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8 space-y-24 relative z-10">
        {/* Hero Banner with Search Pill */}
        <section className="relative pt-8 pb-12 flex flex-col items-center text-center max-w-4xl mx-auto space-y-10">
          <motion.div
            variants={slideInLeft}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 backdrop-blur-md shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 animate-pulse" />
            <span className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-widest">
              Verified Safe Roommate Matching
            </span>
          </motion.div>

          <div className="space-y-4">
            <motion.h2
              variants={slideUp}
              initial="hidden"
              animate="visible"
              className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.1]"
            >
              Find your perfect roommate &{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 dark:from-blue-400 dark:via-purple-400 dark:to-cyan-400">
                ideal home.
              </span>
            </motion.h2>
            <motion.p
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed"
            >
              Stop searching blindly. Let our AI connect you with compatible roommates based on habits, budgets, and verified college or company credentials.
            </motion.p>
          </div>

          {/* Airbnb-style Search Capsule */}
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            className="w-full max-w-3xl bg-white dark:bg-gray-900 shadow-xl border border-gray-100 dark:border-gray-800 p-3 rounded-full flex flex-col md:flex-row items-center gap-3 backdrop-blur-xl"
          >
            <div className="flex-1 flex items-center gap-3 px-6 py-2.5 w-full border-b md:border-b-0 md:border-r border-gray-100 dark:border-gray-800">
              <MapPin className="w-5 h-5 text-indigo-500 flex-shrink-0" />
              <div className="text-left w-full">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Where to live?</label>
                <Input
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  placeholder="Enter city or area..."
                  className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0 text-sm font-semibold text-gray-900 dark:text-white w-full placeholder-gray-400"
                />
              </div>
            </div>

            <div className="flex-1 flex items-center gap-3 px-6 py-2.5 w-full">
              <Compass className="w-5 h-5 text-purple-500 flex-shrink-0" />
              <div className="text-left w-full">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Monthly Budget</label>
                <Input
                  value={searchBudget}
                  onChange={(e) => setSearchBudget(e.target.value)}
                  placeholder="Max ₹/month"
                  type="number"
                  className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0 text-sm font-semibold text-gray-900 dark:text-white w-full placeholder-gray-400"
                />
              </div>
            </div>

            <Link href={`/discover?city=${searchCity}&budget=${searchBudget}`} className="w-full md:w-auto">
              <Button
                className="w-full md:w-auto h-12 px-8 rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-extrabold text-sm gap-2 shadow-lg shadow-indigo-500/20"
                {...buttonPress}
              >
                <Search className="w-4 h-4" />
                Find Matches
              </Button>
            </Link>
          </motion.div>
        </section>

        {/* Recommended Roommates Showcase */}
        <section className="space-y-8">
          <div className="flex items-end justify-between">
            <div className="space-y-1">
              <Badge className="bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30 rounded-full font-bold text-xs uppercase px-3 py-1">
                ⚡ Recommended Roommates
              </Badge>
              <h3 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">People matching your vibe</h3>
            </div>
            <Link href="/discover" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              Browse all roommates <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_ROOMMATES.map((mate) => (
              <motion.div
                key={mate.id}
                whileHover={{ y: -5 }}
                className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 rounded-[24px] p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Top Block with Compatibility Ring */}
                  <div className="flex items-start justify-between">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${mate.gradient} flex items-center justify-center text-white text-xl font-bold`}>
                      {mate.initials}
                    </div>
                    {/* Ring score */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/30 rounded-xl font-black text-sm">
                      <Sparkles className="w-4 h-4" />
                      {mate.compatibility_score}%
                    </div>
                  </div>

                  {/* Profile info */}
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-xl text-gray-900 dark:text-white flex items-center gap-1.5">
                      {mate.name}
                      <ShieldCheck className="w-4 h-4 text-blue-500" />
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">{mate.occupation}</p>
                  </div>

                  {/* Badges details */}
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-gray-500">
                    <span className="px-2.5 py-1 bg-gray-50 dark:bg-gray-800/40 rounded-full border border-gray-100 dark:border-gray-800/60">₹{mate.budget}/mo</span>
                    <span className="px-2.5 py-1 bg-gray-50 dark:bg-gray-800/40 rounded-full border border-gray-100 dark:border-gray-800/60">{mate.sleep_schedule}</span>
                    <span className="px-2.5 py-1 bg-gray-50 dark:bg-gray-800/40 rounded-full border border-gray-100 dark:border-gray-800/60">{mate.cleanliness}</span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1">
                    {mate.tags.map((t, i) => (
                      <Badge key={i} variant="secondary" className="text-[10px] rounded-full px-2 py-0.5 border-0 font-medium">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active matches</span>
                  <Link href="/discover">
                    <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold px-4">
                      Connect
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </section>


        {/* Popular Areas Section */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h3 className="text-3xl font-black text-gray-900 dark:text-white">Explore popular areas</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto text-sm">
              Discover listings and roommates in the most sought-after neighborhoods.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {POPULAR_AREAS.map((area, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="cursor-pointer inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-md hover:shadow-lg transition-all"
              >
                <span className="text-lg">{area.emoji}</span>
                <div>
                  <div className="font-extrabold text-sm text-gray-900 dark:text-white leading-tight">{area.name}</div>
                  <div className="text-[10px] text-gray-400 font-semibold">{area.listings} listings</div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How It Works & Trust Features combined */}
        <section className="bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white rounded-[32px] p-8 md:p-16 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:20px_20px]"></div>
          <div className="grid lg:grid-cols-2 gap-12 relative z-10 items-center">
            <div className="space-y-6">
              <Badge className="bg-white/20 border-0 text-white text-xs font-bold uppercase rounded-full px-3.5 py-1">
                🔒 Safe & Transparent
              </Badge>
              <h3 className="text-4xl md:text-5xl font-black leading-tight">
                Designed for trust, built for comfort.
              </h3>
              <p className="text-gray-200 text-base leading-relaxed">
                Finding roommate matchings shouldn't feel risky. Roomly coordinates background-checked credentials with user preferences, ensuring you match with real, trustworthy people.
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4 text-xs font-bold text-gray-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>Government ID Checked</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>College/Company Verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>Zero-Spam Policy</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>100% Encrypted Chats</span>
                </div>
              </div>
            </div>

            {/* Steps stacks */}
            <div className="space-y-4">
              {[
                { step: '01', title: 'Fill Questionnaire', desc: 'Detail your lifestyle choices, budget, and work patterns.' },
                { step: '02', title: 'Inspect Roommate Matches', desc: 'Browse profiles overlayed with circular compatibility scores.' },
                { step: '03', title: 'Chat & Coordinate', desc: 'Connect instantly inside our secure, encrypted chat interface.' }
              ].map((s, i) => (
                <div key={i} className="flex gap-4 p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 items-start">
                  <span className="text-3xl font-black text-indigo-300">{s.step}</span>
                  <div>
                    <h5 className="font-extrabold text-base mb-1">{s.title}</h5>
                    <p className="text-xs text-gray-300 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-gray-900 bg-white dark:bg-gray-950 py-12 transition-all">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8 text-sm text-gray-600 dark:text-gray-400">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-gray-900 dark:text-white">
              <span className="text-2xl">🏠</span>
              <span className="font-bold text-lg">Roomly</span>
            </div>
            <p className="text-xs leading-relaxed text-gray-500">
              The premium roommate finder application. Designed to instantly communicate trust, safety, and community.
            </p>
          </div>
          <div>
            <h5 className="font-bold text-gray-900 dark:text-white mb-3">Product</h5>
            <div className="space-y-2 flex flex-col">
              <Link href="/discover" className="hover:underline">Discover Matches</Link>
              <Link href="/search" className="hover:underline">Find Rooms</Link>
              <Link href="/preferences" className="hover:underline">Onboarding questionnaire</Link>
            </div>
          </div>
          <div>
            <h5 className="font-bold text-gray-900 dark:text-white mb-3">Trust & Safety</h5>
            <div className="space-y-2 flex flex-col">
              <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
              <Link href="/terms" className="hover:underline">Terms of Service</Link>
              <Link href="#" className="hover:underline">Safety center</Link>
            </div>
          </div>
          <div>
            <h5 className="font-bold text-gray-900 dark:text-white mb-3">Support</h5>
            <div className="space-y-2 flex flex-col font-medium">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                <span>support@roomly.co</span>
              </div>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-gray-100 dark:border-gray-900 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Roomly Technologies Inc. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
