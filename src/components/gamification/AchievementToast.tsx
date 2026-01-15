'use client'

import { useState, useEffect } from 'react'
import { GamificationNotification, AchievementRarity, TagRarity } from '@/lib/gamification/types'

interface AchievementToastProps {
    notification: GamificationNotification
    onClose: () => void
    duration?: number
}

const RARITY_COLORS: Record<AchievementRarity | TagRarity, string> = {
    common: '#9E9E9E',
    uncommon: '#4CAF50',
    rare: '#2196F3',
    epic: '#9C27B0',
    legendary: '#FF9800',
    mythic: '#FF00FF',
    secret: '#2C3E50',
    exclusive: '#FFD700',
    admin: '#E74C3C',
}

const RARITY_GLOW: Record<AchievementRarity | TagRarity, string> = {
    common: '0 0 10px rgba(158, 158, 158, 0.3)',
    uncommon: '0 0 15px rgba(76, 175, 80, 0.4)',
    rare: '0 0 20px rgba(33, 150, 243, 0.5)',
    epic: '0 0 25px rgba(156, 39, 176, 0.6)',
    legendary: '0 0 30px rgba(255, 152, 0, 0.7)',
    mythic: '0 0 35px rgba(255, 0, 255, 0.8), 0 0 50px rgba(255, 0, 255, 0.4)',
    secret: '0 0 20px rgba(44, 62, 80, 0.6)',
    exclusive: '0 0 30px rgba(255, 215, 0, 0.7)',
    admin: '0 0 25px rgba(231, 76, 60, 0.6)',
}

export function AchievementToast({ notification, onClose, duration = 5000 }: AchievementToastProps) {
    const [isVisible, setIsVisible] = useState(false)
    const [isExiting, setIsExiting] = useState(false)

    const rarity = notification.rarity || 'common'
    const color = RARITY_COLORS[rarity]
    const glow = RARITY_GLOW[rarity]

    useEffect(() => {
        // Entrance animation
        setTimeout(() => setIsVisible(true), 50)

        // Auto-dismiss
        const dismissTimer = setTimeout(() => {
            setIsExiting(true)
            setTimeout(onClose, 300)
        }, duration)

        return () => clearTimeout(dismissTimer)
    }, [duration, onClose])

    const handleClick = () => {
        setIsExiting(true)
        setTimeout(onClose, 300)
    }

    return (
        <div
            onClick={handleClick}
            style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: 9999,
                padding: '16px 24px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(20, 20, 30, 0.95), rgba(30, 30, 45, 0.95))',
                border: `2px solid ${color}`,
                boxShadow: glow,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                maxWidth: '400px',
                transform: isVisible && !isExiting ? 'translateX(0)' : 'translateX(120%)',
                opacity: isVisible && !isExiting ? 1 : 0,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
        >
            {/* Icon */}
            <div
                style={{
                    fontSize: '40px',
                    animation: rarity === 'mythic' || rarity === 'legendary' ? 'pulse 1s infinite' : undefined,
                }}
            >
                {notification.icon}
            </div>

            {/* Content */}
            <div style={{ flex: 1 }}>
                {/* Title */}
                <div
                    style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        color: color,
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        marginBottom: '4px',
                    }}
                >
                    {notification.title}
                </div>

                {/* Description */}
                <div
                    style={{
                        fontSize: '16px',
                        fontWeight: 500,
                        color: '#fff',
                    }}
                >
                    {notification.description}
                </div>

                {/* XP Amount */}
                {notification.xpAmount && (
                    <div
                        style={{
                            fontSize: '13px',
                            color: '#4CAF50',
                            marginTop: '4px',
                            fontWeight: 600,
                        }}
                    >
                        +{notification.xpAmount} XP
                    </div>
                )}

                {/* Rarity Badge */}
                <div
                    style={{
                        display: 'inline-block',
                        marginTop: '8px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: `${color}20`,
                        color: color,
                        fontSize: '11px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                    }}
                >
                    {rarity}
                </div>
            </div>

            {/* Close hint */}
            <div
                style={{
                    position: 'absolute',
                    bottom: '4px',
                    right: '8px',
                    fontSize: '10px',
                    color: 'rgba(255,255,255,0.3)',
                }}
            >
                Click to dismiss
            </div>

            {/* Keyframe animation for mythic/legendary */}
            <style jsx global>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
        </div>
    )
}

// Toast Container for multiple notifications
interface ToastContainerProps {
    notifications: GamificationNotification[]
    onDismiss: (id: string) => void
}

export function ToastContainer({ notifications, onDismiss }: ToastContainerProps) {
    return (
        <div
            style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
            }}
        >
            {notifications.map((notification, index) => (
                <div
                    key={notification.id}
                    style={{
                        transform: `translateY(${index * 10}px)`,
                        zIndex: 9999 - index,
                    }}
                >
                    <AchievementToast
                        notification={notification}
                        onClose={() => onDismiss(notification.id)}
                        duration={5000 + index * 500}
                    />
                </div>
            ))}
        </div>
    )
}
