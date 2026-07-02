'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { api } from '@/lib/api'
import { validateStep, type PreferenceFormData } from '@/lib/validations/preferences'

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

// Step configurations
const STEPS = [
  {
    title: 'Location & Budget',
    description: 'Where do you want to live and what can you afford?',
    icon: '📍'
  },
  {
    title: 'Room Requirements',
    description: 'What kind of room are you looking for?',
    icon: '🏠'
  },
  {
    title: 'Daily Habits',
    description: '⚡ These affect daily compatibility',
    icon: '💤'
  },
  {
    title: 'Lifestyle & Social',
    description: 'Your social patterns and preferences',
    icon: '🎉'
  },
  {
    title: 'Cleanliness & Deal-breakers',
    description: 'Important for harmonious living',
    icon: '🧹'
  }
]

export default function PreferencesPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [preferences, setPreferences] = useState<PreferenceFormData>(EMPTY_PREFERENCES)
  const [existingPreferences, setExistingPreferences] = useState(false)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  // localStorage key for draft preferences
  const DRAFT_KEY = 'roomly_preferences_draft'

  // Load draft from localStorage on mount
  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY)
    if (draft) {
      try {
        const draftData = JSON.parse(draft)
        setPreferences(draftData)
      } catch (e) {
        console.error('Failed to parse draft preferences:', e)
      }
    }
  }, [])

  // Save to localStorage whenever preferences change
  useEffect(() => {
    if (Object.values(preferences).some(v => v !== undefined && v !== null && v !== '')) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(preferences))
    }
  }, [preferences])

  // Load existing preferences on mount
  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      const response = await api.get('/preferences')
      setPreferences(response.data)
      setExistingPreferences(true)
    } catch (error: any) {
      if (error.response?.status !== 404) {
        console.error('Failed to load preferences:', error)
      }
      // 404 means no preferences yet, which is fine
    }
  }

  const handleNext = () => {
    // Validate current step before proceeding
    const validation = validateStep(currentStep, preferences)

    if (!validation.success) {
      // Convert errors object to string messages
      const errorMessages: Record<string, string> = {}
      for (const [field, errors] of Object.entries(validation.errors)) {
        if (Array.isArray(errors) && errors.length > 0) {
          errorMessages[field] = errors[0] as string
        }
      }
      setValidationErrors(errorMessages)
      setMessage('Please fix the errors before proceeding')
      return
    }

    // Clear validation errors and proceed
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
    setLoading(true)
    setMessage('')

    try {
      if (existingPreferences) {
        await api.put('/preferences', preferences)
      } else {
        await api.post('/preferences', preferences)
      }
      setMessage('Preferences saved successfully!')
      setExistingPreferences(true)
      // Clear draft from localStorage after successful save
      localStorage.removeItem(DRAFT_KEY)
    } catch (error: any) {
      setMessage(error.response?.data?.detail || 'Failed to save preferences')
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field: keyof PreferenceFormData, value: any) => {
    setPreferences({ ...preferences, [field]: value })
    // Clear validation error for this field when user changes it
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  // Render step content
  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="preferred_city">Preferred City *</Label>
              <Input
                id="preferred_city"
                value={preferences.preferred_city}
                onChange={(e) => updateField('preferred_city', e.target.value)}
                placeholder="e.g., Bangalore, Mumbai, Delhi"
                className={validationErrors.preferred_city ? 'border-red-500' : ''}
              />
              {validationErrors.preferred_city && (
                <p className="text-sm text-red-500 mt-1">{validationErrors.preferred_city}</p>
              )}
            </div>

            <div>
              <Label htmlFor="preferred_areas">Preferred Areas (comma-separated)</Label>
              <Input
                id="preferred_areas"
                value={preferences.preferred_areas.join(', ')}
                onChange={(e) => updateField('preferred_areas', e.target.value.split(',').map(a => a.trim()).filter(Boolean))}
                placeholder="e.g., Koramangala, Indiranagar, HSR Layout"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="min_rent">Min Rent (₹/month)</Label>
                <Input
                  id="min_rent"
                  type="number"
                  value={preferences.min_rent_budget || ''}
                  onChange={(e) => updateField('min_rent_budget', parseInt(e.target.value) || 0)}
                  placeholder="5000"
                />
              </div>
              <div>
                <Label htmlFor="max_rent">Max Rent (₹/month)</Label>
                <Input
                  id="max_rent"
                  type="number"
                  value={preferences.max_rent_budget || ''}
                  onChange={(e) => updateField('max_rent_budget', parseInt(e.target.value) || 0)}
                  placeholder="25000"
                />
              </div>
            </div>

            <div className="bg-blue-50 p-3 rounded text-sm">
              <strong>💡 Why we ask this:</strong> Location and budget compatibility are the foundation for successful roommate matching.
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-4">
            <div>
              <Label>Room Type *</Label>
              <div className="grid grid-cols-3 gap-3 mt-2">
                {['private', 'shared', 'any'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => updateField('room_type', type)}
                    className={`p-3 border rounded ${
                      preferences.room_type === type
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 p-3 rounded text-sm">
              <strong>💡 Why we ask this:</strong> Room type affects privacy expectations and cost sharing arrangements.
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label>Smoking Preference *</Label>
              <select
                value={preferences.smoking_preference}
                onChange={(e) => updateField('smoking_preference', e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="non_smoker">Non-smoker</option>
                <option value="smoker">Smoker</option>
                <option value="occasional">Occasional smoker</option>
                <option value="no_preference">No preference</option>
              </select>
            </div>

            <div>
              <Label>Drinking Preference *</Label>
              <select
                value={preferences.drinking_preference}
                onChange={(e) => updateField('drinking_preference', e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="non_drinker">Non-drinker</option>
                <option value="social_drinker">Social drinker</option>
                <option value="regular_drinker">Regular drinker</option>
                <option value="no_preference">No preference</option>
              </select>
            </div>

            <div>
              <Label>Dietary Preference *</Label>
              <select
                value={preferences.dietary_preference}
                onChange={(e) => updateField('dietary_preference', e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="any">Any</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="non_vegetarian">Non-vegetarian</option>
                <option value="eggetarian">Eggetarian</option>
              </select>
            </div>

            <div>
              <Label>Sleep Schedule *</Label>
              <select
                value={preferences.sleep_schedule}
                onChange={(e) => updateField('sleep_schedule', e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="early_bird">Early bird (bed by 10 PM)</option>
                <option value="night_owl">Night owl (sleep after 12 AM)</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>

            <div className="bg-blue-50 p-3 rounded text-sm">
              <strong>💡 Why we ask this:</strong> Different sleep schedules can work if both are respectful! This helps avoid conflicts.
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <Label>Guest Policy *</Label>
              <select
                value={preferences.guest_policy}
                onChange={(e) => updateField('guest_policy', e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="never">Never</option>
                <option value="rarely">Rarely</option>
                <option value="occasionally">Occasionally</option>
                <option value="frequently">Frequently</option>
                <option value="no_preference">No preference</option>
              </select>
            </div>

            <div>
              <Label>Work Pattern *</Label>
              <select
                value={preferences.work_pattern}
                onChange={(e) => updateField('work_pattern', e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="wfh">Work from home (mostly)</option>
                <option value="office">Office (9-6)</option>
                <option value="student">Student (variable schedule)</option>
                <option value="freelance">Freelance</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="bg-blue-50 p-3 rounded text-sm">
              <strong>💡 Why we ask this:</strong> WFH affects home usage during work hours. Guest policy respects privacy expectations.
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-4">
            <div>
              <Label>Cleanliness Level *</Label>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-sm">Relaxed</span>
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => updateField('cleanliness_level', level)}
                    className={`w-10 h-10 rounded-full ${
                      preferences.cleanliness_level === level
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
                <span className="text-sm">Particular</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Current: {preferences.cleanliness_level} - {
                  preferences.cleanliness_level === 1 ? 'Very relaxed' :
                  preferences.cleanliness_level === 2 ? 'Somewhat relaxed' :
                  preferences.cleanliness_level === 3 ? 'Moderate' :
                  preferences.cleanliness_level === 4 ? 'Quite particular' :
                  'Very particular'
                }
              </p>
            </div>

            <div>
              <Label htmlFor="notes">Additional Notes (Optional)</Label>
              <textarea
                id="notes"
                value={preferences.additional_notes}
                onChange={(e) => updateField('additional_notes', e.target.value)}
                placeholder="Any deal-breakers, specific requirements, or things that are important to you..."
                className="w-full p-2 border rounded min-h-[100px]"
              />
            </div>

            <div className="bg-blue-50 p-3 rounded text-sm">
              <strong>💡 Why we ask this:</strong> Cleanliness is the #1 source of roommate conflicts. Be honest about your expectations!
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-3xl font-bold mb-2">Your Preferences</h1>
        <p className="text-gray-600 mb-6">Help us find compatible roommates by sharing your lifestyle preferences</p>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6">
          {STEPS.map((step, index) => (
            <div key={index} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                index <= currentStep ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {index < currentStep ? '✓' : step.icon}
              </div>
              {index < STEPS.length - 1 && (
                <div className={`w-full h-1 mx-2 ${
                  index < currentStep ? 'bg-blue-500' : 'bg-gray-200'
                }`} style={{ minWidth: '60px' }}></div>
              )}
            </div>
          ))}
        </div>

        {/* Step Title */}
        <div className="mb-4">
          <h2 className="text-2xl font-semibold">{STEPS[currentStep].title}</h2>
          <p className="text-gray-600">{STEPS[currentStep].description}</p>
        </div>

        {/* Form Card */}
        <Card>
          <CardContent className="pt-6">
            {renderStep()}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
          >
            Previous
          </Button>

          <div className="flex gap-3">
            {currentStep === STEPS.length - 1 ? (
              <Button onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : existingPreferences ? 'Update Preferences' : 'Save Preferences'}
              </Button>
            ) : (
              <Button onClick={handleNext}>
                Next
              </Button>
            )}
          </div>
        </div>

        {message && (
          <div className={`mt-4 p-3 rounded text-center ${
            message.includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message}
          </div>
        )}
      </div>
    </div>
  )
}
