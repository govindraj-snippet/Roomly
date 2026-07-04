'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/lib/api'
import { validateStep, type PreferenceFormData } from '@/lib/validations/preferences'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { fadeIn, slideUp, staggerContainer } from '@/lib/animations'
import {
  MapPin, Home, Moon, Coffee, Users, Briefcase,
  Sparkles, ChevronLeft, ChevronRight, CheckCircle,
  AlertCircle, TrendingUp, Save, ArrowRight
} from 'lucide-react'
import Link from 'next/link'

const EMPTY_PREFERENCES: PreferenceFormData = {
  preferred_city: '',
  preferred_areas: [],
  min_rent_budget: 0,
  max_rent_budget: 0,
  room_type: 'any',
  smoking_preference: 'no_preference',
  drinking_preference: 'no_preference',
  dietary_preference: 'any',
  sleep_schedule: 'flexible',
  guest_policy: 'no_preference',
  work_pattern: 'other',
  cleanliness_level: 3,
  additional_notes: ''
}

const STEPS = [
  {
    title: 'Location & Budget',
    description: 'Where do you want to live and what can you afford?',
    icon: MapPin,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    title: 'Room Requirements',
    description: 'What kind of room are you looking for?',
    icon: Home,
    color: 'from-purple-500 to-pink-500'
  },
  {
    title: 'Daily Habits',
    description: '⚡ These affect daily compatibility',
    icon: Moon,
    color: 'from-indigo-500 to-purple-500'
  },
  {
    title: 'Lifestyle & Social',
    description: 'Your social patterns and preferences',
    icon: Coffee,
    color: 'from-amber-500 to-orange-500'
  },
  {
    title: 'Cleanliness & Deal-breakers',
    description: 'Important for harmonious living',
    icon: Sparkles,
    color: 'from-green-500 to-emerald-500'
  }
]

const ROOM_TYPES = [
  { value: 'private', label: 'Private Room', emoji: '🚪' },
  { value: 'shared', label: 'Shared Room', emoji: '👥' },
  { value: 'any', label: 'Any', emoji: '🏠' }
]

const getPreferredAreasArray = (val: any): string[] => {
  if (Array.isArray(val)) return val
  if (typeof val === 'string') {
    return val.split(',').map(a => a.trim()).filter(Boolean)
  }
  return []
}

export default function PreferencesPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [preferences, setPreferences] = useState<PreferenceFormData>(EMPTY_PREFERENCES)
  const [existingPreferences, setExistingPreferences] = useState(false)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const DRAFT_KEY = 'roomly_preferences_draft'

  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY)
    if (draft) {
      try {
        const draftData = JSON.parse(draft)
        if (draftData) {
          draftData.preferred_areas = getPreferredAreasArray(draftData.preferred_areas)
        }
        setPreferences(draftData)
      } catch (e) {
        console.error('Failed to parse draft preferences:', e)
      }
    }

    loadPreferences()
  }, [])

  useEffect(() => {
    if (Object.values(preferences).some(v => v !== undefined && v !== null && v !== '')) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(preferences))
    }
  }, [preferences])

  const loadPreferences = async () => {
    try {
      setInitialLoading(true)
      const response = await api.get('/api/preferences')
      const data = response.data
      if (data) {
        data.preferred_areas = getPreferredAreasArray(data.preferred_areas)
      }
      setPreferences(data)
      setExistingPreferences(true)
    } catch (error: any) {
      if (error.response?.status !== 404) {
        console.error('Failed to load preferences:', error)
      }
    } finally {
      setInitialLoading(false)
    }
  }

  const showMessage = (msg: string, type: 'success' | 'error') => {
    setMessage(msg)
    setMessageType(type)
    setTimeout(() => setMessage(''), 5000)
  }

  const handleNext = () => {
    const validation = validateStep(currentStep, preferences)

    if (!validation.success) {
      const errorMessages: Record<string, string> = {}
      for (const [field, errors] of Object.entries(validation.errors)) {
        if (Array.isArray(errors) && errors.length > 0) {
          errorMessages[field] = errors[0] as string
        }
      }
      setValidationErrors(errorMessages)
      showMessage('Please fix the errors before proceeding', 'error')
      return
    }

    setValidationErrors({})
    setMessage('')

    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSave = async () => {
    const validation = validateStep(currentStep, preferences)
    if (!validation.success) {
      showMessage('Please fix the errors before saving', 'error')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      if (existingPreferences) {
        await api.put('/api/preferences', preferences)
      } else {
        await api.post('/api/preferences', preferences)
      }
      showMessage('Preferences saved successfully!', 'success')
      setExistingPreferences(true)
      localStorage.removeItem(DRAFT_KEY)
    } catch (error: any) {
      showMessage(error.response?.data?.detail || 'Failed to save preferences', 'error')
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: keyof PreferenceFormData, value: any) => {
    setPreferences({ ...preferences, [field]: value })
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <LoadingState message="Loading your preferences..." />
      </div>
    )
  }

  const renderStep = () => {
    const CurrentIcon = STEPS[currentStep].icon

    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="preferred_city" className="text-sm font-medium">
                  Preferred City <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="preferred_city"
                  value={preferences.preferred_city}
                  onChange={(e) => updateField('preferred_city', e.target.value)}
                  placeholder="e.g., Bangalore, Mumbai, Delhi"
                  className={`h-11 ${validationErrors.preferred_city ? 'border-red-500' : ''}`}
                />
                {validationErrors.preferred_city && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-red-500 mt-1 flex items-center gap-1"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {validationErrors.preferred_city}
                  </motion.p>
                )}
              </div>

              <div>
                <Label htmlFor="preferred_areas">Preferred Areas (comma-separated)</Label>
                <Input
                  id="preferred_areas"
                  value={getPreferredAreasArray(preferences.preferred_areas).join(', ')}
                  onChange={(e) => updateField('preferred_areas', e.target.value.split(',').map(a => a.trim()).filter(Boolean))}
                  placeholder="e.g., Koramangala, Indiranagar, HSR Layout"
                  className="h-11"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min_rent">Min Budget (₹/month)</Label>
                  <Input
                    id="min_rent"
                    type="number"
                    value={preferences.min_rent_budget || ''}
                    onChange={(e) => updateField('min_rent_budget', parseInt(e.target.value) || 0)}
                    placeholder="5000"
                    className="h-11"
                  />
                </div>
                <div>
                  <Label htmlFor="max_rent">Max Budget (₹/month)</Label>
                  <Input
                    id="max_rent"
                    type="number"
                    value={preferences.max_rent_budget || ''}
                    onChange={(e) => updateField('max_rent_budget', parseInt(e.target.value) || 0)}
                    placeholder="25000"
                    className="h-11"
                  />
                </div>
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 p-4 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">💡 Why we ask this</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Location and budget compatibility are the foundation for successful roommate matching.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-sm font-medium mb-3 block">
                Room Type <span className="text-red-500">*</span>
              </Label>
              <div className="grid grid-cols-3 gap-3">
                {ROOM_TYPES.map((type) => (
                  <motion.button
                    key={type.value}
                    type="button"
                    onClick={() => updateField('room_type', type.value)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      preferences.room_type === type.value
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20 shadow-lg'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="text-3xl mb-2">{type.emoji}</div>
                    <div className="text-sm font-medium">{type.label}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 p-4 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500 flex items-center justify-center text-white flex-shrink-0">
                  <Home className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">💡 Why we ask this</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Room type affects privacy expectations and cost sharing arrangements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-5">
            {[
              { field: 'smoking_preference', label: 'Smoking Preference', options: [
                { value: 'non_smoker', label: 'Non-smoker', emoji: '🚭' },
                { value: 'smoker', label: 'Smoker', emoji: '🚬' },
                { value: 'occasional', label: 'Occasional smoker', emoji: '🌬️' },
                { value: 'no_preference', label: 'No preference', emoji: '🤷' }
              ]},
              { field: 'drinking_preference', label: 'Drinking Preference', options: [
                { value: 'non_drinker', label: 'Non-drinker', emoji: '🚫🍺' },
                { value: 'social_drinker', label: 'Social drinker', emoji: '🍻' },
                { value: 'regular_drinker', label: 'Regular drinker', emoji: '🥂' },
                { value: 'no_preference', label: 'No preference', emoji: '🤷' }
              ]},
              { field: 'dietary_preference', label: 'Dietary Preference', options: [
                { value: 'any', label: 'Any', emoji: '🍽️' },
                { value: 'vegetarian', label: 'Vegetarian', emoji: '🥗' },
                { value: 'vegan', label: 'Vegan', emoji: '🌱' },
                { value: 'non_vegetarian', label: 'Non-vegetarian', emoji: '🍗' },
                { value: 'eggetarian', label: 'Eggetarian', emoji: '🥚' }
              ]},
              { field: 'sleep_schedule', label: 'Sleep Schedule', options: [
                { value: 'early_bird', label: 'Early bird (bed by 10 PM)', emoji: '🌅' },
                { value: 'night_owl', label: 'Night owl (sleep after 12 AM)', emoji: '🦉' },
                { value: 'flexible', label: 'Flexible', emoji: '🔄' }
              ]}
            ].map(({ field, label, options }) => (
              <div key={field} className="space-y-2">
                <Label className="text-sm font-medium">
                  {label} <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {options.map((option) => (
                    <motion.button
                      key={option.value}
                      type="button"
                      onClick={() => updateField(field as keyof PreferenceFormData, option.value)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${
                        preferences[field as keyof PreferenceFormData] === option.value
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 shadow-lg'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{option.emoji}</div>
                      <div className="text-xs font-medium">{option.label}</div>
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}

            <div className="bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 p-4 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white flex-shrink-0">
                  <Moon className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">💡 Why we ask this</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Different sleep schedules can work if both are respectful! This helps avoid conflicts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-5">
            {[
              { field: 'guest_policy', label: 'Guest Policy', options: [
                { value: 'never', label: 'Never', emoji: '🚫' },
                { value: 'rarely', label: 'Rarely', emoji: '🔕' },
                { value: 'occasionally', label: 'Occasionally', emoji: '👥' },
                { value: 'frequently', label: 'Frequently', emoji: '🎉' },
                { value: 'no_preference', label: 'No preference', emoji: '🤷' }
              ]},
              { field: 'work_pattern', label: 'Work Pattern', options: [
                { value: 'wfh', label: 'Work from home', emoji: '💻' },
                { value: 'office', label: 'Office (9-6)', emoji: '🏢' },
                { value: 'student', label: 'Student', emoji: '📚' },
                { value: 'freelance', label: 'Freelance', emoji: '✍️' },
                { value: 'other', label: 'Other', emoji: '🔧' }
              ]}
            ].map(({ field, label, options }) => (
              <div key={field} className="space-y-2">
                <Label className="text-sm font-medium">
                  {label} <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {options.map((option) => (
                    <motion.button
                      key={option.value}
                      type="button"
                      onClick={() => updateField(field as keyof PreferenceFormData, option.value)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${
                        preferences[field as keyof PreferenceFormData] === option.value
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/20 shadow-lg'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{option.emoji}</div>
                      <div className="text-xs font-medium">{option.label}</div>
                    </motion.button>
                  ))}
                </div>
              </div>
            ))}

            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-4 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white flex-shrink-0">
                  <Coffee className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">💡 Why we ask this</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    WFH affects home usage during work hours. Guest policy respects privacy expectations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-sm font-medium mb-4 block">
                Cleanliness Level <span className="text-red-500">*</span>
              </Label>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600 dark:text-gray-400">Relaxed</span>
                {[1, 2, 3, 4, 5].map((level) => (
                  <motion.button
                    key={level}
                    type="button"
                    onClick={() => updateField('cleanliness_level', level)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={`w-12 h-12 rounded-full font-bold transition-all ${
                      preferences.cleanliness_level === level
                        ? 'bg-gradient-to-br from-green-500 to-emerald-500 text-white shadow-lg'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {level}
                  </motion.button>
                ))}
                <span className="text-sm text-gray-600 dark:text-gray-400">Particular</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 text-center">
                Current: <span className="font-semibold">{preferences.cleanliness_level}</span> - {
                  preferences.cleanliness_level === 1 ? 'Very relaxed' :
                  preferences.cleanliness_level === 2 ? 'Somewhat relaxed' :
                  preferences.cleanliness_level === 3 ? 'Moderate' :
                  preferences.cleanliness_level === 4 ? 'Quite particular' :
                  'Very particular'
                }
              </p>
            </div>

            <div>
              <Label htmlFor="notes" className="text-sm font-medium">
                Additional Notes (Optional)
              </Label>
              <Textarea
                id="notes"
                value={preferences.additional_notes}
                onChange={(e) => updateField('additional_notes', e.target.value)}
                placeholder="Any deal-breakers, specific requirements, or things that are important to you..."
                rows={4}
                className="resize-none mt-2"
              />
            </div>

            <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 p-4 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center text-white flex-shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">💡 Why we ask this</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Cleanliness is the #1 source of roommate conflicts. Be honest about your expectations!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950/20">
      <Navigation />

      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-1/3 -left-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.45, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </div>

      <main className="container mx-auto px-4 py-8 relative z-10 max-w-3xl">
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
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold">
                Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 dark:from-purple-400 dark:via-blue-400 dark:to-cyan-400">Preferences</span>
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Help us find compatible roommates by sharing your lifestyle preferences
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Progress Steps */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => {
              const StepIcon = step.icon
              const isCompleted = index < currentStep
              const isCurrent = index === currentStep
              const isUpcoming = index > currentStep

              return (
                <div key={index} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <motion.div
                      className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                        isCompleted
                          ? 'bg-gradient-to-br from-green-500 to-emerald-500 border-transparent text-white'
                          : isCurrent
                          ? `bg-gradient-to-br ${step.color} border-transparent text-white shadow-lg`
                          : 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-500'
                      }`}
                      whileHover={{ scale: 1.1 }}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <StepIcon className="w-6 h-6" />
                      )}
                    </motion.div>
                    <p className={`text-xs mt-2 hidden sm:block ${
                      isCurrent ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </p>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div className={`flex-1 h-1 mx-2 rounded-full ${
                      isCompleted ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gray-200 dark:bg-gray-700'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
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

        {/* Step Title */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="mb-6 text-center"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {STEPS[currentStep].title}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {STEPS[currentStep].description}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Form Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
              <CardContent className="p-6">
                {renderStep()}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <motion.div
          className="flex justify-between items-center mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="h-12 px-6"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {currentStep === STEPS.length - 1 ? (
            <Button
              onClick={handleSave}
              disabled={loading}
              className="h-12 px-8 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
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
                  Save Preferences
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="h-12 px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </motion.div>
      </main>
    </div>
  )
}
