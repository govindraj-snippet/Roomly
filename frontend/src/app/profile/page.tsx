'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { api, authApi } from '@/lib/api'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  User, Mail, Phone, FileText, Camera, Save, ArrowLeft,
  CheckCircle, AlertCircle
} from 'lucide-react'
import Link from 'next/link'

export default function ProfilePage() {
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [user, setUser] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    profile_image_url: ''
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
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        bio: data.bio || '',
        profile_image_url: data.profile_image_url || ''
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

    if (file.size > 5 * 1024 * 1024) {
      showMessage('File size must be less than 5MB', 'error')
      return
    }

    setUploading(true)
    setMessage('')

    const fileData = new FormData()
    fileData.append('file', file)

    try {
      const response = await api.post('/api/users/me/profile-image', fileData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setFormData(prev => ({ ...prev, profile_image_url: response.data.profile_image_url }))
      showMessage('Profile picture uploaded successfully!', 'success')
    } catch (error: any) {
      showMessage(error.response?.data?.detail || 'Failed to upload profile picture', 'error')
    } finally {
      setUploading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
        <Navigation />
        <LoadingState message="Loading your profile..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-4xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={slideUp} className="flex items-center gap-4 mb-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" className="rounded-full border border-neutral-200 dark:border-neutral-850 hover:bg-neutral-100 dark:hover:bg-neutral-900">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-black dark:text-white mb-1">
                Edit Profile
              </h1>
              <p className="text-xs text-neutral-550 dark:text-neutral-400">
                Update your personal information and photo
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold ${
              messageType === 'success'
                ? 'bg-neutral-150/50 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border-neutral-250 dark:border-neutral-800'
                : 'bg-red-50 dark:bg-red-955/20 text-red-650 dark:text-red-400 border-red-200 dark:border-red-800'
            }`}
          >
            {messageType === 'success' ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0 text-neutral-600 dark:text-neutral-400" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            {message}
          </motion.div>
        )}

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid gap-6"
        >
          {/* Profile Image Card */}
          <motion.div variants={scaleIn}>
            <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  {/* Avatar */}
                  <motion.div
                    className="relative shrink-0"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-32 h-32 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center overflow-hidden">
                      {formData.profile_image_url ? (
                        <img
                          src={formData.profile_image_url}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-12 h-12 text-neutral-450" />
                      )}
                    </div>
                    {uploading && (
                      <motion.div
                        className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <motion.div
                          className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        />
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Upload Section */}
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-lg font-bold text-black dark:text-white mb-2">Profile Photo</h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4 max-w-md">
                      Add a photo to help potential roommates recognize you. A good photo increases your match rate by 40%.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploading}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={uploading}
                          className="gap-2 h-9 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-xs font-semibold rounded-lg"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          {uploading ? 'Uploading...' : 'Upload Photo'}
                        </Button>
                      </label>
                      <p className="text-[10px] text-neutral-400">
                        JPG, PNG, GIF, WebP (max 5MB)
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Basic Information Card */}
          <motion.div variants={scaleIn}>
            <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-black dark:bg-white flex items-center justify-center text-white dark:text-black shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  Basic Information
                </CardTitle>
                <CardDescription className="text-xs text-neutral-500">Your name and contact details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your full name"
                      className="pl-10 h-11 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                {/* Email (Read-only) */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      id="email"
                      value={user.email}
                      disabled
                      className="pl-10 h-11 border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 text-neutral-500 cursor-not-allowed rounded-lg"
                    />
                  </div>
                  <p className="text-[10px] text-neutral-400">Email cannot be changed</p>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Phone Number
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="pl-10 h-11 border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    About Me
                  </Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3.5 w-4 h-4 text-neutral-400" />
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell potential roommates about yourself... Your hobbies, lifestyle, what makes you a great roommate!"
                      maxLength={500}
                      rows={4}
                      className="pl-10 resize-none border-neutral-300 dark:border-neutral-700 bg-transparent rounded-lg focus-visible:ring-1 focus-visible:ring-neutral-400 focus-visible:ring-offset-0"
                    />
                  </div>
                  <p className="text-[10px] text-neutral-400 text-right font-semibold">{formData.bio.length}/500 characters</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Action Buttons */}
          <motion.div variants={scaleIn} className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={handleUpdate}
              disabled={loading}
              className="flex-1 h-12 bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-bold rounded-lg shadow-sm transition-colors"
            >
              {loading ? (
                <span className="flex items-center gap-2 justify-center">
                  <motion.div
                    className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  Saving...
                </span>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
            <Link href="/preferences" className="flex-1">
              <Button
                variant="outline"
                className="w-full h-12 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-sm font-semibold rounded-lg"
              >
                Edit Preferences
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </main>
    </div>
  )
}
