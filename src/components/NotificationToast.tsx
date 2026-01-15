'use client'

import { useEffect, useState } from 'react'
import { GamificationNotification } from '@/lib/gamification/types'

interface NotificationToastProps {
    notification: GamificationNotification
    onClose: () => void
}

export default function NotificationToast({ notification, onClose }: NotificationToastProps) {
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        // Trigger enter animation
        const timer = setTimeout(() => setIsVisible(true), 10)
        return () => clearTimeout(timer)
    }, [])

    useEffect(() => {
        // Auto close after 5 seconds
        const timer = setTimeout(() => {
            setIsVisible(false)
            // Wait for exit animation
            setTimeout(onClose, 300)
        }, 5000)
        return () => clearTimeout(timer)
    }, [onClose])

    const getColors = () => {
        switch (notification.type) {
            case 'achievement':
                return { bg: 'bg-gradient-to-r from-yellow-600/90 to-yellow-900/90', border: 'border-yellow-500/50' }
            case 'level_up':
                return { bg: 'bg-gradient-to-r from-purple-600/90 to-purple-900/90', border: 'border-purple-500/50' }
            case 'rank_up':
                return { bg: 'bg-gradient-to-r from-blue-600/90 to-blue-900/90', border: 'border-blue-500/50' }
            case 'tag_earned':
                return { bg: 'bg-gradient-to-r from-green-600/90 to-green-900/90', border: 'border-green-500/50' }
            default:
                return { bg: 'bg-gray-800/90', border: 'border-gray-700' }
        }
    }

    const colors = getColors()

    return (
        <div
            className={`fixed top-4 right-4 z-[100] max-w-sm w-full transform transition-all duration-300 ease-out ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                }`}
        >
            <div className={`${colors.bg} backdrop-blur-md border ${colors.border} rounded-xl shadow-2xl p-4 flex items-start gap-4`}>
                <div className="text-3xl animate-bounce">
                    {notification.icon}
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-1">
                        {notification.title}
                    </h4>
                    <p className="text-white/90 text-sm leading-snug">
                        {notification.description}
                    </p>
                    {notification.xpAmount && (
                        <div className="mt-2 text-xs font-bold text-white/80 bg-white/20 inline-block px-2 py-0.5 rounded-full">
                            +{notification.xpAmount} XP
                        </div>
                    )}
                </div>
                <button
                    onClick={() => {
                        setIsVisible(false)
                        setTimeout(onClose, 300)
                    }}
                    className="text-white/50 hover:text-white transition-colors"
                >
                    ✕
                </button>
            </div>
        </div>
    )
}
