'use client'

import { useState, useEffect } from 'react'
import { getRankFromLevel } from '@/lib/gamification/levels'
import { ProfileBadge } from './ProfileBadge'
import { RankName } from '@/lib/gamification/types'

interface LevelUpModalProps {
    oldLevel: number
    newLevel: number
    oldRank: RankName
    newRank: RankName
    onClose: () => void
}

export function LevelUpModal({ oldLevel, newLevel, oldRank, newRank, onClose }: LevelUpModalProps) {
    const [isVisible, setIsVisible] = useState(false)
    const [showNewLevel, setShowNewLevel] = useState(false)
    const rankedUp = oldRank !== newRank
    const color = getRankFromLevel(newLevel).color

    useEffect(() => {
        // Entrance animation
        setTimeout(() => setIsVisible(true), 50)

        // Show new level after delay
        setTimeout(() => setShowNewLevel(true), 800)

        // Auto-close after 5 seconds
        const timer = setTimeout(() => {
            setIsVisible(false)
            setTimeout(onClose, 300)
        }, 5000)

        return () => clearTimeout(timer)
    }, [onClose])

    const handleClick = () => {
        setIsVisible(false)
        setTimeout(onClose, 300)
    }

    return (
        <div
            onClick={handleClick}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 10000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(0,0,0,0.8)',
                opacity: isVisible ? 1 : 0,
                transition: 'opacity 0.3s ease',
                cursor: 'pointer',
            }}
        >
            {/* Radial glow */}
            <div
                style={{
                    position: 'absolute',
                    width: '400px',
                    height: '400px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${color}40 0%, transparent 70%)`,
                    animation: 'pulse-glow 2s ease-in-out infinite',
                }}
            />

            {/* Content */}
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '24px',
                    transform: isVisible ? 'scale(1)' : 'scale(0.8)',
                    transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
            >
                {/* Title */}
                <div
                    style={{
                        fontSize: '24px',
                        fontWeight: 700,
                        color: color,
                        textTransform: 'uppercase',
                        letterSpacing: '4px',
                        animation: 'fade-in 0.5s ease',
                    }}
                >
                    {rankedUp ? 'RANK UP!' : 'LEVEL UP!'}
                </div>

                {/* Level transition */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '24px',
                    }}
                >
                    {/* Old level (fading out) */}
                    <div
                        style={{
                            opacity: showNewLevel ? 0.3 : 1,
                            transform: showNewLevel ? 'scale(0.8) translateX(-20px)' : 'scale(1)',
                            transition: 'all 0.5s ease',
                        }}
                    >
                        <ProfileBadge
                            level={oldLevel}
                            totalXp={0}
                            rank={oldRank}
                            size="large"
                            showProgress={false}
                        />
                    </div>

                    {/* Arrow */}
                    <div
                        style={{
                            fontSize: '32px',
                            color: color,
                            opacity: showNewLevel ? 1 : 0,
                            transform: showNewLevel ? 'translateX(0)' : 'translateX(-10px)',
                            transition: 'all 0.3s ease 0.3s',
                        }}
                    >
                        →
                    </div>

                    {/* New level (appearing) */}
                    <div
                        style={{
                            opacity: showNewLevel ? 1 : 0,
                            transform: showNewLevel ? 'scale(1.2)' : 'scale(0.5)',
                            transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s',
                        }}
                    >
                        <ProfileBadge
                            level={newLevel}
                            totalXp={0}
                            rank={newRank}
                            size="large"
                            showProgress={false}
                        />
                    </div>
                </div>

                {/* Level text */}
                <div
                    style={{
                        fontSize: '48px',
                        fontWeight: 800,
                        color: '#fff',
                        opacity: showNewLevel ? 1 : 0,
                        transform: showNewLevel ? 'translateY(0)' : 'translateY(20px)',
                        transition: 'all 0.5s ease 0.5s',
                    }}
                >
                    Level {newLevel}
                </div>

                {/* Rank up text */}
                {rankedUp && (
                    <div
                        style={{
                            padding: '8px 24px',
                            borderRadius: '8px',
                            background: `${color}20`,
                            border: `2px solid ${color}`,
                            fontSize: '18px',
                            fontWeight: 700,
                            color: color,
                            opacity: showNewLevel ? 1 : 0,
                            transform: showNewLevel ? 'translateY(0)' : 'translateY(20px)',
                            transition: 'all 0.5s ease 0.7s',
                        }}
                    >
                        {newRank} Rank Achieved!
                    </div>
                )}

                {/* Dismiss hint */}
                <div
                    style={{
                        fontSize: '12px',
                        color: 'rgba(255,255,255,0.4)',
                        marginTop: '16px',
                    }}
                >
                    Click anywhere to continue
                </div>
            </div>

            {/* Particles (simple CSS animation) */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
                {Array.from({ length: 20 }).map((_, i) => (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: color,
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            opacity: 0,
                            animation: `particle ${1 + Math.random()}s ease-out ${Math.random() * 0.5}s forwards`,
                        }}
                    />
                ))}
            </div>

            <style jsx global>{`
        @keyframes pulse-glow {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes particle {
          0% { opacity: 1; transform: scale(1) translateY(0); }
          100% { opacity: 0; transform: scale(0) translateY(-100px); }
        }
      `}</style>
        </div>
    )
}
