'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useAuth } from '@/lib/auth-context'
import { doc, onSnapshot, collection, query, where, orderBy, limit, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { GamificationNotification } from '@/lib/gamification/types'
import NotificationToast from '@/components/NotificationToast'

interface NotificationContextType {
    notifications: GamificationNotification[]
    dismissNotification: (id: string) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()
    const [notifications, setNotifications] = useState<GamificationNotification[]>([])
    const [queue, setQueue] = useState<GamificationNotification[]>([])
    const [currentNotification, setCurrentNotification] = useState<GamificationNotification | null>(null)

    // Listen for new notifications
    useEffect(() => {
        if (!user || !db) return

        // Listen to the user's notifications subcollection
        // We only want unseen notifications
        const q = query(
            collection(db, 'users', user.uid, 'gamification', 'profile', 'notifications'),
            where('seen', '==', false),
            orderBy('timestamp', 'asc')
        )

        const unsubscribe = onSnapshot(q, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const data = change.doc.data()
                    const newNotif: GamificationNotification = {
                        id: change.doc.id,
                        type: data.type,
                        title: data.title,
                        description: data.description,
                        icon: data.icon,
                        rarity: data.rarity,
                        xpAmount: data.xpAmount,
                        timestamp: data.timestamp.toDate(),
                        seen: data.seen
                    }

                    // Add to queue if not already processed (local check)
                    setQueue(prev => {
                        if (prev.some(n => n.id === newNotif.id)) return prev
                        return [...prev, newNotif]
                    })
                }
            })
        })

        return () => unsubscribe()
    }, [user])

    // Process queue
    useEffect(() => {
        if (!currentNotification && queue.length > 0) {
            const next = queue[0]
            setCurrentNotification(next)
            setQueue(prev => prev.slice(1))
        }
    }, [queue, currentNotification])

    const dismissNotification = async (id: string) => {
        setCurrentNotification(null)

        // Mark as seen in Firestore
        if (user && db) {
            try {
                const notifRef = doc(db, 'users', user.uid, 'gamification', 'profile', 'notifications', id)
                await updateDoc(notifRef, { seen: true })
            } catch (err) {
                console.error('Error dismissing notification:', err)
            }
        }
    }

    return (
        <NotificationContext.Provider value={{ notifications: queue, dismissNotification }}>
            {children}
            {currentNotification && (
                <NotificationToast
                    key={currentNotification.id}
                    notification={currentNotification}
                    onClose={() => dismissNotification(currentNotification.id)}
                />
            )}
        </NotificationContext.Provider>
    )
}

export function useNotifications() {
    const context = useContext(NotificationContext)
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider')
    }
    return context
}
