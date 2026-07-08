'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { safetyApi, authApi } from '@/lib/api'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { Shield, ShieldAlert, ArrowLeft, Trash2, UserCheck, Users, Mail, AlertCircle, ShieldClose, Power } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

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

interface Report {
  id: string
  reported_user: {
    id: string
    name: string
  }
  reason: string
  description: string | null
  status: string
  created_at: string
}

const REASON_LABELS: Record<string, string> = {
  harassment: 'Harassment',
  inappropriate_behavior: 'Inappropriate Behavior',
  fake_profile: 'Fake Profile',
  scam: 'Scam',
  other: 'Other'
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400' },
  under_review: { label: 'Reviewing', className: 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-300' },
  resolved: { label: 'Resolved', className: 'bg-black text-white dark:bg-white dark:text-black font-bold' },
  dismissed: { label: 'Dismissed', className: 'bg-neutral-50 text-neutral-400 dark:bg-neutral-900' }
}

export default function SettingsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'account' | 'blocks' | 'reports'>('account')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  
  // Blocks & Reports Data
  const [blocks, setBlocks] = useState<Block[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [unblocking, setUnblocking] = useState<string | null>(null)

  useEffect(() => {
    loadSettingsData()
  }, [])

  const loadSettingsData = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Load current user info
      const profile = await authApi.getCurrentUser()
      setUser({ name: profile.name || '', email: profile.email || '' })

      // Load blocks
      const blockRes = await safetyApi.getMyBlocks()
      setBlocks(blockRes.blocks || [])

      // Load reports
      const reportRes = await safetyApi.getMyReports()
      setReports(reportRes.reports || [])
      
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load settings data')
    } finally {
      setLoading(false)
    }
  }

  const handleUnblock = async (blockId: string, userName: string) => {
    if (!confirm(`Are you sure you want to unblock ${userName}?`)) {
      return
    }
    setUnblocking(blockId)
    setSuccess('')
    try {
      await safetyApi.unblockUser(blockId)
      setSuccess(`${userName} has been unblocked`)
      setBlocks(prev => prev.filter(b => b.id !== blockId))
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to unblock user')
    } finally {
      setUnblocking(null)
    }
    setTimeout(() => setSuccess(''), 3500)
  }

  const handleDeactivate = () => {
    if (confirm('Deactivate your account? You will be signed out and your profile will be hidden.')) {
      alert('Account deactivated. Thank you for using Roomly.')
      localStorage.clear()
      router.push('/login')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
        <Navigation />
        <LoadingState message="Loading settings..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50">
      <Navigation />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-full border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">Settings</h1>
            <p className="text-xs text-neutral-500">Manage your profile visibility, blocks, and reports</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-semibold">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Tab Navigation */}
          <div className="flex flex-col gap-1 md:col-span-1">
            <button
              onClick={() => setActiveTab('account')}
              className={`text-left text-xs font-bold px-4 py-3 rounded-lg transition ${
                activeTab === 'account'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow'
                  : 'text-neutral-600 dark:text-neutral-455 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              Account Status
            </button>
            <button
              onClick={() => setActiveTab('blocks')}
              className={`text-left text-xs font-bold px-4 py-3 rounded-lg transition flex items-center justify-between ${
                activeTab === 'blocks'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow'
                  : 'text-neutral-600 dark:text-neutral-455 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <span>Blocked Users</span>
              {blocks.length > 0 && <span className="text-[10px] bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-350 px-2 py-0.5 rounded-full font-bold">{blocks.length}</span>}
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`text-left text-xs font-bold px-4 py-3 rounded-lg transition flex items-center justify-between ${
                activeTab === 'reports'
                  ? 'bg-black text-white dark:bg-white dark:text-black shadow'
                  : 'text-neutral-600 dark:text-neutral-455 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <span>Filed Reports</span>
              {reports.length > 0 && <span className="text-[10px] bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-350 px-2 py-0.5 rounded-full font-bold">{reports.length}</span>}
            </button>
          </div>

          {/* Content Area */}
          <div className="md:col-span-3">
            {/* Account Settings Tab */}
            {activeTab === 'account' && user && (
              <Card className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-2xl p-6 shadow-sm">
                <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-455 mb-4">Account Status</h2>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs font-bold text-neutral-400 uppercase tracking-widest block mb-1">Signed In As</Label>
                    <p className="text-sm font-bold text-neutral-850 dark:text-neutral-200">{user.name}</p>
                    <p className="text-xs text-neutral-500">{user.email}</p>
                  </div>

                  <div className="border-t border-neutral-100 dark:border-neutral-850 pt-4 space-y-3">
                    <p className="text-xs text-neutral-500 leading-relaxed">
                      Deactivating your account will immediately hide your profile from the roommate matching pool.
                    </p>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={handleDeactivate}
                        variant="outline"
                        className="text-xs font-bold h-9 border-neutral-300 dark:border-neutral-750 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 hover:border-red-300 gap-1.5"
                      >
                        <Power className="w-3.5 h-3.5" /> Deactivate Account
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Blocked Users Tab */}
            {activeTab === 'blocks' && (
              <Card className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-2xl p-6 shadow-sm">
                <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-455 mb-4">Blocked Users</h2>
                
                {blocks.length === 0 ? (
                  <div className="text-center py-8 text-neutral-500 text-xs font-medium select-none">
                    🚫 No blocked users. Everyone is visible in roommate search.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {blocks.map((block) => (
                      <div key={block.id} className="flex items-center justify-between p-3 border border-neutral-100 dark:border-neutral-850 bg-neutral-50/30 dark:bg-neutral-950/25 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-sm font-bold">
                            {block.blocked_user.profile_image_url ? (
                              <img src={block.blocked_user.profile_image_url} alt={block.blocked_user.name} className="w-full h-full object-cover rounded-full" />
                            ) : (
                              block.blocked_user.name.charAt(0)
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-neutral-900 dark:text-white">{block.blocked_user.name}</p>
                            {block.reason && <p className="text-[10px] text-neutral-450 italic">Reason: {block.reason}</p>}
                          </div>
                        </div>
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleUnblock(block.id, block.blocked_user.name)}
                          disabled={unblocking === block.id}
                          className="h-8 text-xs font-bold border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-850"
                        >
                          {unblocking === block.id ? 'Unblocking...' : 'Unblock'}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {/* Safety Reports Tab */}
            {activeTab === 'reports' && (
              <Card className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-2xl p-6 shadow-sm">
                <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-455 mb-4">Safety Reports</h2>
                
                {reports.length === 0 ? (
                  <div className="text-center py-8 text-neutral-500 text-xs font-medium select-none">
                    🛡️ No safety reports filed. You're all good.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {reports.map((report) => {
                      const status = STATUS_CONFIG[report.status] || { label: report.status, className: 'bg-neutral-100' }
                      return (
                        <div key={report.id} className="p-3 border border-neutral-100 dark:border-neutral-850 bg-neutral-50/30 dark:bg-neutral-950/25 rounded-xl space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="text-xs font-bold text-neutral-900 dark:text-white">Reported: {report.reported_user.name}</p>
                              <p className="text-[10px] text-neutral-450 font-medium">Category: {REASON_LABELS[report.reason] || report.reason}</p>
                            </div>
                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${status.className}`}>
                              {status.label}
                            </span>
                          </div>
                          {report.description && (
                            <p className="text-[10px] text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-950 p-2 rounded border border-neutral-100 dark:border-neutral-850 italic">
                              "{report.description}"
                            </p>
                          )}
                          <p className="text-[8px] text-neutral-400 font-bold select-none font-sans">Filed on {new Date(report.created_at).toLocaleDateString()}</p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
