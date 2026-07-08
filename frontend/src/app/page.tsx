'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/hooks/useTheme'
import {
  Moon, Sun, House, Bolt, Play, UserPlus, Star, X, Check,
  MessageSquare, UserRoundCheck, Bookmark, ArrowRight,
  Settings, Info, Bell
} from 'lucide-react'
import {
  fadeIn,
  slideUp,
  staggerContainer,
  floating
} from '@/lib/animations'

export default function HomePage() {
  const { isDark, toggleTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="w-full bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 min-h-screen">
      {/* Header */}
      <header id="header" className="w-full border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950/90 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center">
              <House className="text-white dark:text-black w-4 h-4" />
            </div>
            <span className="text-xl font-bold tracking-tight text-black dark:text-white">Roomly</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-sm text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">How It Works</a>
            <a href="#features" className="text-sm text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">Features</a>
            <a href="#testimonials" className="text-sm text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">Stories</a>
          </nav>
          
          <div className="flex items-center gap-3">
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="w-9 h-9 rounded-md border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 animate-none"
              >
                {isDark ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4 text-neutral-600" />}
              </Button>
            )}
            <Link href="/login">
              <Button variant="outline" className="text-sm border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-900">Log In</Button>
            </Link>
            <Link href="/register">
              <Button className="text-sm text-white bg-black dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200">Sign Up Free</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="hero" className="w-full bg-white dark:bg-neutral-950 px-6 py-20 min-h-[640px] flex items-center">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            className="flex flex-col gap-6"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div 
              variants={fadeIn}
              className="inline-flex items-center gap-2 bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 text-xs px-3 py-1.5 rounded-full w-fit"
            >
              <Bolt className="text-neutral-500 w-3.5 h-3.5" />
              MVP Now Live — Find Your Match
            </motion.div>
            
            <motion.h1 
              variants={slideUp}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-black dark:text-white leading-tight"
            >
              Find Your Perfect Roommate Match
            </motion.h1>
            
            <motion.p 
              variants={fadeIn}
              className="text-lg text-neutral-500 dark:text-neutral-400 leading-relaxed"
            >
              Roomly matches you with compatible roommates based on your budget, location, lifestyle, and habits — not just a vacant room.
            </motion.p>
            
            <motion.div 
              variants={slideUp}
              className="flex items-center gap-4 mt-2"
            >
              <Link href="/register">
                <Button className="flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black text-sm px-6 py-6 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200">
                  <UserPlus className="w-4 h-4" />
                  Get Started Free
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700 px-6 py-6 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-900">
                  <Play className="text-neutral-400 w-4 h-4" />
                  See How It Works
                </Button>
              </a>
            </motion.div>
            
            <motion.div 
              variants={fadeIn}
              className="flex flex-col sm:flex-row sm:items-center gap-6 mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-900"
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=101" alt="Avatar" className="w-7 h-7 rounded-full border-2 border-white dark:border-neutral-950 bg-neutral-100 dark:bg-neutral-900"/>
                  <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=202" alt="Avatar" className="w-7 h-7 rounded-full border-2 border-white dark:border-neutral-950 bg-neutral-100 dark:bg-neutral-900"/>
                  <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=303" alt="Avatar" className="w-7 h-7 rounded-full border-2 border-white dark:border-neutral-950 bg-neutral-100 dark:bg-neutral-900"/>
                </div>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">12,000+ users matched</span>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="text-neutral-700 dark:text-neutral-300 w-3 h-3 fill-current" />
                ))}
                <span className="text-xs text-neutral-500 dark:text-neutral-400 ml-1">4.9/5 rating</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column - Hero Match Card */}
          <motion.div 
            className="relative flex justify-center"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <motion.div 
              className="w-80 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl dark:shadow-black/50 p-5 relative z-10"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-semibold">Match Found</span>
                <span className="text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 px-2.5 py-0.5 rounded-full font-medium">94% Compatible</span>
              </div>
              
              <div className="flex flex-col items-center gap-3 mb-4">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" alt="Alex Rivera" className="w-20 h-20 rounded-full bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700"/>
                <div className="text-center">
                  <p className="text-base font-bold text-black dark:text-white">Alex Rivera</p>
                  <p className="text-xs text-neutral-400 dark:text-neutral-500">Brooklyn, New York</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-neutral-50 dark:bg-neutral-950 rounded-lg p-2.5 text-center border border-neutral-100/50 dark:border-neutral-900">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5">Budget</p>
                  <p className="text-sm font-semibold text-black dark:text-white">$1,200/mo</p>
                </div>
                <div className="bg-neutral-50 dark:bg-neutral-950 rounded-lg p-2.5 text-center border border-neutral-100/50 dark:border-neutral-900">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5">Move-in</p>
                  <p className="text-sm font-semibold text-black dark:text-white">Feb 2026</p>
                </div>
                <div className="bg-neutral-50 dark:bg-neutral-950 rounded-lg p-2.5 text-center border border-neutral-100/50 dark:border-neutral-900">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5">Schedule</p>
                  <p className="text-sm font-semibold text-black dark:text-white">Night Owl</p>
                </div>
                <div className="bg-neutral-50 dark:bg-neutral-950 rounded-lg p-2.5 text-center border border-neutral-100/50 dark:border-neutral-900">
                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 mb-0.5">Pets</p>
                  <p className="text-sm font-semibold text-black dark:text-white">Pet Friendly</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 flex items-center justify-center gap-1.5 border border-neutral-300 dark:border-neutral-700 rounded-lg py-2 text-sm text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800">
                  <X className="w-4 h-4" /> Pass
                </Button>
                <Link href="/register" className="flex-1">
                  <Button className="w-full flex items-center justify-center gap-1.5 bg-black dark:bg-white text-white dark:text-black rounded-lg py-2 text-sm hover:bg-neutral-800 dark:hover:bg-neutral-200">
                    <UserRoundCheck className="w-4 h-4" /> Connect
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Floating badges */}
            <motion.div 
              className="absolute -top-4 -right-4 bg-black dark:bg-white text-white dark:text-black text-xs px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-1.5 font-medium z-20"
              animate={floating}
            >
              <Bolt className="w-3.5 h-3.5" /> Super Match
            </motion.div>
            <motion.div 
              className="absolute -bottom-4 -left-4 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs px-3.5 py-2 rounded-xl shadow-lg flex items-center gap-1.5 font-medium z-20"
              animate={floating}
              transition={{ delay: 1, duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <MessageSquare className="text-neutral-500 dark:text-neutral-400 w-3.5 h-3.5" />
              <span className="text-neutral-700 dark:text-neutral-300">Chat unlocked!</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="w-full bg-neutral-50 dark:bg-neutral-900/50 border-y border-neutral-100 dark:border-neutral-900 px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-semibold mb-2">The Process</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-black dark:text-white">How Roomly Works</h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-3 max-w-xl mx-auto text-sm">Four simple steps to find someone you\'ll actually want to live with.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: '1', title: 'Create Your Profile', desc: 'Sign up and tell us about yourself — your name, bio, and profile photo.', icon: UserPlus },
              { step: '2', title: 'Set Preferences', desc: 'Define your budget, city, lifestyle habits, schedule, and dealbreakers.', icon: Settings },
              { step: '3', title: 'Discover Matches', desc: 'Browse compatible profiles. Connect, shortlist, or pass on potential roommates.', icon: Star },
              { step: '4', title: 'Chat & Decide', desc: 'When both connect, chat unlocks. Real-time messaging with read receipts.', icon: MessageSquare }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                className="flex flex-col items-center text-center gap-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="w-14 h-14 bg-black dark:bg-white text-white dark:text-black rounded-2xl flex items-center justify-center">
                  <item.icon className="w-6 h-6" />
                </div>
                <div className="w-6 h-6 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-bold flex items-center justify-center">{item.step}</div>
                <h3 className="text-base font-bold text-black dark:text-white">{item.title}</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full bg-white dark:bg-neutral-950 px-6 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-semibold mb-2">Platform Features</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-black dark:text-white">Everything You Need to Find the Right Fit</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Compatibility Algorithm', desc: 'Our matching engine scores compatibility on budget overlap, location, lifestyle habits, sleep schedules, and cleanliness preferences.', icon: Settings },
              { title: 'Super Match', desc: 'Send a high-priority signal to standout profiles. Super matches get surfaced first and notify the recipient immediately.', icon: Bolt },
              { title: 'Shortlist & Revisit', desc: 'Save profiles to your private shortlist and revisit anytime. No notification is sent to the other person.', icon: Bookmark },
              { title: 'Real-Time Chat', desc: 'WebSocket-powered chat with typing indicators, read receipts, and unread counts — only available after mutual matching.', icon: MessageSquare },
              { title: 'Google OAuth', desc: 'Sign up or log in instantly with your Google account. No extra passwords needed.', icon: Star },
              { title: 'Advanced Discovery Filters', desc: 'Filter matches by city, budget range, move-in date, lifestyle tags, and more to zero in on the best fits.', icon: Info }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col gap-3 bg-white dark:bg-neutral-900/40 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center text-neutral-700 dark:text-neutral-300">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-black dark:text-white">{item.title}</h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Discovery Preview Section */}
      <section id="discovery-preview" className="w-full bg-neutral-50 dark:bg-neutral-900/50 px-6 py-20 border-y border-neutral-100 dark:border-neutral-900">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="flex flex-col gap-6">
            <p className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-semibold">Discovery</p>
            <h2 className="text-3xl font-bold text-black dark:text-white">Browse Profiles, Take Action</h2>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm leading-relaxed mb-4">Swipe through compatible profiles. Connect when you\'re interested, shortlist to revisit later, or pass to keep the feed fresh. Mutual connects unlock the chat.</p>
            
            <div className="flex flex-col gap-4">
              {[
                { title: 'Connect', desc: 'Signal interest. If they connect back, you\'re matched and chat opens.', icon: UserRoundCheck, bg: 'bg-black dark:bg-white text-white dark:text-black' },
                { title: 'Shortlist', desc: 'Save privately for later. Zero pressure, no notification sent.', icon: Bookmark, bg: 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300' },
                { title: 'Pass', desc: 'Not a fit? Pass and they won\'t show up in your feed again.', icon: X, bg: 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300' }
              ].map((act, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${act.bg}`}>
                    <act.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-black dark:text-white">{act.title}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{act.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-bold text-black dark:text-white">Discover Roommates</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-500 border border-neutral-200 dark:border-neutral-800 rounded-lg px-3 py-1.5 flex items-center gap-1 select-none">
                  <Settings className="w-3 h-3" /> Filters
                </span>
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              {[
                { name: 'Jordan Kim', score: '91%', loc: 'Austin, TX · $900–$1,100/mo', tags: ['Non-smoker', 'Pet Friendly', 'Remote Worker'], seed: '505' },
                { name: 'Priya Sharma', score: '88%', loc: 'Chicago, IL · $1,000–$1,300/mo', tags: ['Vegan', 'No Pets', 'Student'], seed: '606' },
                { name: 'Marcus Lee', score: '85%', loc: 'Seattle, WA · $1,100–$1,500/mo', tags: ['Social', 'Pet Friendly', 'Employed'], seed: '707' }
              ].map((prof, idx) => (
                <div key={idx} className="flex items-center gap-4 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-white dark:bg-neutral-900/50">
                  <img src={`https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=${prof.seed}`} alt="Profile" className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800"/>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-bold text-black dark:text-white">{prof.name}</p>
                      <span className="text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 px-2 py-0.5 rounded-full font-medium">{prof.score} Match</span>
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2">{prof.loc}</p>
                    <div className="flex gap-1 flex-wrap">
                      {prof.tags.map((t, i) => (
                        <span key={i} className="text-[10px] bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2 py-0.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center hover:bg-neutral-800 dark:hover:bg-neutral-200">
                      <UserRoundCheck className="text-white dark:text-black w-3.5 h-3.5" />
                    </button>
                    <button className="w-8 h-8 bg-neutral-100 dark:bg-neutral-850 rounded-lg flex items-center justify-center hover:bg-neutral-200 dark:hover:bg-neutral-800">
                      <Bookmark className="text-neutral-600 dark:text-neutral-400 w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Chat Preview Section */}
      <section id="chat-preview" className="w-full bg-white dark:bg-neutral-950 px-6 py-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="flex border-b border-neutral-200 dark:border-neutral-800" style={{ height: '400px' }}>
              {/* Sidebar */}
              <div className="w-48 sm:w-56 border-r border-neutral-200 dark:border-neutral-800 flex flex-col shrink-0 bg-neutral-50/50 dark:bg-neutral-900/50">
                <div className="px-4 py-3 border-b border-neutral-100 dark:border-neutral-800">
                  <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Messages</p>
                </div>
                <div className="flex flex-col overflow-y-auto">
                  <div className="flex items-center gap-3 px-4 py-3 bg-neutral-50 dark:bg-neutral-850 border-b border-neutral-100 dark:border-neutral-800">
                    <div className="relative shrink-0">
                      <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" alt="Alex" className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800"/>
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-black dark:bg-white rounded-full border-2 border-white dark:border-neutral-800"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-black dark:text-white">Alex Rivera</p>
                      <p className="text-[10px] text-neutral-400 dark:text-neutral-500 truncate">Sounds great! When...</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[9px] text-neutral-400">2m</span>
                      <span className="w-3.5 h-3.5 bg-black dark:bg-white text-white dark:text-black text-[9px] font-bold rounded-full flex items-center justify-center">2</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-100 dark:border-neutral-800">
                    <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=505" alt="Jordan" className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 shrink-0"/>
                    <div className="flex-1 min-w-0 font-medium">
                      <p className="text-xs text-black dark:text-white">Jordan Kim</p>
                      <p className="text-[10px] text-neutral-400 dark:text-neutral-500 truncate">Hey! I saw your profile...</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Chat Window */}
              <div className="flex-1 flex flex-col min-w-0">
                <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
                  <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" alt="Alex" className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800"/>
                  <div>
                    <p className="text-xs font-bold text-black dark:text-white">Alex Rivera</p>
                    <p className="text-[10px] text-neutral-400 dark:text-neutral-500">Online now</p>
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col gap-3 px-4 py-4 overflow-y-auto bg-white dark:bg-neutral-950">
                  <div className="flex gap-2">
                    <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" alt="Alex" className="w-6 h-6 rounded-full bg-neutral-100 dark:bg-neutral-800 shrink-0 mt-1"/>
                    <div className="bg-neutral-100 dark:bg-neutral-900 rounded-2xl rounded-tl-none px-3 py-2 max-w-[200px]">
                      <p className="text-[11px] text-neutral-700 dark:text-neutral-300">Hey! Loved your profile. Are you still looking for a place in Brooklyn?</p>
                      <p className="text-[9px] text-neutral-400 dark:text-neutral-500 mt-1">10:14 AM</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 justify-end">
                    <div className="bg-black dark:bg-white text-white dark:text-black rounded-2xl rounded-tr-none px-3 py-2 max-w-[200px]">
                      <p className="text-[11px]">Yes! I\'m targeting March 2026. My budget is around $1,200. What about you?</p>
                      <div className="flex items-center justify-end gap-1 mt-1">
                        <p className="text-[9px] opacity-70">10:16 AM</p>
                        <Check className="w-3 h-3 opacity-70" />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="px-4 py-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-2 bg-white dark:bg-neutral-900">
                  <input type="text" placeholder="Type a message..." className="flex-1 text-xs border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-lg px-3 py-2 outline-none" readOnly/>
                  <button className="w-8 h-8 bg-black dark:bg-white text-white dark:text-black rounded-lg flex items-center justify-center">
                    <ArrowRight className="w-4 h-4 rotate-[-45deg]" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 flex flex-col gap-6">
            <p className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-semibold">Real-Time Chat</p>
            <h2 className="text-3xl font-bold text-black dark:text-white">Chat Opens When You Both Connect</h2>
            <p className="text-neutral-500 dark:text-neutral-400 text-sm leading-relaxed">No awkward cold messages — chat is unlocked only after mutual interest. Powered by WebSockets for instant delivery.</p>
            
            <div className="flex flex-col gap-4 mt-2">
              {[
                { title: 'WebSocket Powered', desc: 'Instant delivery with live typing indicators and presence status.', icon: Bolt },
                { title: 'Read Receipts', desc: 'Know when your message has been seen. Auto-marked on message load.', icon: Check },
                { title: 'Unread Counts', desc: 'Badge indicators keep you updated across all your active conversations.', icon: Bell }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-neutral-50 dark:bg-neutral-900/40 rounded-xl p-4 border border-neutral-100 dark:border-neutral-900">
                  <div className="w-8 h-8 bg-black dark:bg-white text-white dark:text-black rounded-lg flex items-center justify-center shrink-0">
                    <item.icon className="w-4 h-4 text-black dark:text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-black dark:text-white">{item.title}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="w-full bg-neutral-50 dark:bg-neutral-900/50 px-6 py-20 border-y border-neutral-100 dark:border-neutral-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest font-semibold mb-2">Stories</p>
            <h2 className="text-3xl font-bold text-black dark:text-white">Roommates Found Through Roomly</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { text: '"Found my roommate in less than a week. The compatibility score was spot on — we have the same sleep schedule and budget. Couldn\'t be happier."', name: 'Sarah Chen', loc: 'San Francisco, CA', seed: '808' },
              { text: '"The chat feature made it so easy to get to know my potential roommate before committing. The mutual connect requirement felt really respectful."', name: 'David Park', loc: 'New York, NY', seed: '909' },
              { text: '"Super Match helped me get noticed by my top pick. We matched within hours. Moving in together next month. Roomly actually works."', name: 'Lena Torres', loc: 'Austin, TX', seed: '1010' }
            ].map((t, idx) => (
              <motion.div 
                key={idx}
                className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col gap-4 shadow-sm"
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="text-neutral-700 dark:text-neutral-300 w-3 h-3 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed italic">{t.text}</p>
                <div className="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <img src={`https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=${t.seed}`} alt="Avatar" className="w-9 h-9 rounded-full bg-neutral-100 dark:bg-neutral-800"/>
                  <div>
                    <p className="text-xs font-bold text-black dark:text-white">{t.name}</p>
                    <p className="text-[10px] text-neutral-400 dark:text-neutral-500">{t.loc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="w-full bg-black dark:bg-white text-white dark:text-black px-6 py-20">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
          <div className="w-14 h-14 bg-white dark:bg-black rounded-2xl flex items-center justify-center">
            <House className="text-black dark:text-white w-6 h-6" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Ready to Find Your Roommate?</h2>
          <p className="text-neutral-400 dark:text-neutral-500 text-sm leading-relaxed max-w-lg">Join thousands of people already using Roomly to find compatible, trustworthy roommates. Create your profile today — it\'s free.</p>
          <div className="flex items-center gap-4 mt-2">
            <Link href="/register">
              <Button className="flex items-center gap-2 bg-white dark:bg-black text-black dark:text-white text-sm px-6 py-6 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-900 font-bold">
                <UserPlus className="w-4 h-4" />
                Create Free Account
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" className="flex items-center gap-2 text-sm text-neutral-350 dark:text-neutral-650 border-neutral-700 dark:border-neutral-300 px-6 py-6 rounded-lg hover:bg-neutral-900 dark:hover:bg-neutral-100 bg-transparent">
                Continue with Google
              </Button>
            </Link>
          </div>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-2 font-medium">No credit card required · Takes 2 minutes to set up</p>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="w-full bg-white dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 px-6 py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-black dark:bg-white rounded-lg flex items-center justify-center">
                <House className="text-white dark:text-black w-3.5 h-3.5" />
              </div>
              <span className="text-base font-bold text-black dark:text-white">Roomly</span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-xs">The roommate matching platform built around compatibility, not just vacancy.</p>
          </div>
          
          <div className="flex flex-col gap-3">
            <p className="text-xs font-bold text-black dark:text-white uppercase tracking-wider">Product</p>
            <a href="#how-it-works" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white">How It Works</a>
            <a href="#features" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white">Features</a>
            <Link href="/discover" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white">Discovery</Link>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-xs font-bold text-black dark:text-white uppercase tracking-wider">Company</p>
            <a href="#" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white">About</a>
            <a href="#" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white">Contact</a>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-xs font-bold text-black dark:text-white uppercase tracking-wider">Legal</p>
            <Link href="/privacy" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white">Terms of Service</Link>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-neutral-100 dark:border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-neutral-400 dark:text-neutral-500">© 2026 Roomly. All rights reserved.</p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500">Built for the roommate matching generation.</p>
        </div>
      </footer>
    </div>
  )
}
