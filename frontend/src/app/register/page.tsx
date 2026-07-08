'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authApi } from '@/lib/api'
import { setTokens } from '@/lib/auth'
import { Mail, Lock, User, AlertCircle, Eye, EyeOff, CheckCircle, Circle, House } from 'lucide-react'
import { fadeIn, slideUp, staggerContainer } from '@/lib/animations'

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const passwordRequirements = [
    { label: 'At least 8 characters', check: formData.password.length >= 8 },
    { label: 'Contains uppercase letter', check: /[A-Z]/.test(formData.password) },
    { label: 'Contains lowercase letter', check: /[a-z]/.test(formData.password) },
    { label: 'Contains number', check: /\d/.test(formData.password) },
  ]

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validation
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      // Step 1: Register
      await authApi.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })

      // Step 2: Auto-login after registration
      try {
        const response = await authApi.login(formData.email, formData.password)
        setTokens(response)
        router.push('/dashboard')
      } catch (loginErr: any) {
        setError(loginErr.response?.data?.detail || 'Login failed after registration. Please try logging in manually.')
      }
    } catch (err: any) {
      let errorMessage = 'Registration failed. Please try again.'

      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data
        } else if (err.response.data.detail) {
          errorMessage = err.response.data.detail
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message
        }
      } else if (err.message) {
        errorMessage = err.message
      }

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-4 relative overflow-hidden text-neutral-900 dark:text-neutral-50">
      <motion.div
        className="w-full max-w-md"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {/* Logo */}
        <motion.div variants={slideUp} className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 bg-black dark:bg-white rounded-lg flex items-center justify-center">
              <House className="text-white dark:text-black w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-black dark:text-white">
              Roomly
            </h1>
          </Link>
        </motion.div>

        {/* Register Card */}
        <motion.div variants={fadeIn}>
          <Card className="border border-neutral-250 dark:border-neutral-800 shadow-2xl dark:shadow-black/50 bg-white dark:bg-neutral-900 rounded-2xl">
            <CardHeader className="text-center space-y-2 pb-6">
              <CardTitle className="text-2xl font-bold text-black dark:text-white">Create Your Account</CardTitle>
              <CardDescription className="text-sm text-neutral-500">
                Join Roomly to find your perfect roommate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3 p-3 bg-neutral-100 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-lg"
                  >
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                  </motion.div>
                )}

                {/* Name Field */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Full Name
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="pl-10 h-11 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="pl-10 h-11 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      minLength={8}
                      className="pl-10 pr-10 h-11 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-650 dark:hover:text-neutral-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Requirements */}
                  {formData.password && (
                    <div className="space-y-1 mt-2">
                      {passwordRequirements.map((req, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs">
                          {req.check ? (
                            <CheckCircle className="w-3.5 h-3.5 text-neutral-700 dark:text-neutral-300" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-neutral-300 dark:text-neutral-700" />
                          )}
                          <span className={req.check ? 'text-neutral-700 dark:text-neutral-300 font-medium' : 'text-neutral-400'}>
                            {req.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirm Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Confirm Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="pl-10 pr-10 h-11 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-650 dark:hover:text-neutral-200"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Match Indicator */}
                  {formData.confirmPassword && (
                    <div className="flex items-center gap-2 text-xs mt-1">
                      {formData.password === formData.confirmPassword ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5 text-neutral-700 dark:text-neutral-300" />
                          <span className="text-neutral-700 dark:text-neutral-300 font-medium">Passwords match</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5 text-neutral-300 dark:text-neutral-700" />
                          <span className="text-neutral-400">Passwords don't match</span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Terms */}
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="terms"
                    required
                    className="mt-1 border-neutral-300 rounded dark:border-neutral-700 bg-transparent"
                  />
                  <label htmlFor="terms" className="text-xs text-neutral-500">
                    I agree to the{' '}
                    <Link href="/terms" className="text-black dark:text-white font-bold hover:underline">
                      Terms of Service
                    </Link>
                    {' '}and{' '}
                    <Link href="/privacy" className="text-black dark:text-white font-bold hover:underline">
                      Privacy Policy
                    </Link>
                  </label>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-11 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold rounded-lg transition-colors shadow-md"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2 justify-center">
                      <motion.div
                        className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Creating account...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </Button>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-neutral-200 dark:border-neutral-850" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white dark:bg-neutral-900 px-2 text-neutral-400">
                      Already have an account?
                    </span>
                  </div>
                </div>

                {/* Login Link */}
                <div className="text-center">
                  <p className="text-sm text-neutral-500">
                    Sign in to{' '}
                    <Link
                      href="/login"
                      className="font-bold text-black dark:text-white hover:underline"
                    >
                      access your account
                    </Link>
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer Links */}
        <motion.div
          variants={fadeIn}
          className="mt-8 text-center text-xs text-neutral-400"
        >
          <Link href="/privacy" className="hover:text-black dark:hover:text-white transition-colors mx-2">
            Privacy
          </Link>
          <span>•</span>
          <Link href="/terms" className="hover:text-black dark:hover:text-white transition-colors mx-2">
            Terms
          </Link>
          <span>•</span>
          <Link href="/faq" className="hover:text-black dark:hover:text-white transition-colors mx-2">
            Help
          </Link>
        </motion.div>
      </motion.div>
    </div>
  )
}
