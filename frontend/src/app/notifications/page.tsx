'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { notificationsApi } from '@/lib/api'
import { Navigation } from '@/components/layout/Navigation'
import { LoadingState } from '@/components/layout/LoadingState'
import { EmptyState } from '@/components/layout/EmptyState'
import { fadeIn, slideUp, staggerContainer, scaleIn } from '@/lib/animations'
import {
  Bell, Check, Trash2, CheckCircle2, Heart, MessageCircle, Users, AlertCircle, Clock
} from 'lucide-react'
import Link from 'next/link'

interface Notification {
  id: string
  type: string
  title: string
  body: string | null
  is_read: boolean
  read_at: string | null
  created_at: string
  action_url: string | null
}

const TYPE_CONFIG: Record<string, { label: string; icon: any; bgColor: string; textColor: string }> = {
  new_match: { label: 'New Match', icon: Heart, bgColor: 'bg-neutral-100 dark:bg-neutral-800', textColor: 'text-neutral-800 dark:text-neutral-200' },
  new_message: { label: 'New Message', icon: MessageCircle, bgColor: 'bg-neutral-100 dark:bg-neutral-800', textColor: 'text-neutral-850 dark:text-neutral-250' },
  connection_request: { label: 'Connection Request', icon: Users, bgColor: 'bg-black dark:bg-white', textColor: 'text-white dark:text-black' },
  system: { label: 'System', icon: Bell, bgColor: 'bg-neutral-100 dark:bg-neutral-800', textColor: 'text-neutral-500' }
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  useEffect(() => {
    loadNotifications()
  }, [filter])

  const loadNotifications = async () => {
    setLoading(true)
    try {
      const response = await notificationsApi.getNotifications({
        unread_only: filter === 'unread',
        limit: 50
      })
      setNotifications(response.notifications)
      setUnreadCount(response.unread_count)
    } catch (err) {
      console.error('Failed to load notifications:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await notificationsApi.markAsRead(notificationId)
      setNotifications(notifications.map(n =>
        n.id === notificationId ? { ...n, is_read: true } : n
      ))
      setUnreadCount(Math.max(0, unreadCount - 1))
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead()
      setNotifications(notifications.map(n => ({ ...n, is_read: true })))
      setUnreadCount(0)
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }

  const handleDelete = async (notificationId: string) => {
    try {
      await notificationsApi.deleteNotification(notificationId)
      setNotifications(notifications.filter(n => n.id !== notificationId))
      const deleted = notifications.find(n => n.id === notificationId)
      if (deleted && !deleted.is_read) {
        setUnreadCount(Math.max(0, unreadCount - 1))
      }
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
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
          <motion.div variants={slideUp}>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-black dark:text-white mb-2">
              Notifications
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Stay updated with your matches and messages
            </p>
          </motion.div>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white shadow-sm'
                : 'bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-2 ${
              filter === 'unread'
                ? 'bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white shadow-sm'
                : 'bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
          >
            Unread
            {unreadCount > 0 && (
              <Badge className="bg-red-500 text-white font-bold text-[10px] py-0.5">{unreadCount}</Badge>
            )}
          </button>

          <div className="ml-auto">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                onClick={handleMarkAllAsRead}
                className="gap-2 h-9 text-xs border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark all read
              </Button>
            )}
          </div>
        </motion.div>

        {/* Loading */}
        {loading && (
          <LoadingState message="Loading your notifications..." />
        )}

        {/* Notifications list */}
        {!loading && notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description={filter === 'unread'
              ? 'All caught up! Check back later for new updates.'
              : 'You\'ll see notifications here when you get matches, messages, or updates.'}
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {notifications.map((notification) => {
              const config = TYPE_CONFIG[notification.type] || TYPE_CONFIG.system
              const Icon = config.icon

              return (
                <motion.div key={notification.id} variants={scaleIn}>
                  <Card className={`border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md transition-all ${
                    !notification.is_read ? 'ring-1 ring-black dark:ring-white border-transparent' : ''
                  }`}>
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className={`w-12 h-12 rounded-xl ${config.bgColor} ${config.textColor} flex items-center justify-center flex-shrink-0 border border-neutral-200 dark:border-neutral-800`}>
                          <Icon className="w-5 h-5" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className={`font-bold text-base ${!notification.is_read ? 'text-black dark:text-white' : 'text-neutral-700 dark:text-neutral-350'}`}>
                              {notification.title}
                            </h3>
                            <Badge className="bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 text-[10px] font-medium py-0.5 border border-neutral-200 dark:border-neutral-750">
                              {config.label}
                            </Badge>
                            {!notification.is_read && (
                              <div className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white" />
                            )}
                          </div>
                          {notification.body && (
                            <p className="text-xs text-neutral-500 dark:text-neutral-450 mb-2 leading-relaxed">
                              {notification.body}
                            </p>
                          )}
                          <p className="text-[10px] text-neutral-400 flex items-center gap-1 font-bold">
                            <Clock className="w-3.5 h-3.5" />
                            {formatTime(notification.created_at)}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {notification.action_url ? (
                            <Link
                              href={notification.action_url}
                              onClick={() => {
                                if (!notification.is_read) {
                                  handleMarkAsRead(notification.id)
                                }
                              }}
                            >
                              <Button size="sm" variant="ghost" className="h-8 text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800">
                                View
                              </Button>
                            </Link>
                          ) : (
                            <div className="w-12" />
                          )}
                          {!notification.is_read && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleMarkAsRead(notification.id)}
                              title="Mark as read"
                              className="h-8 w-8 p-0 rounded-full border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(notification.id)}
                            title="Delete"
                            className="h-8 w-8 p-0 rounded-full text-red-650 hover:text-red-750 hover:bg-red-50 dark:hover:bg-red-950/20 border border-neutral-200 dark:border-neutral-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </main>
    </div>
  )
}
