'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { discoveryApi } from '@/lib/api'
import Link from 'next/link'

interface Shortlist {
  user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
  }
  shortlisted_at: string
}

export default function ShortlistsPage() {
  const [shortlists, setShortlists] = useState<Shortlist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadShortlists()
  }, [])

  const loadShortlists = async () => {
    try {
      setLoading(true)
      const response = await discoveryApi.getMyShortlists()
      setShortlists(response.shortlists)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load shortlists')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">My Shortlists</h1>
            <p className="text-gray-600">People you've saved for later</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b">
            <Link href="/connections">
              <button className="px-4 py-2 text-gray-600 hover:text-gray-800">
                Connections
              </button>
            </Link>
            <Link href="/connections/shortlists">
              <button className="px-4 py-2 border-b-2 border-blue-500 text-blue-600 font-semibold">
                Shortlists ({shortlists.length})
              </button>
            </Link>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading shortlists...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && shortlists.length === 0 && !error && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">⭐</div>
              <h3 className="text-xl font-semibold mb-2">No shortlists yet</h3>
              <p className="text-gray-600 mb-4">
                Save people you're interested in to view them later
              </p>
              <Link href="/discover">
                <Button>Discover People</Button>
              </Link>
            </div>
          )}

          {/* Shortlists list */}
          {!loading && shortlists.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shortlists.map((item) => (
                <Card key={item.user.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Profile Image */}
                      {item.user.profile_image_url ? (
                        <img
                          src={item.user.profile_image_url}
                          alt={item.user.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-2xl">👤</span>
                        </div>
                      )}

                      {/* User Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{item.user.name}</h3>
                        {item.user.bio && (
                          <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                            {item.user.bio}
                          </p>
                        )}
                        <p className="text-xs text-gray-400">
                          Saved {new Date(item.shortlisted_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                      <Link href={`/discover/${item.user.id}`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full">
                          View Profile
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
