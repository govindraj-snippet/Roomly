'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { api, authApi, usersApi, discoveryApi } from '@/lib/api'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  User, Mail, Phone, FileText, Camera, Save, ArrowLeft,
  CheckCircle, AlertCircle, Briefcase, MapPin, Shield,
  Moon, Sprout, Ban, Star, Eye, ChevronRight, Pen,
  SlidersHorizontal, Sparkles, Building, Bookmark, List,
  Calendar, Laptop, Trash2, Pause, Check, Home, Coffee
} from 'lucide-react'
import Link from 'next/link'

interface PreferenceState {
  preferred_state: string
  preferred_city: string
  preferred_areas: string[]
  min_rent_budget: number
  max_rent_budget: number
  room_type: string
  smoking_preference: string
  drinking_preference: string
  dietary_preference: string
  sleep_schedule: string
  cleanliness_level: number
  guest_policy: string
  work_pattern: string
  pet_friendly: boolean
  language_preference: string
  gender_preference: string
  religion_preference: string
  user_type?: string
  additional_notes?: string
}

const USER_TYPE_MAPPING: Record<string, string> = {
  have_room: 'I have a room, need a roommate',
  need_room: 'I need a roommate & room'
}

const SMOKING_MAPPING: Record<string, string> = {
  non_smoker: 'Non-smoker',
  smoker: 'Smoker',
  occasional: 'Occasional',
  no_preference: 'No preference'
}

const DRINKING_MAPPING: Record<string, string> = {
  non_drinker: 'Non-drinker',
  social_drinker: 'Social drinker',
  regular_drinker: 'Regular drinker',
  no_preference: 'No preference'
}

const DIETARY_MAPPING: Record<string, string> = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  non_vegetarian: 'Non-vegetarian',
  eggetarian: 'Eggetarian',
  any: 'Any'
}

const SLEEP_MAPPING: Record<string, string> = {
  early_bird: 'Early riser',
  night_owl: 'Night owl',
  flexible: 'Flexible'
}

const WORK_MAPPING: Record<string, string> = {
  wfh: 'Work From Home',
  office: 'Office',
  student: 'Student',
  freelance: 'Freelance',
  other: 'Other'
}

const GUEST_MAPPING: Record<string, string> = {
  never: 'Never',
  rarely: 'Rarely',
  occasionally: 'Occasionally',
  frequently: 'Frequently',
  no_preference: 'No preference'
}

const GENDER_MAPPING: Record<string, string> = {
  male: 'Male Only',
  female: 'Female Only',
  non_binary: 'Non-binary',
  no_preference: 'Any Gender'
}

const RELIGION_MAPPING: Record<string, string> = {
  hindu: 'Hindu',
  muslim: 'Muslim',
  christian: 'Christian',
  sikh: 'Sikh',
  no_preference: 'Any Religion'
}

const USER_TYPES = [
  { value: 'have_room', label: 'I have a room, need roommate', emoji: '🏠' },
  { value: 'need_room', label: 'Need a roommate & room', emoji: '🔍' }
]

const ROOM_TYPES = [
  { value: 'private', label: 'Private Room', emoji: '🚪' },
  { value: 'shared', label: 'Shared Room', emoji: '👥' },
  { value: 'any', label: 'Any', emoji: '🏠' }
]

const WORK_OPTIONS = [
  { value: 'wfh', label: 'Work from home', emoji: '💻' },
  { value: 'office', label: 'Office (9-6)', emoji: '🏢' },
  { value: 'student', label: 'Student', emoji: '📚' },
  { value: 'freelance', label: 'Freelance', emoji: '✍️' },
  { value: 'other', label: 'Other', emoji: '🔧' }
]

const SLEEP_OPTIONS = [
  { value: 'early_bird', label: 'Early bird (bed by 10 PM)', emoji: '🌅' },
  { value: 'night_owl', label: 'Night owl (sleep after 12 AM)', emoji: '🦉' },
  { value: 'flexible', label: 'Flexible', emoji: '🔄' }
]

const DIET_OPTIONS = [
  { value: 'any', label: 'Any', emoji: '🍽️' },
  { value: 'vegetarian', label: 'Vegetarian', emoji: '🥗' },
  { value: 'vegan', label: 'Vegan', emoji: '🌱' },
  { value: 'non_vegetarian', label: 'Non-vegetarian', emoji: '🍗' },
  { value: 'eggetarian', label: 'Eggetarian', emoji: '🥚' }
]

const SMOKING_OPTIONS = [
  { value: 'non_smoker', label: 'Non-smoker', emoji: '🚭' },
  { value: 'smoker', label: 'Smoker', emoji: '🚬' },
  { value: 'occasional', label: 'Occasional', emoji: '🌬️' },
  { value: 'no_preference', label: 'No preference', emoji: '🤷' }
]

const DRINKING_OPTIONS = [
  { value: 'non_drinker', label: 'Non-drinker', emoji: '🚫🍺' },
  { value: 'social_drinker', label: 'Social drinker', emoji: '🍻' },
  { value: 'regular_drinker', label: 'Regular drinker', emoji: '🥂' },
  { value: 'no_preference', label: 'No preference', emoji: '🤷' }
]

const GUEST_OPTIONS = [
  { value: 'never', label: 'Never', emoji: '🚫' },
  { value: 'rarely', label: 'Rarely', emoji: '🔕' },
  { value: 'occasionally', label: 'Occasionally', emoji: '👥' },
  { value: 'frequently', label: 'Frequently', emoji: '🎉' },
  { value: 'no_preference', label: 'No preference', emoji: '🤷' }
]

const LANGUAGE_OPTIONS = [
  { value: 'English', label: 'English', emoji: '🗣️' },
  { value: 'Hindi', label: 'Hindi', emoji: '🗣️' },
  { value: 'Kannada', label: 'Kannada', emoji: '🗣️' },
  { value: 'Telugu', label: 'Telugu', emoji: '🗣️' },
  { value: 'Tamil', label: 'Tamil', emoji: '🗣️' }
]

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male Only', emoji: '👨' },
  { value: 'female', label: 'Female Only', emoji: '👩' },
  { value: 'non_binary', label: 'Non-binary', emoji: '🧑' },
  { value: 'no_preference', label: 'Any', emoji: '🤷' }
]

const RELIGION_OPTIONS = [
  { value: 'hindu', label: 'Hindu', emoji: '🕉️' },
  { value: 'muslim', label: 'Muslim', emoji: '☪️' },
  { value: 'christian', label: 'Christian', emoji: '✝️' },
  { value: 'sikh', label: 'Sikh', emoji: '☬' },
  { value: 'no_preference', label: 'Any', emoji: '🤷' }
]

export default function ProfilePage() {
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [uploading, setUploading] = useState(false)
  
  // Track which category card is being edited
  const [editingCategory, setEditingCategory] = useState<'basic' | 'location' | 'room' | 'habits' | 'social' | 'cleanliness' | null>(null)

  // User State
  const [user, setUser] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    bio: '',
    profile_image_url: '',
    created_at: ''
  })

  // Basic Info Edit State
  const [basicEditForm, setBasicEditForm] = useState({
    name: '',
    phone: '',
    bio: '',
    age: 27,
    jobTitle: 'UX Designer'
  })

  // Preferred Areas inputs (enforce 4)
  const [area1, setArea1] = useState('Koramangala')
  const [area2, setArea2] = useState('HSR Layout')
  const [area3, setArea3] = useState('Indiranagar')
  const [area4, setArea4] = useState('Whitefield')

  // Preferences State
  const [preferences, setPreferences] = useState<PreferenceState>({
    preferred_state: 'Karnataka',
    preferred_city: 'Bangalore',
    preferred_areas: ['Koramangala', 'HSR Layout', 'Indiranagar', 'Whitefield'],
    min_rent_budget: 15000,
    max_rent_budget: 25000,
    room_type: 'Flat',
    smoking_preference: 'non_smoker',
    drinking_preference: 'social_drinker',
    dietary_preference: 'vegetarian',
    sleep_schedule: 'night_owl',
    cleanliness_level: 4,
    guest_policy: 'occasionally',
    work_pattern: 'wfh',
    pet_friendly: true,
    language_preference: 'English',
    gender_preference: 'no_preference',
    religion_preference: 'no_preference',
    user_type: 'need_room',
    additional_notes: ''
  })

  // Edit Preferences State
  const [preferencesEditForm, setPreferencesEditForm] = useState<PreferenceState>({
    preferred_state: 'Karnataka',
    preferred_city: 'Bangalore',
    preferred_areas: ['Koramangala', 'HSR Layout', 'Indiranagar', 'Whitefield'],
    min_rent_budget: 15000,
    max_rent_budget: 25000,
    room_type: 'Flat',
    smoking_preference: 'non_smoker',
    drinking_preference: 'social_drinker',
    dietary_preference: 'vegetarian',
    sleep_schedule: 'night_owl',
    cleanliness_level: 4,
    guest_policy: 'occasionally',
    work_pattern: 'wfh',
    pet_friendly: true,
    language_preference: 'English',
    gender_preference: 'no_preference',
    religion_preference: 'no_preference',
    user_type: 'need_room',
    additional_notes: ''
  })


  const loadProfileAndPrefs = async () => {
    try {
      setInitialLoading(true)
      const userData = await authApi.getCurrentUser()
      setUser({
        id: userData.id || '',
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        bio: userData.bio || '',
        profile_image_url: userData.profile_image_url || '',
        created_at: userData.created_at || new Date().toISOString()
      })

      setBasicEditForm({
        name: userData.name || '',
        phone: userData.phone || '',
        bio: userData.bio || '',
        age: 27,
        jobTitle: 'UX Designer'
      })

      // Fetch preferences
      try {
        const response = await api.get('/api/preferences')
        if (response.data) {
          const prefData: PreferenceState = {
            preferred_state: response.data.preferred_state || 'Karnataka',
            preferred_city: response.data.preferred_city || 'Bangalore',
            preferred_areas: response.data.preferred_areas || [],
            min_rent_budget: response.data.min_rent_budget || 15000,
            max_rent_budget: response.data.max_rent_budget || 25000,
            room_type: response.data.room_type || 'Flat',
            smoking_preference: response.data.smoking_preference || 'non_smoker',
            drinking_preference: response.data.drinking_preference || 'social_drinker',
            dietary_preference: response.data.dietary_preference || 'vegetarian',
            sleep_schedule: response.data.sleep_schedule || 'night_owl',
            cleanliness_level: response.data.cleanliness_level || 4,
            guest_policy: response.data.guest_policy || 'occasionally',
            work_pattern: response.data.work_pattern || 'wfh',
            pet_friendly: response.data.pet_friendly ?? true,
            language_preference: response.data.language_preference || 'English',
            gender_preference: response.data.gender_preference || 'no_preference',
            religion_preference: response.data.religion_preference || 'no_preference',
            user_type: response.data.user_type || 'need_room',
            additional_notes: response.data.additional_notes || ''
          }
          setPreferences(prefData)
          setPreferencesEditForm(prefData)

          setArea1(prefData.preferred_areas[0] || '')
          setArea2(prefData.preferred_areas[1] || '')
          setArea3(prefData.preferred_areas[2] || '')
          setArea4(prefData.preferred_areas[3] || '')
        }
      } catch (prefErr) {
        console.warn('Preferences not found. Initializing defaults.', prefErr)
      }


    } catch (error) {
      console.error('Failed to load profile details:', error)
      showMessage('Failed to load profile details', 'error')
    } finally {
      setInitialLoading(false)
    }
  }

  useEffect(() => {
    loadProfileAndPrefs()
  }, [])

  const showMessage = (msg: string, type: 'success' | 'error') => {
    setMessage(msg)
    setMessageType(type)
    setTimeout(() => setMessage(''), 5000)
  }

  const handleUpdateBasic = async () => {
    if (!basicEditForm.name.trim()) {
      showMessage('Name is required', 'error')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      await api.put('/api/users/me', {
        name: basicEditForm.name,
        phone: basicEditForm.phone || null,
        bio: basicEditForm.bio || null,
        profile_image_url: user.profile_image_url || null
      })
      showMessage('Profile updated successfully!', 'success')
      setEditingCategory(null)
      loadProfileAndPrefs()
    } catch (error: any) {
      showMessage(error.response?.data?.detail || 'Failed to update profile', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePreferences = async () => {
    // Collect areas and validate minimum 4
    const areas = [area1, area2, area3, area4].map(a => a.trim()).filter(Boolean)
    if (areas.length < 4) {
      showMessage('Please provide at least 4 preferred areas', 'error')
      return
    }

    setLoading(true)
    setMessage('')

    const updatedPayload = {
      ...preferencesEditForm,
      preferred_areas: areas
    }

    try {
      const response = await api.put('/api/preferences', updatedPayload)
      if (response.data) {
        const prefData: PreferenceState = {
          preferred_state: response.data.preferred_state || 'Karnataka',
          preferred_city: response.data.preferred_city || 'Bangalore',
          preferred_areas: response.data.preferred_areas || [],
          min_rent_budget: response.data.min_rent_budget || 15000,
          max_rent_budget: response.data.max_rent_budget || 25000,
          room_type: response.data.room_type || 'Flat',
          smoking_preference: response.data.smoking_preference || 'non_smoker',
          drinking_preference: response.data.drinking_preference || 'social_drinker',
          dietary_preference: response.data.dietary_preference || 'vegetarian',
          sleep_schedule: response.data.sleep_schedule || 'night_owl',
          cleanliness_level: response.data.cleanliness_level || 4,
          guest_policy: response.data.guest_policy || 'occasionally',
          work_pattern: response.data.work_pattern || 'wfh',
          pet_friendly: response.data.pet_friendly ?? true,
          language_preference: response.data.language_preference || 'English',
          gender_preference: response.data.gender_preference || 'no_preference',
          religion_preference: response.data.religion_preference || 'no_preference',
          user_type: response.data.user_type || 'need_room',
          additional_notes: response.data.additional_notes || ''
        }
        setPreferences(prefData)
        setPreferencesEditForm(prefData)
        showMessage('Preferences updated successfully!', 'success')
        setEditingCategory(null)
      }
    } catch (error: any) {
      showMessage(error.response?.data?.detail || 'Failed to update preferences', 'error')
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

    try {
      const response = await usersApi.uploadAvatar(file)
      setUser(prev => ({ ...prev, profile_image_url: response.profile_image_url }))
      showMessage('Profile picture uploaded successfully!', 'success')
      loadProfileAndPrefs()
    } catch (error: any) {
      showMessage(error.response?.data?.detail || 'Failed to upload profile picture', 'error')
    } finally {
      setUploading(false)
    }
  }

  const getProfileCompletion = () => {
    let score = 30 // base registration
    if (user.profile_image_url) score += 20
    if (user.bio) score += 15
    if (user.phone) score += 15
    if (preferences.preferred_areas.length > 0) score += 10
    if (preferences.min_rent_budget > 0) score += 10
    return score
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
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 flex flex-col font-sans">
      <Navigation />

      {/* Breadcrumb */}
      <div className="w-full bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-850 select-none">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 text-xs text-neutral-400">
          <Link href="/dashboard" className="hover:text-black dark:hover:text-white transition">Home</Link>
          <ChevronRight className="w-3 h-3 text-neutral-350" />
          <span className="text-neutral-700 dark:text-neutral-300 font-semibold">My Account</span>
        </div>
      </div>

      {/* Message Notifications */}
      {message && (
        <div className="max-w-7xl mx-auto w-full px-6 mt-4">
          <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold ${
            messageType === 'success'
              ? 'bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border-neutral-250 dark:border-neutral-800'
              : 'bg-red-50 dark:bg-red-955/20 text-red-650 dark:text-red-400 border-red-200 dark:border-red-800'
          }`}>
            {messageType === 'success' ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0 text-neutral-600 dark:text-neutral-400" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            {message}
          </div>
        </div>
      )}

      {/* PROFILE HERO HEADER */}
      <section id="profile-hero" className="w-full bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 py-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-10 items-start">
            
            {/* Left: Avatar + Actions */}
            <div className="flex flex-col items-center gap-4 flex-shrink-0 w-full lg:w-fit">
              <div className="relative">
                <div className="w-36 h-36 rounded-2xl border-2 border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 overflow-hidden flex items-center justify-center shadow-inner">
                  {user.profile_image_url ? (
                    <img src={user.profile_image_url} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-neutral-400" />
                  )}
                </div>
                <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-black dark:bg-white rounded-full flex items-center justify-center border-2 border-white dark:border-neutral-900 cursor-pointer hover:scale-105 transition shadow">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <Camera className="w-4 h-4 text-white dark:text-black" />
                </label>
                <div className="absolute -top-2 -left-2 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[10px] text-neutral-600 dark:text-neutral-400 rounded-full px-2 py-0.5 flex items-center gap-1 font-bold shadow-sm">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Active
                </div>
              </div>
              <button
                onClick={() => setEditingCategory(editingCategory === 'basic' ? null : 'basic')}
                className="w-full sm:w-36 border border-neutral-350 dark:border-neutral-700 text-xs text-neutral-700 dark:text-neutral-300 px-5 py-2.5 rounded-lg hover:border-neutral-550 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition flex items-center justify-center gap-2 font-bold shadow-sm"
              >
                <Pen className="w-3.5 h-3.5" />
                {editingCategory === 'basic' ? 'Cancel Edit' : 'Edit Profile'}
              </button>
              <Link href="/discover" className="w-full sm:w-36">
                <button className="w-full border border-neutral-250 dark:border-neutral-800 text-xs text-neutral-500 px-5 py-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition flex items-center justify-center gap-2 font-bold bg-white dark:bg-neutral-900 shadow-sm">
                  <Eye className="w-3.5 h-3.5" />
                  Preview Feed
                </button>
              </Link>
            </div>

            {/* Right: Name, bio, meta */}
            <div className="flex-1 flex flex-col gap-4 w-full">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">{user.name}</h1>
                    <span className="text-xs font-bold text-neutral-500 bg-neutral-100 dark:bg-neutral-850 px-3 py-1 rounded-full border border-neutral-200 dark:border-neutral-800">
                      Age {basicEditForm.age}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-550 dark:text-neutral-400 text-xs sm:text-sm mt-1 flex-wrap">
                    <Briefcase className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{WORK_MAPPING[preferences.work_pattern] || 'Professional'}</span>
                    <span className="text-neutral-350 dark:text-neutral-700">•</span>
                    <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Moving to {preferences.preferred_city || 'Bangalore'}, {preferences.preferred_state || 'Karnataka'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] bg-black text-white dark:bg-white dark:text-black px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                    <Shield className="w-3 h-3" /> ID Verified
                  </span>
                  <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                    Linked
                  </span>
                </div>
              </div>

              {/* Bio Block */}
              {editingCategory === 'basic' ? (
                <div className="space-y-4 border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl bg-neutral-50/50 dark:bg-neutral-900/30">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Edit Basic Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="basic-name" className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Name</Label>
                      <Input
                        id="basic-name"
                        value={basicEditForm.name}
                        onChange={(e) => setBasicEditForm({ ...basicEditForm, name: e.target.value })}
                        className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="basic-phone" className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Phone</Label>
                      <Input
                        id="basic-phone"
                        value={basicEditForm.phone}
                        onChange={(e) => setBasicEditForm({ ...basicEditForm, phone: e.target.value })}
                        className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="basic-bio" className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Bio</Label>
                    <Textarea
                      id="basic-bio"
                      value={basicEditForm.bio}
                      onChange={(e) => setBasicEditForm({ ...basicEditForm, bio: e.target.value })}
                      placeholder="Bio quote..."
                      rows={3}
                      className="text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955 resize-none"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button onClick={() => setEditingCategory(null)} variant="outline" className="h-9 text-xs font-semibold">Cancel</Button>
                    <Button onClick={handleUpdateBasic} disabled={loading} className="h-9 text-xs bg-black text-white dark:bg-white dark:text-black">Save Info</Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-neutral-550 dark:text-neutral-400 text-xs sm:text-sm leading-relaxed max-w-xl border-l-2 border-neutral-200 dark:border-neutral-800 pl-4 italic">
                    "{user.bio || 'Enter a short bio quote to describe yourself and roommate style...'}"
                  </p>

                  {/* Quick Tag Row */}
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                      <Moon className="w-3 h-3 text-neutral-450" /> {SLEEP_MAPPING[preferences.sleep_schedule] || 'Night owl'}
                    </span>
                    <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                      <Sprout className="w-3 h-3 text-neutral-450" /> Veg
                    </span>
                    <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                      Budget: ₹{preferences.min_rent_budget/1000}k–{preferences.max_rent_budget/1000}k
                    </span>
                    <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                      <Ban className="w-3 h-3 text-neutral-450" /> {SMOKING_MAPPING[preferences.smoking_preference] || 'Non-smoker'}
                    </span>
                    <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                      <Laptop className="w-3 h-3 text-neutral-450" /> {preferences.room_type || 'Flat'}
                    </span>
                  </div>
                </>
              )}

              {/* Match Stats Row */}
              <div className="flex flex-wrap gap-6 mt-2 pt-4 border-t border-neutral-100 dark:border-neutral-850 select-none">
                <div className="flex flex-col">
                  <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">12</span>
                  <span className="text-[10px] text-neutral-455 font-bold uppercase tracking-wider">Connections</span>
                </div>
                <div className="w-px h-8 bg-neutral-100 dark:bg-neutral-850 shrink-0 self-center"></div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">4</span>
                  <span className="text-[10px] text-neutral-455 font-bold uppercase tracking-wider">Super Matches</span>
                </div>

                <div className="w-px h-8 bg-neutral-100 dark:bg-neutral-850 shrink-0 self-center"></div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
                    {new Date(user.created_at).toLocaleDateString([], { month: 'short', year: 'numeric' })}
                  </span>
                  <span className="text-[10px] text-neutral-455 font-bold uppercase tracking-wider">Member Since</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* MAIN BODY: SIDEBAR + TABS */}
      <div id="profile-main" className="w-full bg-neutral-50 dark:bg-neutral-950 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row gap-8 items-start">
          
          {/* LEFT SIDEBAR: Quick Stats & Strength */}
          <aside className="w-full lg:w-72 flex-shrink-0 flex flex-col gap-5 lg:sticky lg:top-24 select-none">
            {/* Profile Strength */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-neutral-400" /> Profile Strength
              </h3>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs font-bold text-neutral-500 mb-1">
                  <span>Completion</span>
                  <span className="text-neutral-900 dark:text-white">{getProfileCompletion()}%</span>
                </div>
                <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-950 rounded-full overflow-hidden border border-neutral-200/50 dark:border-neutral-850">
                  <div className="h-2 bg-black dark:bg-white rounded-full" style={{ width: `${getProfileCompletion()}%` }}></div>
                </div>
                <p className="text-[10px] text-neutral-450 font-medium mt-1">
                  {getProfileCompletion() < 90 ? 'Verify phone number to reach 90%' : 'Profile looks great!'}
                </p>
              </div>
              <div className="flex flex-col gap-2 mt-1">
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-605 dark:text-neutral-400">
                  <Check className="w-3.5 h-3.5 text-neutral-455" /> Photo added
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-605 dark:text-neutral-400">
                  <Check className="w-3.5 h-3.5 text-neutral-455" /> Bio written
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-605 dark:text-neutral-400">
                  {preferences.preferred_areas.length > 0 ? (
                    <Check className="w-3.5 h-3.5 text-neutral-455" />
                  ) : (
                    <span className="w-3.5 h-3.5 border rounded-full shrink-0"></span>
                  )}
                  Preferences configured
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 dark:text-neutral-500">
                  {user.phone ? (
                    <Check className="w-3.5 h-3.5 text-neutral-450" />
                  ) : (
                    <span className="w-3.5 h-3.5 border border-neutral-200 dark:border-neutral-800 rounded-full shrink-0"></span>
                  )}
                  Phone verified
                </div>
              </div>
            </div>

            {/* Response Rate */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                Response Speed
              </h3>
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <span className="text-2xl font-black text-neutral-900 dark:text-white">92%</span>
                  <span className="text-[10px] text-neutral-455 dark:text-neutral-400 font-semibold">Replies within 2 hours</span>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-black dark:border-white flex items-center justify-center font-black text-xs">
                  High
                </div>
              </div>
            </div>

            {/* Verification Checklist */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                Verifications
              </h3>
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-600 dark:text-neutral-400 font-bold">Government ID</span>
                  <span className="text-[9px] bg-black text-white dark:bg-white dark:text-black rounded-full px-2 py-0.5 font-bold">Verified</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-600 dark:text-neutral-400 font-bold">Google Linked</span>
                  <span className="text-[9px] bg-black text-white dark:bg-white dark:text-black rounded-full px-2 py-0.5 font-bold">Verified</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-400 dark:text-neutral-500 font-bold">Phone Number</span>
                  <span className="text-[9px] border border-neutral-200 dark:border-neutral-850 text-neutral-400 dark:text-neutral-500 rounded-full px-2 py-0.5">Pending</span>
                </div>
              </div>
            </div>

            {/* Visibility Toggle */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Visibility</h3>
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-neutral-800 dark:text-neutral-200 font-bold">Visible in Discovery</span>
                  <span className="text-[10px] text-neutral-450 dark:text-neutral-400 font-medium">Others can find and connect</span>
                </div>
                <div className="w-10 h-5 bg-black dark:bg-white rounded-full flex items-center px-0.5 cursor-pointer">
                  <div className="w-4 h-4 bg-white dark:bg-neutral-900 rounded-full ml-auto"></div>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT: Tabs & Preferences View */}
          <main className="flex-1 w-full flex flex-col gap-6">
            
            <div className="flex flex-col gap-6 w-full">
                
                {/* 1. Location & Budget Card */}
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5 select-none">
                      <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-500" /> Location & Budget
                      </h2>
                      <button
                        onClick={() => {
                          setPreferencesEditForm(preferences)
                          setEditingCategory(editingCategory === 'location' ? null : 'location')
                        }}
                        className="text-xs border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-1.5 transition font-semibold"
                      >
                        <Pen className="w-3 h-3" /> {editingCategory === 'location' ? 'Cancel' : 'Edit'}
                      </button>
                    </div>

                    {editingCategory === 'location' ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Preferred State</Label>
                            <Input
                              value={preferencesEditForm.preferred_state}
                              onChange={(e) => setPreferencesEditForm({ ...preferencesEditForm, preferred_state: e.target.value })}
                              className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                              placeholder="e.g. Karnataka"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Preferred City</Label>
                            <Input
                              value={preferencesEditForm.preferred_city}
                              onChange={(e) => setPreferencesEditForm({ ...preferencesEditForm, preferred_city: e.target.value })}
                              className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                              placeholder="e.g. Bangalore"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Min Budget (₹/mo)</Label>
                            <Input
                              type="number"
                              value={preferencesEditForm.min_rent_budget}
                              onChange={(e) => setPreferencesEditForm({ ...preferencesEditForm, min_rent_budget: parseInt(e.target.value) || 0 })}
                              className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Max Budget (₹/mo)</Label>
                            <Input
                              type="number"
                              value={preferencesEditForm.max_rent_budget}
                              onChange={(e) => setPreferencesEditForm({ ...preferencesEditForm, max_rent_budget: parseInt(e.target.value) || 0 })}
                              className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                            />
                          </div>
                          <div className="space-y-1.5 sm:col-span-2">
                            <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Preferred Areas (At least 4 required)</Label>
                            <div className="grid grid-cols-2 gap-3">
                              <Input
                                value={area1}
                                onChange={(e) => setArea1(e.target.value)}
                                className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                                placeholder="Area 1 (e.g. Koramangala)"
                              />
                              <Input
                                value={area2}
                                onChange={(e) => setArea2(e.target.value)}
                                className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                                placeholder="Area 2 (e.g. HSR Layout)"
                              />
                              <Input
                                value={area3}
                                onChange={(e) => setArea3(e.target.value)}
                                className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                                placeholder="Area 3 (e.g. Indiranagar)"
                              />
                              <Input
                                value={area4}
                                onChange={(e) => setArea4(e.target.value)}
                                className="h-10 text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955"
                                placeholder="Area 4 (e.g. Whitefield)"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                          <Button onClick={() => setEditingCategory(null)} variant="outline" className="h-9 text-xs font-semibold">Cancel</Button>
                          <Button onClick={handleUpdatePreferences} disabled={loading} className="h-9 text-xs bg-black text-white dark:bg-white dark:text-black font-bold px-4 rounded-lg shadow-sm">Save</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">State</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-neutral-450" /> {preferences.preferred_state || 'Karnataka'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">City</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-neutral-450" /> {preferences.preferred_city || 'Bangalore'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Rent Budget Limit</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white">
                            ₹{preferences.min_rent_budget.toLocaleString()} – ₹{preferences.max_rent_budget.toLocaleString()} / mo
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20 sm:col-span-3">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1.5">Preferred Areas (Min 4)</p>
                          <div className="flex flex-wrap gap-1.5 mt-1 select-none">
                            {preferences.preferred_areas.length > 0 ? (
                              preferences.preferred_areas.map(a => (
                                <span key={a} className="text-[9px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-bold">{a}</span>
                              ))
                            ) : (
                              <span className="text-xs text-neutral-400 italic">No areas specified</span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* 2. Room Requirements Card */}
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5 select-none">
                      <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-455 flex items-center gap-2">
                        <Home className="w-4 h-4 text-purple-500" /> Room Requirements
                      </h2>
                      <button
                        onClick={() => {
                          setPreferencesEditForm(preferences)
                          setEditingCategory(editingCategory === 'room' ? null : 'room')
                        }}
                        className="text-xs border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-1.5 transition font-semibold"
                      >
                        <Pen className="w-3 h-3" /> {editingCategory === 'room' ? 'Cancel' : 'Edit'}
                      </button>
                    </div>

                    {editingCategory === 'room' ? (
                      <div className="space-y-5">
                        {/* Room & Roommate Status Buttons */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Room & Roommate Status</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {USER_TYPES.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, user_type: opt.value })}
                                className={`p-3.5 rounded-xl border-2 text-center transition-all flex items-center justify-center gap-2 ${
                                  preferencesEditForm.user_type === opt.value
                                    ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-xl">{opt.emoji}</span>
                                <span className="text-xs font-bold">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Room Type Buttons */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Preferred Room Type</Label>
                          <div className="grid grid-cols-3 gap-2">
                            {ROOM_TYPES.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, room_type: opt.value })}
                                className={`p-3.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.room_type === opt.value
                                    ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-xl block mb-1">{opt.emoji}</span>
                                <span className="text-xs font-bold block">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Work Pattern Buttons */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Work Style / Pattern</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {WORK_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, work_pattern: opt.value })}
                                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.work_pattern === opt.value
                                    ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-lg block mb-0.5">{opt.emoji}</span>
                                <span className="text-[10px] font-bold block truncate">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Pet Friendly Check */}
                        <div className="flex items-center gap-2.5 pt-1 select-none">
                          <input
                            type="checkbox"
                            id="room-pet"
                            checked={preferencesEditForm.pet_friendly}
                            onChange={(e) => setPreferencesEditForm({ ...preferencesEditForm, pet_friendly: e.target.checked })}
                            className="w-4 h-4 text-purple-600 border-neutral-350 dark:border-neutral-800 rounded focus:ring-purple-500"
                          />
                          <Label htmlFor="room-pet" className="text-xs font-bold text-neutral-600 dark:text-neutral-450 cursor-pointer">We are open to living with pets</Label>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <Button onClick={() => setEditingCategory(null)} variant="outline" className="h-9 text-xs font-semibold">Cancel</Button>
                          <Button onClick={handleUpdatePreferences} disabled={loading} className="h-9 text-xs bg-black text-white dark:bg-white dark:text-black font-bold px-4 rounded-lg shadow-sm">Save</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Room Status</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            {preferences.user_type === 'have_room' ? '🏠 Has Room' : '🔍 Needs Room & Roommate'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Room Setup</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <span className="text-base">🚪</span> {preferences.room_type === 'private' ? 'Private Room' : preferences.room_type === 'shared' ? 'Shared Room' : 'Any Room Type'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Work Commute</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <Laptop className="w-4 h-4 text-purple-400" /> {WORK_MAPPING[preferences.work_pattern] || 'Office Commute'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Pet Policy</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <span className="text-base">🐾</span> {preferences.pet_friendly ? 'Pet Friendly' : 'No Pets'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* 3. Daily Habits Card */}
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5 select-none">
                      <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-405 flex items-center gap-2">
                        <Moon className="w-4 h-4 text-indigo-500" /> Daily Habits
                      </h2>
                      <button
                        onClick={() => {
                          setPreferencesEditForm(preferences)
                          setEditingCategory(editingCategory === 'habits' ? null : 'habits')
                        }}
                        className="text-xs border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-1.5 transition font-semibold"
                      >
                        <Pen className="w-3 h-3" /> {editingCategory === 'habits' ? 'Cancel' : 'Edit'}
                      </button>
                    </div>

                    {editingCategory === 'habits' ? (
                      <div className="space-y-5">
                        {/* Sleep Schedule Grid */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Sleep Schedule</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {SLEEP_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, sleep_schedule: opt.value })}
                                className={`p-3.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.sleep_schedule === opt.value
                                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-xl block mb-1">{opt.emoji}</span>
                                <span className="text-xs font-bold block">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Dietary Preference Grid */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Dietary Choice</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {DIET_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, dietary_preference: opt.value })}
                                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.dietary_preference === opt.value
                                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-lg block mb-0.5">{opt.emoji}</span>
                                <span className="text-[10px] font-bold block truncate">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <Button onClick={() => setEditingCategory(null)} variant="outline" className="h-9 text-xs font-semibold">Cancel</Button>
                          <Button onClick={handleUpdatePreferences} disabled={loading} className="h-9 text-xs bg-black text-white dark:bg-white dark:text-black font-bold px-4 rounded-lg shadow-sm">Save</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Sleep Pattern</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            {preferences.sleep_schedule === 'early_bird' ? '🌅 Early riser' : preferences.sleep_schedule === 'night_owl' ? '🦉 Night owl' : '🔄 Flexible schedule'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Dietary Lifestyle</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <Sprout className="w-4 h-4 text-green-500" /> {DIETARY_MAPPING[preferences.dietary_preference] || 'Any Choice'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* 4. Lifestyle & Social Card */}
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5 select-none">
                      <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-455 flex items-center gap-2">
                        <Coffee className="w-4 h-4 text-amber-500" /> Lifestyle & Social
                      </h2>
                      <button
                        onClick={() => {
                          setPreferencesEditForm(preferences)
                          setEditingCategory(editingCategory === 'social' ? null : 'social')
                        }}
                        className="text-xs border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-1.5 transition font-semibold"
                      >
                        <Pen className="w-3 h-3" /> {editingCategory === 'social' ? 'Cancel' : 'Edit'}
                      </button>
                    </div>

                    {editingCategory === 'social' ? (
                      <div className="space-y-5">
                        {/* Language Preference Grid */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Language Preference</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {LANGUAGE_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, language_preference: opt.value })}
                                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.language_preference === opt.value
                                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-lg block mb-0.5">{opt.emoji}</span>
                                <span className="text-[10px] font-bold block truncate">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Drinking Preference Grid */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Drinking Preference</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {DRINKING_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, drinking_preference: opt.value })}
                                className={`p-3 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.drinking_preference === opt.value
                                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-xl block mb-1">{opt.emoji}</span>
                                <span className="text-xs font-bold block">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Guest Policy Grid */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Guest Policy</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {GUEST_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, guest_policy: opt.value })}
                                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.guest_policy === opt.value
                                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-lg block mb-0.5">{opt.emoji}</span>
                                <span className="text-[10px] font-bold block truncate">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <Button onClick={() => setEditingCategory(null)} variant="outline" className="h-9 text-xs font-semibold">Cancel</Button>
                          <Button onClick={handleUpdatePreferences} disabled={loading} className="h-9 text-xs bg-black text-white dark:bg-white dark:text-black font-bold px-4 rounded-lg shadow-sm">Save</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Language</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            🗣️ {preferences.language_preference || 'English'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Drinking Habit</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            🍺 {DRINKING_MAPPING[preferences.drinking_preference] || 'No Preference'}
                          </p>
                        </div>
                        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                          <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Hosting Guests</p>
                          <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            👥 Guests: {GUEST_MAPPING[preferences.guest_policy] || 'No preference'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* 5. Cleanliness & Deal-breakers Card */}
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-5 select-none">
                      <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-455 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-green-500" /> Cleanliness & Deal-breakers
                      </h2>
                      <button
                        onClick={() => {
                          setPreferencesEditForm(preferences)
                          setEditingCategory(editingCategory === 'cleanliness' ? null : 'cleanliness')
                        }}
                        className="text-xs border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-850 flex items-center gap-1.5 transition font-semibold"
                      >
                        <Pen className="w-3 h-3" /> {editingCategory === 'cleanliness' ? 'Cancel' : 'Edit'}
                      </button>
                    </div>

                    {editingCategory === 'cleanliness' ? (
                      <div className="space-y-5">
                        {/* Cleanliness Level Row */}
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2 block">Cleanliness Level</Label>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-neutral-400">Relaxed</span>
                            <div className="flex gap-2">
                              {[1, 2, 3, 4, 5].map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => setPreferencesEditForm({ ...preferencesEditForm, cleanliness_level: lvl })}
                                  className={`w-10 h-10 rounded-full font-bold transition-all flex items-center justify-center text-xs ${
                                    preferencesEditForm.cleanliness_level === lvl
                                      ? 'bg-gradient-to-br from-green-500 to-emerald-500 text-white shadow shadow-green-500/25 scale-105'
                                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                                  }`}
                                >
                                  {lvl}
                                </button>
                              ))}
                            </div>
                            <span className="text-xs font-bold text-neutral-400">Strict / Tidy</span>
                          </div>
                        </div>

                        {/* Roommate Gender Preference */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Roommate Gender Preference</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {GENDER_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, gender_preference: opt.value })}
                                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.gender_preference === opt.value
                                    ? 'border-green-500 bg-green-50/50 dark:bg-green-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-lg block mb-0.5">{opt.emoji}</span>
                                <span className="text-[10px] font-bold block truncate">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Roommate Religion Preference */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Roommate Religion Preference</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                            {RELIGION_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, religion_preference: opt.value })}
                                className={`p-2.5 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.religion_preference === opt.value
                                    ? 'border-green-500 bg-green-50/50 dark:bg-green-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-lg block mb-0.5">{opt.emoji}</span>
                                <span className="text-[10px] font-bold block truncate">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Smoking Preference Grid */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Smoking Preference</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {SMOKING_OPTIONS.map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPreferencesEditForm({ ...preferencesEditForm, smoking_preference: opt.value })}
                                className={`p-3 rounded-xl border-2 text-center transition-all ${
                                  preferencesEditForm.smoking_preference === opt.value
                                    ? 'border-green-500 bg-green-50/50 dark:bg-green-950/20 shadow-sm'
                                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-transparent'
                                }`}
                              >
                                <span className="text-xl block mb-1">{opt.emoji}</span>
                                <span className="text-xs font-bold block">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Deal breakers notes */}
                        <div className="space-y-1.5">
                          <Label htmlFor="pref-notes" className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Important notes or deal-breakers</Label>
                          <Textarea
                            id="pref-notes"
                            value={preferencesEditForm.additional_notes}
                            onChange={(e) => setPreferencesEditForm({ ...preferencesEditForm, additional_notes: e.target.value })}
                            placeholder="e.g. Needs fast fiber internet, prefers vegetarian cooking only, silent hours on weekdays..."
                            rows={3}
                            className="text-xs border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-955 resize-none"
                          />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <Button onClick={() => setEditingCategory(null)} variant="outline" className="h-9 text-xs font-semibold">Cancel</Button>
                          <Button onClick={handleUpdatePreferences} disabled={loading} className="h-9 text-xs bg-black text-white dark:bg-white dark:text-black font-bold px-4 rounded-lg shadow-sm">Save</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                            <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Cleanliness Standard</p>
                            <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1">
                              🧼 {preferences.cleanliness_level} / 5 ({preferences.cleanliness_level >= 4 ? 'Very Tidy' : 'Average'})
                            </p>
                            <div className="flex gap-1.5 mt-2">
                              {[1, 2, 3, 4, 5].map(lvl => (
                                <div key={lvl} className={`h-1.5 w-6 rounded-full ${lvl <= preferences.cleanliness_level ? 'bg-green-500' : 'bg-neutral-200 dark:bg-neutral-805'}`}></div>
                              ))}
                            </div>
                          </div>
                          <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                            <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Smoking Deal-breaker</p>
                            <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                              🚭 {SMOKING_MAPPING[preferences.smoking_preference] || 'No preference'}
                            </p>
                          </div>
                          <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                            <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Preferred Gender</p>
                            <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                              👨 {GENDER_MAPPING[preferences.gender_preference] || 'Any Gender'}
                            </p>
                          </div>
                          <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                            <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Preferred Religion</p>
                            <p className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                              🕉️ {RELIGION_MAPPING[preferences.religion_preference] || 'Any Religion'}
                            </p>
                          </div>
                        </div>
                        {preferences.additional_notes && (
                          <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-50/30 dark:bg-neutral-950/20">
                            <p className="text-[10px] text-neutral-455 uppercase tracking-widest font-black mb-1">Deal-breakers & Notes</p>
                            <p className="text-xs text-neutral-550 dark:text-neutral-400 mt-1 leading-relaxed italic">"{preferences.additional_notes}"</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Card>

                {/* About Me Card */}
                <Card className="border border-neutral-200 dark:border-neutral-800 shadow-sm bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden">
                  <div className="p-6">
                    <h2 className="text-base font-bold tracking-tight text-neutral-900 dark:text-white flex items-center gap-2 mb-4 select-none">
                      <User className="w-4 h-4 text-neutral-450" /> About Me
                    </h2>
                    <div className="flex flex-col gap-4">
                      <p className="text-xs sm:text-sm text-neutral-550 dark:text-neutral-400 leading-relaxed">
                        {user.bio || "Provide details about your daily routine, room preference split, and hobbies in the basic details block to populate this section."}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-neutral-100 dark:border-neutral-850 select-none">
                        <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                          <Sprout className="w-3 h-3 text-neutral-400" /> Plant Parent
                        </span>
                        <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                          Avid Reader
                        </span>
                        <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                          Music Lover
                        </span>
                        <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded-full px-2.5 py-1 text-neutral-600 dark:text-neutral-400 bg-white dark:bg-neutral-900 font-semibold flex items-center gap-1">
                          Home Cook
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

          </main>

        </div>
      </div>
    </div>
  )
}
