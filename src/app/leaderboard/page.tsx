'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getLeaderboard, LeaderboardEntry } from '@/lib/gamification'
import { ProfileBadge } from '@/components/gamification/ProfileBadge'
import { getRankFromLevel } from '@/lib/gamification/levels'

export default function LeaderboardPage() {
    const { user, userProfile, loading } = useAuth()
    const router = useRouter()
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
    const [isLoadingData, setIsLoadingData] = useState(true)

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login')
        }
    }, [user, loading, router])

    useEffect(() => {
        async function loadLeaderboard() {
            try {
                const data = await getLeaderboard() // Top All
                setLeaderboard(data)
            } catch (error) {
                console.error('Failed to load leaderboard', error)
            } finally {
                setIsLoadingData(false)
            }
        }
        loadLeaderboard()
    }, [])

    if (loading || !user) {
        return (
            <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-white/20 border-t-red-500 rounded-full animate-spin"></div>
                    <span className="text-gray-400">Loading...</span>
                </div>
            </div>
        )
    }

    // Get medal colors for top 3
    const getMedalStyle = (index: number) => {
        if (index === 0) return { bg: 'bg-gradient-to-r from-yellow-400 to-yellow-600', text: 'text-yellow-400', icon: '🥇' }
        if (index === 1) return { bg: 'bg-gradient-to-r from-gray-300 to-gray-400', text: 'text-gray-300', icon: '🥈' }
        if (index === 2) return { bg: 'bg-gradient-to-r from-amber-600 to-amber-800', text: 'text-amber-500', icon: '🥉' }
        return { bg: 'bg-white/10', text: 'text-gray-400', icon: '' }
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0a0a0f] via-[#0d0d15] to-[#0a0a0f] text-white">
            {/* Header with glassmorphism */}
            <div className="sticky top-0 z-50 backdrop-blur-xl bg-black/40 border-b border-white/5">
                <div className="max-w-6xl mx-auto px-6 py-4">
                    <Link href="/" className="text-red-500 hover:text-red-400 transition-colors inline-flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Home
                    </Link>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-8">
                {/* Title Section */}
                <div className="text-center mb-12">
                    <div className="flex items-center justify-center gap-4 mb-4">
                        <img src="/icons/logo.png" alt="KJ" className="h-12 w-auto" />
                        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                            Global Leaderboard
                        </h1>
                    </div>
                    <p className="text-gray-400 text-lg">Top watchers and achievement hunters compete for glory</p>
                </div>

                {isLoadingData ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                        <div className="w-16 h-16 border-4 border-white/20 border-t-red-500 rounded-full animate-spin"></div>
                        <span className="text-gray-400">Loading rankings...</span>
                    </div>
                ) : (
                    <>
                        {/* Top 3 Podium */}
                        {leaderboard.length >= 3 && (
                            <div className="grid grid-cols-3 gap-4 mb-12 max-w-3xl mx-auto">
                                {/* 2nd Place */}
                                <div className="order-1 pt-8">
                                    <div className="bg-gradient-to-b from-gray-400/20 to-gray-600/10 backdrop-blur-sm rounded-2xl p-6 border border-gray-400/30 text-center hover:scale-105 transition-transform">
                                        <div className="text-4xl mb-2">🥈</div>
                                        <ProfileBadge
                                            level={leaderboard[1].level}
                                            totalXp={leaderboard[1].totalXp}
                                            rank={leaderboard[1].rank}
                                            size="medium"
                                            showProgress={false}
                                        />
                                        <h3 className="font-bold mt-3 text-lg truncate">{leaderboard[1].displayName}</h3>
                                        {leaderboard[1].featuredTag && (
                                            <span className="text-xs text-gray-400 bg-white/5 px-2 py-1 rounded-full inline-block mt-2">
                                                {leaderboard[1].featuredTag}
                                            </span>
                                        )}
                                        <div className="text-gray-400 text-sm mt-2">
                                            {(leaderboard[1].watchTimeMinutes / 60).toFixed(1)} hrs
                                        </div>
                                    </div>
                                </div>

                                {/* 1st Place */}
                                <div className="order-2">
                                    <div className="bg-gradient-to-b from-yellow-400/20 to-yellow-600/10 backdrop-blur-sm rounded-2xl p-6 border border-yellow-400/30 text-center hover:scale-105 transition-transform relative">
                                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-5xl">👑</div>
                                        <div className="text-5xl mt-4 mb-2">🥇</div>
                                        <ProfileBadge
                                            level={leaderboard[0].level}
                                            totalXp={leaderboard[0].totalXp}
                                            rank={leaderboard[0].rank}
                                            size="large"
                                            showProgress={false}
                                        />
                                        <h3 className="font-bold mt-3 text-xl truncate">{leaderboard[0].displayName}</h3>
                                        {leaderboard[0].featuredTag && (
                                            <span className="text-xs text-yellow-400/80 bg-yellow-400/10 px-2 py-1 rounded-full inline-block mt-2">
                                                {leaderboard[0].featuredTag}
                                            </span>
                                        )}
                                        <div className="text-yellow-400/80 text-sm mt-2 font-medium">
                                            {(leaderboard[0].watchTimeMinutes / 60).toFixed(1)} hrs watched
                                        </div>
                                    </div>
                                </div>

                                {/* 3rd Place */}
                                <div className="order-3 pt-12">
                                    <div className="bg-gradient-to-b from-amber-600/20 to-amber-800/10 backdrop-blur-sm rounded-2xl p-6 border border-amber-600/30 text-center hover:scale-105 transition-transform">
                                        <div className="text-3xl mb-2">🥉</div>
                                        <ProfileBadge
                                            level={leaderboard[2].level}
                                            totalXp={leaderboard[2].totalXp}
                                            rank={leaderboard[2].rank}
                                            size="small"
                                            showProgress={false}
                                        />
                                        <h3 className="font-bold mt-3 truncate">{leaderboard[2].displayName}</h3>
                                        {leaderboard[2].featuredTag && (
                                            <span className="text-xs text-gray-400 bg-white/5 px-2 py-1 rounded-full inline-block mt-2">
                                                {leaderboard[2].featuredTag}
                                            </span>
                                        )}
                                        <div className="text-gray-400 text-sm mt-2">
                                            {(leaderboard[2].watchTimeMinutes / 60).toFixed(1)} hrs
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Full Rankings List */}
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10">
                            {/* Header */}
                            <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-sm font-medium text-gray-400 uppercase tracking-wider bg-white/5">
                                <div className="col-span-1 text-center">#</div>
                                <div className="col-span-6">Player</div>
                                <div className="col-span-3 text-center">Rank & Level</div>
                                <div className="col-span-2 text-right">Watch Time</div>
                            </div>

                            {/* Rows */}
                            <div className="divide-y divide-white/5">
                                {leaderboard.map((entry, index) => {
                                    const isCurrentUser = entry.uid === user.uid
                                    const medalStyle = getMedalStyle(index)
                                    const rankData = getRankFromLevel(entry.level)

                                    return (
                                        <div
                                            key={entry.uid}
                                            className={`grid grid-cols-12 gap-4 p-4 items-center transition-all duration-200 hover:bg-white/5 ${isCurrentUser
                                                    ? 'bg-red-500/10 border-l-4 border-red-500'
                                                    : index < 3
                                                        ? 'bg-gradient-to-r from-white/5 to-transparent'
                                                        : ''
                                                }`}
                                        >
                                            {/* Rank Number */}
                                            <div className="col-span-1 text-center">
                                                {index < 3 ? (
                                                    <span className="text-2xl">{medalStyle.icon}</span>
                                                ) : (
                                                    <span className="font-bold text-lg text-gray-500">{index + 1}</span>
                                                )}
                                            </div>

                                            {/* User Info with ProfileBadge */}
                                            <div className="col-span-6 flex items-center gap-4">
                                                <ProfileBadge
                                                    level={entry.level}
                                                    totalXp={entry.totalXp}
                                                    rank={entry.rank}
                                                    size="small"
                                                    showProgress={false}
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-medium flex items-center gap-2">
                                                        <span className="truncate">{entry.displayName}</span>
                                                        {isCurrentUser && (
                                                            <span className="shrink-0 text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                                                                You
                                                            </span>
                                                        )}
                                                    </div>
                                                    {entry.featuredTag && (
                                                        <div className="text-xs text-gray-400 mt-0.5 truncate">
                                                            🏷️ {entry.featuredTag}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Rank Badge */}
                                            <div className="col-span-3 text-center">
                                                <span
                                                    className="px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1"
                                                    style={{
                                                        backgroundColor: `${rankData.color}20`,
                                                        color: rankData.color,
                                                        border: `1px solid ${rankData.color}40`
                                                    }}
                                                >
                                                    {rankData.icon} {rankData.name}
                                                </span>
                                            </div>

                                            {/* Watch Time */}
                                            <div className="col-span-2 text-right">
                                                <span className="font-mono">
                                                    <span className="text-white font-bold text-lg">
                                                        {(entry.watchTimeMinutes / 60).toFixed(1)}
                                                    </span>
                                                    <span className="text-xs text-gray-500 ml-1">hrs</span>
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}

                                {leaderboard.length === 0 && (
                                    <div className="text-center py-16 text-gray-500">
                                        <div className="text-4xl mb-4">🏆</div>
                                        <p>No rankings available yet.</p>
                                        <p className="text-sm mt-2">Start watching to climb the leaderboard!</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
