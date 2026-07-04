'use client'

import { useState, useEffect } from 'react'

/**
 * Stunning Landing Page - High Conversion Design
 * Created to drive user engagement and desire
 */

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  fadeIn,
  slideUp,
  slideInLeft,
  slideInRight,
  scaleIn,
  staggerContainer,
  buttonPress,
  floating,
  pulse
} from '@/lib/animations'
import { useTheme } from '@/hooks/useTheme'
import {
  Moon, Sun, Home, Users, Shield, Sparkles, Heart, MapPin,
  Clock, Star, Check, ArrowRight, Play, ChevronRight,
  MessageCircle, ShieldCheck, Zap, TrendingUp
} from 'lucide-react'

const MotionButton = motion.create(Button)

export default function HomePage() {
  const { isDark, toggleTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          animate={floating}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
          animate={floating}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Header */}
      <motion.header
        className="border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl sticky top-0 z-50"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <motion.div
              className="text-3xl"
              whileHover={{ rotate: [0, -15, 15, -15, 0] }}
              transition={{ duration: 0.6 }}
            >
              🏠
            </motion.div>
            <h1 className="text-2xl font-bold">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">
                Roomly
              </span>
            </h1>
          </Link>

          <div className="flex items-center gap-4">
            <motion.button
              onClick={toggleTheme}
              className="p-3 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300"
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05, rotate: isDark ? 180 : 0 }}
            >
              {mounted ? (
                isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-blue-600" />
              ) : (
                <div className="w-5 h-5" />
              )}
            </motion.button>

            <Link href="/login">
              <Button variant="ghost" className="font-medium text-base h-11 px-6 hover:bg-gray-100 dark:hover:bg-gray-800">
                Login
              </Button>
            </Link>
            <Link href="/register">
              <MotionButton className="font-medium text-base h-11 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25" {...buttonPress}>
                Get Started
              </MotionButton>
            </Link>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <main>
        <section className="relative min-h-screen flex items-center">
          <div className="container mx-auto px-4 py-20">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left Content */}
              <motion.div
                className="space-y-8"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                {/* Badge */}
                <motion.div variants={slideInLeft} className="inline-flex">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 border border-blue-200 dark:border-blue-800">
                    <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      #1 Roommate Matching Platform
                    </span>
                  </div>
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                  variants={slideUp}
                  className="text-5xl md:text-7xl font-bold leading-tight"
                >
                  Find Your Perfect
                  <br />
                  <span className="relative inline-block">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">
                      Roommate
                    </span>
                    <motion.div
                      className="absolute -bottom-2 left-0 w-full h-3 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 opacity-30"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.8, delay: 0.5 }}
                    />
                  </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                  variants={fadeIn}
                  className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl"
                >
                  Stop searching, start matching. Our AI finds compatible roommates
                  based on lifestyle, habits, and preferences.
                  <span className="text-blue-600 dark:text-blue-400 font-semibold"> 98% satisfaction rate.</span>
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                  variants={slideUp}
                  className="flex flex-col sm:flex-row gap-4"
                >
                  <Link href="/register">
                    <MotionButton
                      size="lg"
                      className="text-lg px-8 h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-xl shadow-blue-500/25 relative overflow-hidden group"
                      {...buttonPress}
                    >
                      <span className="relative z-10">Start Matching Free</span>
                      <motion.span
                        className="inline-block ml-2 relative z-10"
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        →
                      </motion.span>
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </MotionButton>
                  </Link>
                  <Link href="/discover">
                    <MotionButton
                      size="lg"
                      variant="outline"
                      className="text-lg px-8 h-14 border-2 hover:bg-gray-50 dark:hover:bg-gray-900"
                      {...buttonPress}
                    >
                      <Play className="w-5 h-5 mr-2" />
                      Watch Demo
                    </MotionButton>
                  </Link>
                </motion.div>

                {/* Trust Badges */}
                <motion.div
                  variants={fadeIn}
                  className="flex items-center gap-8 pt-4"
                >
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium">50K+ Users</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm font-medium">4.9 Rating</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium">Verified Safe</span>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right - Hero Image/Card */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative"
              >
                <div className="relative">
                  {/* Main Card */}
                  <motion.div
                    className="relative bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 rounded-3xl p-8 shadow-2xl border border-gray-200 dark:border-gray-800"
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Profile Cards Stack */}
                    <div className="space-y-4">
                      {[1, 2, 3].map((i, index) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + (index * 0.1) }}
                          className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800"
                          style={{
                            transform: `rotate(${index * 2}deg) translateY(${index * -8}px)`,
                            zIndex: 10 - index
                          }}
                        >
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold">
                            {String.fromCharCode(64 + i)}
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900 dark:text-white">Match {i}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {i === 1 ? '95% Compatible' : i === 2 ? '92% Compatible' : '89% Compatible'}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                            <Check className="w-5 h-5 text-green-500" />
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Floating Stats */}
                    <motion.div
                      className="absolute -right-4 top-20 bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-xl border border-gray-100 dark:border-gray-800"
                      animate={floating}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                          <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <div className="font-bold text-lg">12,459</div>
                          <div className="text-xs text-gray-500">Matches Today</div>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <span className="text-xs text-gray-400 mb-2">Scroll to explore</span>
            <ChevronRight className="w-5 h-5 text-gray-400 rotate-90" />
          </motion.div>
        </section>

        {/* Social Proof Section */}
        <section className="py-20 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
          <div className="container mx-auto px-4">
            <motion.div
              className="text-center mb-16"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.h2 variants={slideUp} className="text-3xl md:text-4xl font-bold mb-4">
                Trusted by thousands worldwide
              </motion.h2>
              <motion.p
                variants={fadeIn}
                className="text-xl text-gray-600 dark:text-gray-400"
              >
                Join our community of happy roommates
              </motion.p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {[
                { number: '50K+', label: 'Active Users', icon: Users },
                { number: '100K+', label: 'Matches Made', icon: Heart },
                { number: '500+', label: 'Cities Covered', icon: MapPin },
                { number: '98%', label: 'Success Rate', icon: TrendingUp }
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  variants={scaleIn}
                  className="text-center p-6 rounded-2xl bg-white dark:bg-gray-900 shadow-lg border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-shadow"
                >
                  <stat.icon className="w-8 h-8 mx-auto mb-3 text-blue-600 dark:text-blue-400" />
                  <div className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400 font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5 dark:opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)',
              backgroundSize: '40px 40px'
            }} />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              className="text-center mb-16"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.div variants={slideInLeft} className="inline-block mb-4">
                <span className="px-4 py-2 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-medium text-sm">
                  ✨ Features
                </span>
              </motion.div>
              <motion.h2
                variants={slideUp}
                className="text-4xl md:text-5xl font-bold mb-6"
              >
                Everything you need to find
                <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                  the perfect match
                </span>
              </motion.h2>
            </motion.div>

            {/* Feature Cards */}
            <motion.div
              className="grid md:grid-cols-3 gap-8"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
            >
              {features.map((feature, i) => (
                <motion.div key={i} variants={slideUp}>
                  <motion.div
                    whileHover={{ y: -12 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="h-full border-0 shadow-xl hover:shadow-2xl transition-all bg-white dark:bg-gray-900">
                      <CardContent className="p-8">
                        <motion.div
                          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center mb-6 text-white shadow-lg"
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          transition={{ duration: 0.2 }}
                        >
                          {feature.icon}
                        </motion.div>
                        <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                          {feature.description}
                        </p>
                        <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                          <Link href="#" className="inline-flex items-center text-blue-600 dark:text-blue-400 font-medium hover:gap-2 transition-all">
                            Learn more <ArrowRight className="w-4 h-4 ml-1" />
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
          <div className="container mx-auto px-4">
            <motion.div
              className="text-center mb-20"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.h2
                variants={slideUp}
                className="text-4xl md:text-5xl font-bold mb-6"
              >
                How Roomly Works
              </motion.h2>
              <motion.p
                variants={fadeIn}
                className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto"
              >
                Find your perfect roommate in just 3 simple steps
              </motion.p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {steps.map((step, i) => (
                <motion.div
                  key={i}
                  variants={slideUp}
                  className="relative"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  <motion.div
                    className="text-8xl font-black text-gray-200 dark:text-gray-800 absolute -top-6 -left-2 -z-10"
                    whileHover={{ scale: 1.1 }}
                  >
                    0{i + 1}
                  </motion.div>
                  <Card className="h-full border-0 shadow-xl bg-white dark:bg-gray-900">
                    <CardContent className="p-8">
                      <motion.div
                        className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center mb-6 text-white shadow-lg"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                      >
                        {step.icon}
                      </motion.div>
                      <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                        {step.description}
                      </p>
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium">
                        <Clock className="w-4 h-4" />
                        <span>{step.time}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24">
          <div className="container mx-auto px-4">
            <motion.div
              className="text-center mb-16"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.h2
                variants={slideUp}
                className="text-4xl md:text-5xl font-bold mb-4"
              >
                Loved by users
              </motion.h2>
              <motion.div variants={fadeIn} className="flex items-center justify-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                ))}
              </motion.div>
              <motion.p variants={fadeIn} className="text-gray-600 dark:text-gray-400">
                Based on 2,847 reviews
              </motion.p>
            </motion.div>

            <motion.div
              className="grid md:grid-cols-3 gap-8"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {testimonials.map((testimonial, i) => (
                <motion.div key={i} variants={scaleIn}>
                  <Card className="h-full border-0 shadow-xl bg-white dark:bg-gray-900">
                    <CardContent className="p-8">
                      <div className="flex items-center gap-1 mb-4">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        ))}
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed italic">
                        "{testimonial.text}"
                      </p>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold">
                          {testimonial.name[0]}
                        </div>
                        <div>
                          <div className="font-semibold">{testimonial.name}</div>
                          <div className="text-sm text-gray-500">{testimonial.location}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 relative overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600" />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 opacity-90" />

          {/* Animated Shapes */}
          <motion.div
            className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full"
            animate={floating}
          />
          <motion.div
            className="absolute bottom-10 right-10 w-32 h-32 bg-white/10 rounded-full"
            animate={floating}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              className="text-center max-w-3xl mx-auto"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <motion.h2
                variants={slideUp}
                className="text-4xl md:text-6xl font-bold text-white mb-6"
              >
                Ready to find your perfect roommate?
              </motion.h2>
              <motion.p
                variants={fadeIn}
                className="text-xl text-white/90 mb-10"
              >
                Join thousands of people who found their ideal living situation through Roomly
              </motion.p>
              <motion.div variants={slideUp} className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register">
                  <MotionButton
                    size="lg"
                    className="text-lg px-10 h-14 bg-white text-blue-600 hover:bg-gray-100 shadow-2xl"
                    {...buttonPress}
                  >
                    Start Free Trial
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </MotionButton>
                </Link>
                <Link href="/discover">
                  <MotionButton
                    size="lg"
                    variant="outline"
                    className="text-lg px-10 h-14 border-2 border-white text-white hover:bg-white/10"
                    {...buttonPress}
                  >
                    Browse Matches
                  </MotionButton>
                </Link>
              </motion.div>
              <motion.p
                variants={fadeIn}
                className="mt-6 text-white/70 text-sm"
              >
                ✓ No credit card required &nbsp;&nbsp; ✓ Free forever &nbsp;&nbsp; ✓ Cancel anytime
              </motion.p>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  )
}

// Feature data
const features = [
  {
    icon: <Zap className="w-8 h-8" />,
    title: 'Smart AI Matching',
    description: 'Our advanced algorithm analyzes lifestyle habits, sleep schedules, cleanliness preferences, and budget to find your perfect match. 98% compatibility rate.'
  },
  {
    icon: <MessageCircle className="w-8 h-8" />,
    title: 'Real-time Chat',
    description: 'Connect instantly with potential roommates through our built-in messaging system. Know them before you move in together.'
  },
  {
    icon: <Shield className="w-8 h-8" />,
    title: 'Verified Profiles',
    description: 'All profiles are verified for safety. Report and block features keep you protected. Your safety is our priority.'
  }
]

// Step data
const steps = [
  {
    icon: <Users className="w-7 h-7" />,
    title: 'Create Your Profile',
    description: 'Tell us about your lifestyle, preferences, budget, and what you\'re looking for in a roommate. Takes just 2 minutes.',
    time: '2 minutes'
  },
  {
    icon: <Heart className="w-7 h-7" />,
    title: 'Get Matched',
    description: 'Our AI shows you compatible roommates in your area. Browse profiles, see compatibility scores, and connect.',
    time: 'Instant'
  },
  {
    icon: <MapPin className="w-7 h-7" />,
    title: 'Move In Together',
    description: 'Chat with your matches, verify compatibility, and find your perfect living situation. Many users find matches within 48 hours!',
    time: '48 hours avg'
  }
]

// Testimonial data
const testimonials = [
  {
    name: 'Sarah Chen',
    location: 'San Francisco, CA',
    text: 'Found my perfect roommate in just 3 days. We have similar schedules and both love cooking. Roomly made it so easy!'
  },
  {
    name: 'Marcus Johnson',
    location: 'Austin, TX',
    text: 'The compatibility score is spot on. My roommate and I have been living together for 6 months now and couldn\'t be happier.'
  },
  {
    name: 'Emily Rodriguez',
    location: 'Chicago, IL',
    text: 'I was skeptical at first, but Roomly\'s matching algorithm is incredible. Best roommate I\'ve ever had!'
  }
]
