'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useAuth } from '@/lib/auth-context'
import { collection, onSnapshot, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface ContentProgress {
    contentId: string
    contentType: 'movie' | 'episode'
    duration: number
    totalDuration: number
    percentage: number
    completed: boolean
    lastUpdated: Date
}

interface ProgressContextType {
    progress: Record<string, ContentProgress>
    loading: boolean
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined)

export function ProgressProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()
    const [progress, setProgress] = useState<Record<string, ContentProgress>>({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user || !db) {
            setProgress({})
            setLoading(false)
            return
        }

        setLoading(true)
        const q = query(collection(db, 'users', user.uid, 'progress'))

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newProgress: Record<string, ContentProgress> = {}
            snapshot.forEach((doc) => {
                const data = doc.data()
                newProgress[doc.id] = {
                    contentId: doc.id,
                    contentType: data.contentType,
                    duration: data.duration,
                    totalDuration: data.totalDuration,
                    percentage: data.percentage,
                    completed: data.completed,
                    lastUpdated: data.lastUpdated?.toDate() || new Date()
                }
            })
            setProgress(newProgress)
            setLoading(false)
        }, (error) => {
            console.error('Error fetching progress:', error)
            setLoading(false)
        })

        return () => unsubscribe()
    }, [user])

    return (
        <ProgressContext.Provider value={{ progress, loading }}>
            {children}
        </ProgressContext.Provider>
    )
}

export function useProgress() {
    const context = useContext(ProgressContext)
    if (context === undefined) {
        throw new Error('useProgress must be used within a ProgressProvider')
    }
    return context
}
