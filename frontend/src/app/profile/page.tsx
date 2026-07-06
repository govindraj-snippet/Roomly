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

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950/20">
      <Navigation />

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.45, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </div>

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
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold">
                Edit <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">Profile</span>
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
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
            className={`mb-6 p-4 rounded-xl border flex items-center gap-3 ${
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

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid gap-6"
        >
          {/* Profile Image Card */}
          <motion.div variants={scaleIn}>
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  {/* Avatar */}
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 p-1">
                      <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                        {formData.profile_image_url ? (
                          <img
                            src={formData.profile_image_url}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User className="w-16 h-16 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>
                    {uploading && (
                      <motion.div
                        className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <motion.div
                          className="w-8 h-8 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        />
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Upload Section */}
                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-xl font-semibold mb-2">Profile Photo</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">
                      Add a photo to help potential roommates recognize you. A good photo increases your match rate by 40%!
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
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
                          className="gap-2"
                        >
                          <Camera className="w-4 h-4" />
                          {uploading ? 'Uploading...' : 'Upload Photo'}
                        </Button>
                      </label>
                      <p className="text-xs text-gray-500 flex items-center">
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
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white">
                    <User className="w-5 h-5" />
                  </div>
                  Basic Information
                </CardTitle>
                <CardDescription>Your name and contact details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your full name"
                      className="pl-10 h-11"
                    />
                  </div>
                </div>

                {/* Email (Read-only) */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="email"
                      value={user.email}
                      disabled
                      className="pl-10 h-11 bg-gray-100 dark:bg-gray-800 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-gray-500">Email cannot be changed</p>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-medium">
                    Phone Number
                  </Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="pl-10 h-11"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-sm font-medium">
                    About Me
                  </Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell potential roommates about yourself... Your hobbies, lifestyle, what makes you a great roommate!"
                      maxLength={500}
                      rows={4}
                      className="pl-10 resize-none"
                    />
                  </div>
                  <p className="text-xs text-gray-500 text-right">{formData.bio.length}/500 characters</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Action Buttons */}
          <motion.div variants={scaleIn} className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={handleUpdate}
              disabled={loading}
              className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <motion.div
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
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
            <Link href="/preferences" className="flex-1 sm:flex-none">
              <Button
                variant="outline"
                className="w-full sm:w-auto h-12"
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
