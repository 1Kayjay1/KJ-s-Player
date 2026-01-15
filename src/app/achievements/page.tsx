'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    ALL_ACHIEVEMENTS,
    getAchievementsByCategory,
    ACHIEVEMENT_COUNTS,
    getGamificationProfile,
    getGamificationStats,
    GamificationProfile,
    GamificationStats,
    Achievement,
    AchievementRarity
} from '@/lib/gamification'

const RARITY_COLORS: Record<AchievementRarity, string> = {
    common: '#9E9E9E',
    uncommon: '#4CAF50',
    rare: '#2196F3',
    epic: '#9C27B0',
    legendary: '#FF9800',
    mythic: '#FF00FF',
    secret: '#2C3E50',
}

const RARITY_ORDER: AchievementRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'secret']

const CATEGORIES = [
    { id: 'all', name: 'All', icon: '🏆' },
    { id: 'getting_started', name: 'Getting Started', icon: '🎬' },
    { id: 'movie_milestones', name: 'Movie Milestones', icon: '🎥' },
    { id: 'tv_milestones', name: 'TV Milestones', icon: '📺' },
    { id: 'series_completionist', name: 'Completionist', icon: '✅' },
    { id: 'genre_explorer', name: 'Genre Explorer', icon: '🎭' },
    { id: 'marathon_master', name: 'Marathon', icon: '🏃' },
    { id: 'party_animal', name: 'Party', icon: '🎉' },
    { id: 'social_butterfly', name: 'Social', icon: '💬' },
    { id: 'time_traveler', name: 'Time', icon: '⏰' },
    { id: 'streak_keeper', name: 'Streaks', icon: '🔥' },
    { id: 'calendar_collector', name: 'Calendar', icon: '📅' },
    { id: 'decade_diver', name: 'Decades', icon: '📻' },
    { id: 'movie_easter_eggs', name: 'Easter Eggs', icon: '🥚' },
    { id: 'speed_demon', name: 'Speed', icon: '⚡' },
    { id: 'trending_tracker', name: 'Trending', icon: '📈' },
    { id: 'hidden_gems', name: 'Hidden Gems', icon: '💎' },
    { id: 'nostalgic', name: 'Nostalgia', icon: '🔁' },
    { id: 'secret', name: 'Secrets', icon: '❓' },
    { id: 'admin_granted', name: 'Special', icon: '⭐' },
]

export default function AchievementsPage() {
    const { user, userProfile, loading } = useAuth()
    const router = useRouter()
    const [gamificationProfile, setGamificationProfile] = useState<GamificationProfile | null>(null)
    const [stats, setStats] = useState<GamificationStats | null>(null)
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [selectedRarity, setSelectedRarity] = useState<AchievementRarity | 'all'>('all')
    const [showUnlocked, setShowUnlocked] = useState<'all' | 'unlocked' | 'locked'>('all')
    const [searchQuery, setSearchQuery] = useState('')

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login')
        }
    }, [user, loading, router])

    useEffect(() => {
        async function loadProfile() {
            if (user) {
                const profile = await getGamificationProfile(user.uid)
                const userStats = await getGamificationStats(user.uid)
                setGamificationProfile(profile)
                setStats(userStats)
            }
        }
        loadProfile()
    }, [user])

    if (loading || !user) {
        return (
            <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ color: '#fff', fontSize: '18px' }}>Loading...</div>
            </div>
        )
    }

    const unlockedAchievements = gamificationProfile?.unlockedAchievements || []
    const unlockedCount = unlockedAchievements.length
    const totalCount = ALL_ACHIEVEMENTS.length
    const progressPercent = Math.round((unlockedCount / totalCount) * 100)

    // Filter achievements
    let filteredAchievements = selectedCategory === 'all'
        ? ALL_ACHIEVEMENTS
        : getAchievementsByCategory(selectedCategory)

    if (selectedRarity !== 'all') {
        filteredAchievements = filteredAchievements.filter(a => a.rarity === selectedRarity)
    }

    if (showUnlocked === 'unlocked') {
        filteredAchievements = filteredAchievements.filter(a => unlockedAchievements.includes(a.id))
    } else if (showUnlocked === 'locked') {
        filteredAchievements = filteredAchievements.filter(a => !unlockedAchievements.includes(a.id))
    }

    if (searchQuery) {
        const query = searchQuery.toLowerCase()
        filteredAchievements = filteredAchievements.filter(a =>
            a.name.toLowerCase().includes(query) ||
            a.description.toLowerCase().includes(query)
        )
    }

    // Helper to calculate progress percentage
    const getProgress = (achievement: Achievement) => {
        if (unlockedAchievements.includes(achievement.id)) return 100

        const current = gamificationProfile?.achievementProgress?.[achievement.id] || 0
        const target = typeof achievement.requirement.value === 'number' ? achievement.requirement.value : 1

        if (target === 0) return 0
        return Math.min(100, Math.max(0, Math.round((current / target) * 100)))
    }

    // Helper to get unlock date
    const getUnlockDate = (id: string) => {
        // @ts-ignore - Timestamp handling
        const timestamp = gamificationProfile?.achievementsUnlockedAt?.[id]
        if (!timestamp) return null
        // Handle Firestore Timestamp (seconds) or Date object
        if (timestamp.seconds) return new Date(timestamp.seconds * 1000)
        return new Date(timestamp)
    }

    // Sort logic
    filteredAchievements = [...filteredAchievements].sort((a, b) => {
        const aUnlocked = unlockedAchievements.includes(a.id)
        const bUnlocked = unlockedAchievements.includes(b.id)

        const aDate = getUnlockDate(a.id)
        const bDate = getUnlockDate(b.id)

        const now = Date.now()
        const sevenDays = 7 * 24 * 60 * 60 * 1000

        // Recent: Unlocked within last 7 days
        // If date is missing but unlocked, assume old (bottom) to be safe, or maybe top? 
        // Let's assume missing date = old for now to avoid cluttering top.
        const aIsRecent = aUnlocked && aDate && (now - aDate.getTime() < sevenDays)
        const bIsRecent = bUnlocked && bDate && (now - bDate.getTime() < sevenDays)

        // Old: Unlocked > 7 days ago (or missing date)
        const aIsOld = aUnlocked && (!aIsRecent)
        const bIsOld = bUnlocked && (!bIsRecent)

        // 1. Recent Completed (Top Priority)
        if (aIsRecent && !bIsRecent) return -1
        if (!aIsRecent && bIsRecent) return 1

        // 2. Old Completed (Lowest Priority)
        if (aIsOld && !bIsOld) return 1
        if (!aIsOld && bIsOld) return -1

        // 3. Sort by Progress (Descending)
        const aProgress = getProgress(a)
        const bProgress = getProgress(b)

        if (aProgress !== bProgress) return bProgress - aProgress

        // 4. Tie-breaker: Rarity
        return RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)
    })

    return (
        <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#fff', padding: '24px' }}>
            {/* Header */}
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                <Link href="/" style={{ color: userProfile?.accentColor || '#007bff', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    ← Back to Home
                </Link>

                <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>🏆 Achievements</h1>
                <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>
                    Track your progress and unlock rewards
                </p>

                {/* Progress Overview */}
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '16px',
                    padding: '24px',
                    marginBottom: '24px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '24px'
                }}>
                    {/* Total Progress */}
                    <div>
                        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>Total Progress</div>
                        <div style={{ fontSize: '32px', fontWeight: 700 }}>{unlockedCount} / {totalCount}</div>
                        <div style={{
                            height: '8px',
                            background: 'rgba(255,255,255,0.1)',
                            borderRadius: '4px',
                            marginTop: '8px',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                width: `${progressPercent}%`,
                                height: '100%',
                                background: `linear-gradient(90deg, ${userProfile?.accentColor || '#007bff'}, ${RARITY_COLORS.legendary})`,
                                borderRadius: '4px',
                                transition: 'width 0.5s ease'
                            }} />
                        </div>
                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>{progressPercent}% Complete</div>
                    </div>

                    {/* Rarity Breakdown */}
                    {RARITY_ORDER.slice(0, 6).map(rarity => {
                        const count = ALL_ACHIEVEMENTS.filter(a => a.rarity === rarity).length
                        const unlocked = ALL_ACHIEVEMENTS.filter(a => a.rarity === rarity && unlockedAchievements.includes(a.id)).length
                        return (
                            <div key={rarity}>
                                <div style={{ fontSize: '14px', color: RARITY_COLORS[rarity], marginBottom: '4px', textTransform: 'capitalize' }}>{rarity}</div>
                                <div style={{ fontSize: '24px', fontWeight: 600 }}>{unlocked} / {count}</div>
                            </div>
                        )
                    })}
                </div>

                {/* Filters */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '24px',
                    alignItems: 'center'
                }}>
                    {/* Search */}
                    <input
                        type="text"
                        placeholder="Search achievements..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.2)',
                            background: 'rgba(255,255,255,0.05)',
                            color: '#fff',
                            fontSize: '14px',
                            minWidth: '200px'
                        }}
                    />

                    {/* Status Filter */}
                    <select
                        value={showUnlocked}
                        onChange={(e) => setShowUnlocked(e.target.value as any)}
                        style={{
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.2)',
                            background: 'rgba(255,255,255,0.05)',
                            color: '#fff',
                            fontSize: '14px'
                        }}
                    >
                        <option value="all">All Status</option>
                        <option value="unlocked">Unlocked</option>
                        <option value="locked">Locked</option>
                    </select>

                    {/* Rarity Filter */}
                    <select
                        value={selectedRarity}
                        onChange={(e) => setSelectedRarity(e.target.value as any)}
                        style={{
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.2)',
                            background: 'rgba(255,255,255,0.05)',
                            color: '#fff',
                            fontSize: '14px'
                        }}
                    >
                        <option value="all">All Rarities</option>
                        {RARITY_ORDER.map(rarity => (
                            <option key={rarity} value={rarity}>{rarity.charAt(0).toUpperCase() + rarity.slice(1)}</option>
                        ))}
                    </select>
                </div>

                {/* Category Tabs */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '24px',
                    paddingBottom: '16px',
                    borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}>
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '20px',
                                border: 'none',
                                background: selectedCategory === cat.id
                                    ? (userProfile?.accentColor || '#007bff')
                                    : 'rgba(255,255,255,0.1)',
                                color: '#fff',
                                fontSize: '13px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                        </button>
                    ))}
                </div>

                {/* Results Count */}
                <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', marginBottom: '16px' }}>
                    Showing {filteredAchievements.length} achievements
                </div>

                {/* Achievement Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '16px'
                }}>
                    {filteredAchievements.map(achievement => (
                        <AchievementCard
                            key={achievement.id}
                            achievement={achievement}
                            unlocked={unlockedAchievements.includes(achievement.id)}
                            progress={getProgress(achievement)}
                            unlockDate={getUnlockDate(achievement.id)}
                        />
                    ))}
                </div>

                {filteredAchievements.length === 0 && (
                    <div style={{
                        textAlign: 'center',
                        padding: '48px',
                        color: 'rgba(255,255,255,0.5)'
                    }}>
                        No achievements found matching your filters
                    </div>
                )}
            </div>
        </div>
    )
}

interface AchievementCardProps {
    achievement: Achievement
    unlocked: boolean
    progress: number
    unlockDate: Date | null
}

function AchievementCard({ achievement, unlocked, progress, unlockDate }: AchievementCardProps) {
    const color = RARITY_COLORS[achievement.rarity]
    const isSecret = achievement.isSecret && !unlocked

    return (
        <div style={{
            background: unlocked
                ? `linear-gradient(135deg, ${color}15, transparent)`
                : 'rgba(255,255,255,0.03)',
            border: `1px solid ${unlocked ? color : 'rgba(255,255,255,0.1)'}`,
            borderRadius: '12px',
            padding: '20px',
            position: 'relative',
            opacity: unlocked ? 1 : 0.7,
            transition: 'all 0.2s ease',
        }}>
            {/* Unlocked Badge */}
            {unlocked && (
                <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    background: color,
                    borderRadius: '50%',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px'
                }}>
                    ✓
                </div>
            )}

            {/* Icon */}
            <div style={{
                fontSize: '48px',
                marginBottom: '12px',
                filter: unlocked ? 'none' : 'grayscale(1)',
                opacity: unlocked ? 1 : 0.5
            }}>
                {isSecret ? '❓' : achievement.icon}
            </div>

            {/* Name */}
            <div style={{
                fontSize: '16px',
                fontWeight: 600,
                marginBottom: '4px',
                color: unlocked ? '#fff' : 'rgba(255,255,255,0.7)'
            }}>
                {isSecret ? '???' : achievement.name}
            </div>

            {/* Description */}
            <div style={{
                fontSize: '13px',
                color: 'rgba(255,255,255,0.5)',
                marginBottom: '12px',
                minHeight: '36px'
            }}>
                {isSecret ? 'Complete to reveal' : (unlocked && achievement.revealedDescription) || achievement.description}
            </div>

            {/* Rarity & XP */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    color: color,
                    fontWeight: 600
                }}>
                    {achievement.rarity}
                </span>
                <span style={{
                    fontSize: '12px',
                    color: '#4CAF50',
                    fontWeight: 600
                }}>
                    +{achievement.xpReward} XP
                </span>
            </div>

            {/* Progress bar */}
            {!unlocked && (
                <div style={{ marginTop: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>Progress</span>
                        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)' }}>{progress}%</span>
                    </div>
                    <div style={{
                        height: '4px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '2px',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            width: `${progress}%`,
                            height: '100%',
                            background: progress > 0 ? color : 'transparent',
                            borderRadius: '2px',
                            transition: 'width 0.5s ease'
                        }} />
                    </div>
                </div>
            )}

            {/* Unlock Date */}
            {unlocked && unlockDate && (
                <div style={{
                    marginTop: '12px',
                    fontSize: '10px',
                    color: 'rgba(255,255,255,0.4)',
                    textAlign: 'right'
                }}>
                    Unlocked {unlockDate.toLocaleDateString()}
                </div>
            )}
        </div>
    )
}
