'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { isAuthenticated, clearTokens } from '@/lib/auth'
import { useTheme } from '@/hooks/useTheme'
import {
  Home, Users, MessageCircle, Settings, User, LogOut,
  Menu, X, Sun, Moon, Search
} from 'lucide-react'
import { NotificationBell } from '@/components/NotificationBell'

export function Navigation() {
  const [isAuth, setIsAuth] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { isDark, toggleTheme } = useTheme()
  const router = useRouter()

  useEffect(() => {
    setIsAuth(isAuthenticated())
    setMounted(true)
  }, [])

  const handleLogout = () => {
    clearTokens()
    router.push('/')
  }

  const navItems = isAuth
    ? [
        { href: '/dashboard', label: 'Dashboard', icon: Home },
        { href: '/discover', label: 'Discover', icon: Search },
        { href: '/connections', label: 'Connections', icon: Users },
        { href: '/chats', label: 'Messages', icon: MessageCircle },
      ]
    : [
        { href: '/', label: 'Home', icon: Home },
        { href: '/discover', label: 'Discover', icon: Search },
      ]

  return (
    <motion.header
      className="sticky top-0 z-50 w-full border-b border-gray-200/50 dark:border-gray-800/50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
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

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className="gap-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <motion.button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300 hidden md:block"
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05, rotate: isDark ? 180 : 0 }}
            >
              {mounted ? (
                isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-blue-600" />
              ) : (
                <div className="w-5 h-5" />
              )}
            </motion.button>

            {/* Notification Bell (authenticated) */}
            {isAuth && (
              <div className="hidden md:block">
                <NotificationBell />
              </div>
            )}

            {/* Auth Buttons or User Menu */}
            <div className="hidden md:flex items-center gap-2">
              {isAuth ? (
                <>
                  <Link href="/profile">
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <User className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link href="/settings/blocks">
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <Settings className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    className="rounded-full"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" className="font-medium">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden rounded-full"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="container mx-auto px-4 py-4">
              <nav className="flex flex-col gap-2 mb-4">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3"
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </Button>
                  </Link>
                ))}
              </nav>

              <div className="flex items-center gap-2 mb-4">
                <motion.button
                  onClick={toggleTheme}
                  className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300"
                  whileTap={{ scale: 0.95 }}
                >
                  {mounted ? (
                    isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-blue-600" />
                  ) : (
                    <div className="w-5 h-5" />
                  )}
                </motion.button>
                <span className="text-sm text-gray-600 dark:text-gray-400">Toggle Theme</span>
              </div>

              {isAuth ? (
                <div className="flex flex-col gap-2">
                  <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start gap-3">
                      <User className="w-5 h-5" />
                      Profile
                    </Button>
                  </Link>
                  <Link href="/settings/blocks" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start gap-3">
                      <Settings className="w-5 h-5" />
                      Settings
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600">
                      Get Started
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
