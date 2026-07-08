'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { api, authApi } from '@/lib/api'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  User, Mail, Phone, FileText, Camera, Save, ArrowLeft,
  CheckCircle, AlertCircle, ShieldCheck, Sparkles, Star
} from 'lucide-react'
import Link from 'next/link'

export default function ProfilePage() {
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [user, setUser] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    bio: '',
    profile_image_url: '',
    is_verified: false
  })

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    profile_image_url: ''
  })

  const [uploading, setUploading] = useState(false)

  const loadProfile = async () => {
    try {
      setInitialLoading(true)
      const data = await authApi.getCurrentUser()
      setUser({
        id: data.id || '',
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        bio: data.bio || '',
        profile_image_url: data.profile_image_url || '',
        is_verified: data.is_verified || false
      })
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        bio: data.bio || '',
        profile_image_url: data.profile_image_url || ''
      })
    } catch (error) {
      console.error('Failed to load profile:', error)
      showMessage('Failed to load profile', 'error')
    } finally {
      setInitialLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const showMessage = (msg: string, type: 'success' | 'error') => {
    setMessage(msg)
    setMessageType(type)
    setTimeout(() => setMessage(''), 5000)
  }

  const handleUpdate = async () => {
    if (!formData.name.trim()) {
      showMessage('Name is required', 'error')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      await api.put('/api/users/me', {
        name: formData.name,
        phone: formData.phone || null,
        bio: formData.bio || null,
        profile_image_url: formData.profile_image_url || null
      })
      showMessage('Profile updated successfully!', 'success')
      await loadProfile()
    } catch (error: any) {
      showMessage(error.response?.data?.detail || 'Failed to update profile', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showMessage('Please select an image file', 'error')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage('File too large. Maximum size is 5MB', 'error')
      return
    }

    setUploading(true)
    setMessage('')

    try {
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)

      const response = await api.post('/api/users/avatar', formDataUpload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setFormData(prev => ({
        ...prev,
        profile_image_url: response.data.profile_image_url
      }))
      showMessage('Avatar uploaded successfully!', 'success')
    } catch (error: any) {
      showMessage(error.response?.data?.detail || 'Failed to upload avatar', 'error')
    } finally {
      setUploading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <LoadingState message="Loading your profile..." />
      </div>
    )
  }

  // Calculate profile completeness and trust score
  let trustScore = 40 // base starting points for creating account
  if (user.is_verified) trustScore += 30
  if (user.phone) trustScore += 15
  if (formData.profile_image_url) trustScore += 15

  const initials = formData.name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8FAFC] via-white to-blue-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/10">
      <Navigation />

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-4xl space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 border border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-gray-900 dark:text-white">
              My <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 dark:from-blue-400 dark:via-purple-400 dark:to-cyan-400">Profile Settings</span>
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold">
              Manage roommate credentials, verify identity, and edit personal parameters
            </p>
          </div>
        </div>

        {/* Message Banner */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl border flex items-center gap-3 ${
              messageType === 'success'
                ? 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
                : 'bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'
            }`}
          >
            {messageType === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            {message}
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column: Avatar & Trust Verification Details */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Avatar & Cover Showcase */}
            <Card className="border border-gray-100 dark:border-gray-800 shadow-xl bg-white/95 dark:bg-gray-900/95 rounded-[24px] overflow-hidden">
              {/* Cover Gradient */}
              <div className="h-24 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 relative">
                <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:10px_10px]"></div>
              </div>
              <CardContent className="p-6 pt-0 relative flex flex-col items-center text-center">
                {/* Avatar overlap */}
                <div className="relative -mt-12 mb-4 group cursor-pointer">
                  <div className="w-24 h-24 rounded-full bg-white dark:bg-gray-950 p-1 shadow-xl">
                    <div className="w-full h-full rounded-full overflow-hidden bg-gray-50 dark:bg-gray-800 relative">
                      {formData.profile_image_url ? (
                        <img
                          src={formData.profile_image_url}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-indigo-50 text-indigo-700 font-extrabold text-2xl">
                          {initials}
                        </div>
                      )}
                      
                      {uploading && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full">
                          <motion.div
                            className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Camera overlay */}
                  <label className="absolute bottom-0 right-0 p-1.5 rounded-full bg-indigo-600 text-white shadow-lg border border-white dark:border-gray-950 cursor-pointer hover:bg-indigo-700 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                    <Camera className="w-3.5 h-3.5" />
                  </label>
                </div>

                <h4 className="font-extrabold text-xl text-gray-900 dark:text-white flex items-center gap-1">
                  {formData.name || 'Roommate'}
                  {user.is_verified && (
                    <ShieldCheck className="w-4.5 h-4.5 text-blue-500 fill-blue-500/10" />
                  )}
                </h4>
                <p className="text-xs text-gray-400 font-semibold mt-0.5">{user.email}</p>
              </CardContent>
            </Card>

            {/* Trust and Safety Index Score */}
            <Card className="border border-gray-100 dark:border-gray-800 shadow-xl bg-white/95 dark:bg-gray-900/95 rounded-[24px] overflow-hidden">
              <CardHeader className="p-6 pb-2">
                <CardTitle className="text-sm font-extrabold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Trust Indicator Index
                </CardTitle>
                <CardDescription className="text-xs">Your safety indicator visibility to other roommates.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-2 space-y-4">
                
                {/* Horizontal progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-gray-600 dark:text-gray-300">Trust Score</span>
                    <span className="text-indigo-600 dark:text-indigo-400">{trustScore}%</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${trustScore}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="bg-gradient-to-r from-emerald-500 to-indigo-600 h-full rounded-full"
                    />
                  </div>
                </div>

                {/* Score breakdown metrics */}
                <div className="space-y-2 text-xs font-semibold text-gray-500">
                  <div className="flex justify-between items-center">
                    <span>Email Registered</span>
                    <span className="text-emerald-500 font-bold">✓ +40%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Phone Added</span>
                    {user.phone ? (
                      <span className="text-emerald-500 font-bold">✓ +15%</span>
                    ) : (
                      <span className="text-gray-400">Pending (+15%)</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Photo Uploaded</span>
                    {formData.profile_image_url ? (
                      <span className="text-emerald-500 font-bold">✓ +15%</span>
                    ) : (
                      <span className="text-gray-400">Pending (+15%)</span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span>ID Verification Badge</span>
                    {user.is_verified ? (
                      <span className="text-emerald-500 font-bold">✓ +30%</span>
                    ) : (
                      <span className="text-gray-400">Pending (+30%)</span>
                    )}
                  </div>
                </div>

                {!user.is_verified && (
                  <Button
                    variant="outline"
                    className="w-full text-xs font-bold border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 dark:border-indigo-850 dark:hover:bg-indigo-950/20 dark:hover:text-indigo-400 rounded-xl"
                  >
                    Request ID Verification
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Profile editing forms */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border border-gray-100 dark:border-gray-800 shadow-xl bg-white/95 dark:bg-gray-900/95 rounded-[24px] overflow-hidden">
              <CardHeader className="p-6 pb-2 border-b border-gray-50 dark:border-gray-800/60">
                <CardTitle className="text-xl font-extrabold flex items-center gap-2.5 text-gray-900 dark:text-white">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <User className="w-5 h-5" />
                  </div>
                  Personal Details
                </CardTitle>
                <CardDescription className="text-xs">Your public profile configurations visible in discovery matches grids.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-5">
                {/* Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="E.g., Rohit More"
                    className="h-11 rounded-xl"
                  />
                </div>

                {/* Email read only */}
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Register Email Address</Label>
                  <Input
                    id="email"
                    value={user.email}
                    disabled
                    className="h-11 rounded-xl bg-gray-50 dark:bg-gray-800/40 text-gray-400 cursor-not-allowed border-dashed"
                  />
                  <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Authentication email cannot be altered</p>
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs font-bold text-gray-400 uppercase tracking-widest">Contact Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g., +91 98765 43210"
                    className="h-11 rounded-xl"
                  />
                </div>

                {/* Bio text */}
                <div className="space-y-1.5">
                  <Label htmlFor="bio" className="text-xs font-bold text-gray-400 uppercase tracking-widest">About Me (Bio)</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Briefly state your hobbies, lifestyle choices, cooking tastes, and typical schedule routines to help roommates connect."
                    maxLength={500}
                    rows={4}
                    className="resize-none rounded-xl"
                  />
                  <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                    <span>Avoid sharing bank numbers publicly</span>
                    <span>{formData.bio.length}/500</span>
                  </div>
                </div>

                {/* Buttons block */}
                <div className="pt-4 border-t border-gray-100 dark:border-gray-800/60 flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleUpdate}
                    disabled={loading}
                    className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-extrabold rounded-xl shadow-md shadow-blue-500/10 active:scale-[0.98]"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <motion.div
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        />
                        Saving Details...
                      </span>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Profile Settings
                      </>
                    )}
                  </Button>
                  
                  <Link href="/preferences" className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full h-12 rounded-xl text-xs font-bold border-gray-250">
                      Update Questionnaire Preferences
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}