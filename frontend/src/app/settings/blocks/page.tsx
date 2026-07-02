'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { safetyApi } from '@/lib/api'
import Link from 'next/link'

interface Block {
  id: string
  blocked_user: {
    id: string
    name: string
    bio: string | null
    profile_image_url: string | null
  }
  reason: string | null
  created_at: string
}

export default function BlockedUsersPage() {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [unblocking, setUnblocking] = useState<string | null>(null)

  useEffect(() => {
    loadBlocks()
  }, [])

  const loadBlocks = async () => {
    try {
      setLoading(true)
      const response = await safetyApi.getMyBlocks()
      setBlocks(response.blocks)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load blocked users')
    } finally {
      setLoading(false)
    }
  }

  const handleUnblock = async (blockId: string, userName: string) => {
    if (!confirm(`Are you sure you want to unblock ${userName}?`)) {
      return
    }

    setUnblocking(blockId)
    setSuccessMessage('')

    try {
      await safetyApi.unblockUser(blockId)
      setSuccessMessage('User unblocked successfully')
      setBlocks(blocks.filter(b => b.id !== blockId))
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to unblock user')
    } finally {
      setUnblocking(null)
    }

    setTimeout(() => setSuccessMessage(''), 3000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Blocked Users</h1>
            <p className="text-gray-600">Manage users you've blocked from appearing in your search results</p>
          </div>

          {/* Info Alert */}
          <Alert className="mb-6">
            <AlertDescription>
              Blocked users won't appear in your discovery, search results, or be able to send you connection requests.
            </AlertDescription>
          </Alert>

          {/* Success message */}
          {successMessage && (
            <div className="mb-4 p-4 bg-green-100 text-green-700 rounded">
              {successMessage}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading blocked users...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && blocks.length === 0 && !error && (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="text-6xl mb-4">🛡️</div>
                <h3 className="text-xl font-semibold mb-2">No blocked users</h3>
                <p className="text-gray-600 mb-4">
                  You haven't blocked anyone yet
                </p>
                <Link href="/discover">
                  <Button>Discover People</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Blocks list */}
          {!loading && blocks.length > 0 && (
            <div className="space-y-4">
              {blocks.map((block) => (
                <Card key={block.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Profile Image */}
                      {block.blocked_user.profile_image_url ? (
                        <img
                          src={block.blocked_user.profile_image_url}
                          alt={block.blocked_user.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-2xl">👤</span>
                        </div>
                      )}

                      {/* User Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{block.blocked_user.name}</h3>
                        {block.reason && (
                          <p className="text-sm text-gray-600 mt-1">
                            Reason: {block.reason.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-2">
                          Blocked {new Date(block.created_at).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Unblock Button */}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnblock(block.id, block.blocked_user.name)}
                        disabled={unblocking === block.id}
                      >
                        {unblocking === block.id ? 'Unblocking...' : 'Unblock'}
                      </Button>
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
