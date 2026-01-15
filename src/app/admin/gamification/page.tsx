'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import {
    getGamificationProfile,
    getGamificationStats,
    adminGrantAchievement,
    adminRevokeAchievement,
    adminGrantTag,
    adminSetXP,
    adminSetLevel,
    grantTag,
    removeTag,
    adminSetCustomRank,
    ALL_ACHIEVEMENTS,
    ALL_TAGS,
    GamificationProfile,
    GamificationStats,
    getAchievementById,
    getTagById,
    getRankFromLevel
} from '@/lib/gamification'
import { ProfileBadge } from '@/components/gamification'
import AdminNavbar from '@/components/AdminNavbar'

interface UserData {
    uid: string
    email: string
    displayName?: string
    role?: string
}

export default function AdminGamificationPage() {
    const { user, userProfile, loading } = useAuth()
    const router = useRouter()
    const [users, setUsers] = useState<UserData[]>([])
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null)
    const [userGamification, setUserGamification] = useState<GamificationProfile | null>(null)
    const [userStats, setUserStats] = useState<GamificationStats | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [loadingUsers, setLoadingUsers] = useState(true)
    const [activeTab, setActiveTab] = useState<'achievements' | 'tags' | 'xp'>('achievements')
    const [message, setMessage] = useState('')

    // Check access
    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push('/login')
            } else if (userProfile?.role !== 'dev' && userProfile?.role !== 'admin') {
                router.push('/')
            }
        }
    }, [user, userProfile, loading, router])

    // Load users
    useEffect(() => {
        async function loadUsers() {
            if (!db) return
            try {
                const usersRef = collection(db, 'users')
                const snapshot = await getDocs(usersRef)
                const usersData = snapshot.docs.map(doc => ({
                    uid: doc.id,
                    ...doc.data()
                } as UserData))
                setUsers(usersData)
            } catch (error) {
                console.error('Error loading users:', error)
            } finally {
                setLoadingUsers(false)
            }
        }
        loadUsers()
    }, [])

    // Load selected user's gamification data
    useEffect(() => {
        async function loadUserGamification() {
            if (!selectedUser) return
            const profile = await getGamificationProfile(selectedUser.uid)
            const stats = await getGamificationStats(selectedUser.uid)
            setUserGamification(profile)
            setUserStats(stats)
        }
        loadUserGamification()
    }, [selectedUser])

    if (loading || !user || (userProfile?.role !== 'dev' && userProfile?.role !== 'admin')) {
        return (
            <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ color: '#fff' }}>Loading...</div>
            </div>
        )
    }

    const filteredUsers = users.filter(u =>
        u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.uid.toLowerCase().includes(searchQuery.toLowerCase())
    )

    async function handleGrantAchievement(achievementId: string) {
        if (!selectedUser || !user) return
        try {
            await adminGrantAchievement(user.uid, selectedUser.uid, achievementId)
            setMessage(`Achievement granted!`)
            // Reload
            const profile = await getGamificationProfile(selectedUser.uid)
            setUserGamification(profile)
        } catch (error) {
            setMessage(`Error: ${error}`)
        }
    }

    async function handleRevokeAchievement(achievementId: string) {
        if (!selectedUser || !user) return
        try {
            await adminRevokeAchievement(user.uid, selectedUser.uid, achievementId)
            setMessage(`Achievement revoked!`)
            const profile = await getGamificationProfile(selectedUser.uid)
            setUserGamification(profile)
        } catch (error) {
            setMessage(`Error: ${error}`)
        }
    }

    async function handleGrantTag(tagId: string) {
        if (!selectedUser || !user) return
        try {
            await adminGrantTag(user.uid, selectedUser.uid, tagId)
            setMessage(`Tag granted!`)
            const profile = await getGamificationProfile(selectedUser.uid)
            setUserGamification(profile)
        } catch (error) {
            setMessage(`Error: ${error}`)
        }
    }

    async function handleRemoveTag(tagId: string) {
        if (!selectedUser) return
        try {
            await removeTag(selectedUser.uid, tagId)
            setMessage(`Tag removed!`)
            const profile = await getGamificationProfile(selectedUser.uid)
            setUserGamification(profile)
        } catch (error) {
            setMessage(`Error: ${error}`)
        }
    }

    async function handleSetXP(xp: number) {
        if (!selectedUser || !user) return
        try {
            await adminSetXP(user.uid, selectedUser.uid, xp)
            setMessage(`XP set to ${xp}!`)
            const profile = await getGamificationProfile(selectedUser.uid)
            setUserGamification(profile)
        } catch (error) {
            setMessage(`Error: ${error}`)
        }
    }

    async function handleSetLevel(level: number) {
        if (!selectedUser || !user) return
        try {
            await adminSetLevel(user.uid, selectedUser.uid, level)
            setMessage(`Level set to ${level}!`)
            const profile = await getGamificationProfile(selectedUser.uid)
            setUserGamification(profile)
        } catch (error) {
            setMessage(`Error: ${error}`)
        }
    }

    async function handleSetCustomRank(rank: string) {
        if (!selectedUser || !user) return
        try {
            await adminSetCustomRank(user.uid, selectedUser.uid, rank || null)
            setMessage(rank ? `Custom rank set to "${rank}"!` : 'Custom rank removed!')
            const profile = await getGamificationProfile(selectedUser.uid)
            setUserGamification(profile)
        } catch (error) {
            setMessage(`Error: ${error}`)
        }
    }

    return (
        <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#fff' }}>
            <AdminNavbar />
            <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>🎮 Gamification Admin</h1>

                {message && (
                    <div style={{
                        padding: '12px 16px',
                        borderRadius: '8px',
                        background: message.includes('Error') ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                        color: message.includes('Error') ? '#ef4444' : '#22c55e',
                        marginBottom: '16px'
                    }}>
                        {message}
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px' }}>
                    {/* User List */}
                    <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '16px' }}>
                        <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Users ({users.length})</h2>

                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px',
                                borderRadius: '8px',
                                border: '1px solid rgba(255,255,255,0.2)',
                                background: 'rgba(0,0,0,0.3)',
                                color: '#fff',
                                marginBottom: '12px'
                            }}
                        />

                        <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                            {filteredUsers.map(u => (
                                <div
                                    key={u.uid}
                                    onClick={() => setSelectedUser(u)}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        background: selectedUser?.uid === u.uid ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        marginBottom: '4px',
                                        transition: 'background 0.2s'
                                    }}
                                >
                                    <div style={{ fontWeight: 500 }}>{u.displayName || u.email?.split('@')[0]}</div>
                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>{u.email}</div>
                                    {u.role && (
                                        <span style={{
                                            fontSize: '10px',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            background: u.role === 'dev' ? '#9333ea' : u.role === 'admin' ? '#3b82f6' : '#6b7280',
                                            marginTop: '4px',
                                            display: 'inline-block'
                                        }}>
                                            {u.role}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* User Details */}
                    <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '24px' }}>
                        {selectedUser && userGamification ? (
                            <>
                                {/* User Header */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                                    <ProfileBadge
                                        level={userGamification.level}
                                        totalXp={userGamification.totalXp}
                                        rank={userGamification.rank}
                                        size="large"
                                    />
                                    <div>
                                        <h2 style={{ fontSize: '24px', fontWeight: 700 }}>{selectedUser.displayName || selectedUser.email}</h2>
                                        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>{selectedUser.email}</div>
                                        <div style={{ marginTop: '8px', display: 'flex', gap: '12px' }}>
                                            <span>Level {userGamification.level}</span>
                                            <span style={{ color: getRankFromLevel(userGamification.level).color }}>{userGamification.rank}</span>
                                            <span>{userGamification.totalXp.toLocaleString()} XP</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '24px', fontWeight: 700 }}>{userGamification.unlockedAchievements.length}</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Achievements</div>
                                    </div>
                                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '24px', fontWeight: 700 }}>{userGamification.tags.length}</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Tags</div>
                                    </div>
                                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '24px', fontWeight: 700 }}>{userStats?.currentStreak || 0}</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Streak</div>
                                    </div>
                                    <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '24px', fontWeight: 700 }}>{userGamification.secretsFound}</div>
                                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Secrets</div>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                                    {(['achievements', 'tags', 'xp'] as const).map(tab => (
                                        <button
                                            key={tab}
                                            onClick={() => setActiveTab(tab)}
                                            style={{
                                                padding: '8px 16px',
                                                borderRadius: '8px',
                                                border: 'none',
                                                background: activeTab === tab ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                                                color: '#fff',
                                                cursor: 'pointer',
                                                textTransform: 'capitalize'
                                            }}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>

                                {/* Content */}
                                {activeTab === 'achievements' && (
                                    <div>
                                        <h3 style={{ marginBottom: '12px' }}>Grant/Revoke Achievements</h3>
                                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                            {ALL_ACHIEVEMENTS.slice(0, 50).map(achievement => {
                                                const hasIt = userGamification.unlockedAchievements.includes(achievement.id)
                                                return (
                                                    <div key={achievement.id} style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '8px',
                                                        borderBottom: '1px solid rgba(255,255,255,0.1)'
                                                    }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <span style={{ fontSize: '20px' }}>{achievement.icon}</span>
                                                            <span>{achievement.name}</span>
                                                            {hasIt && <span style={{ color: '#22c55e' }}>✓</span>}
                                                        </div>
                                                        <button
                                                            onClick={() => hasIt ? handleRevokeAchievement(achievement.id) : handleGrantAchievement(achievement.id)}
                                                            style={{
                                                                padding: '4px 12px',
                                                                borderRadius: '4px',
                                                                border: 'none',
                                                                background: hasIt ? '#ef4444' : '#22c55e',
                                                                color: '#fff',
                                                                cursor: 'pointer',
                                                                fontSize: '12px'
                                                            }}
                                                        >
                                                            {hasIt ? 'Revoke' : 'Grant'}
                                                        </button>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'tags' && (
                                    <div>
                                        <h3 style={{ marginBottom: '12px' }}>Grant/Remove Tags</h3>
                                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                            {ALL_TAGS.slice(0, 50).map(tag => {
                                                const hasIt = userGamification.tags.includes(tag.id)
                                                return (
                                                    <div key={tag.id} style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '8px',
                                                        borderBottom: '1px solid rgba(255,255,255,0.1)'
                                                    }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <span style={{ fontSize: '20px' }}>{tag.icon}</span>
                                                            <span style={{ color: tag.color }}>{tag.name}</span>
                                                            {hasIt && <span style={{ color: '#22c55e' }}>✓</span>}
                                                        </div>
                                                        <button
                                                            onClick={() => hasIt ? handleRemoveTag(tag.id) : handleGrantTag(tag.id)}
                                                            style={{
                                                                padding: '4px 12px',
                                                                borderRadius: '4px',
                                                                border: 'none',
                                                                background: hasIt ? '#ef4444' : '#22c55e',
                                                                color: '#fff',
                                                                cursor: 'pointer',
                                                                fontSize: '12px'
                                                            }}
                                                        >
                                                            {hasIt ? 'Remove' : 'Grant'}
                                                        </button>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'xp' && (
                                    <div>
                                        <h3 style={{ marginBottom: '12px' }}>Set XP / Level</h3>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                            <div>
                                                <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>Set XP</label>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <input
                                                        type="number"
                                                        defaultValue={userGamification.totalXp}
                                                        id="xp-input"
                                                        style={{
                                                            flex: 1,
                                                            padding: '10px',
                                                            borderRadius: '8px',
                                                            border: '1px solid rgba(255,255,255,0.2)',
                                                            background: 'rgba(0,0,0,0.3)',
                                                            color: '#fff'
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            const input = document.getElementById('xp-input') as HTMLInputElement
                                                            handleSetXP(parseInt(input.value))
                                                        }}
                                                        style={{
                                                            padding: '10px 20px',
                                                            borderRadius: '8px',
                                                            border: 'none',
                                                            background: '#3b82f6',
                                                            color: '#fff',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Set
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>Set Level (1-100)</label>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        max="100"
                                                        defaultValue={userGamification.level}
                                                        id="level-input"
                                                        style={{
                                                            flex: 1,
                                                            padding: '10px',
                                                            borderRadius: '8px',
                                                            border: '1px solid rgba(255,255,255,0.2)',
                                                            background: 'rgba(0,0,0,0.3)',
                                                            color: '#fff'
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            const input = document.getElementById('level-input') as HTMLInputElement
                                                            handleSetLevel(parseInt(input.value))
                                                        }}
                                                        style={{
                                                            padding: '10px 20px',
                                                            borderRadius: '8px',
                                                            border: 'none',
                                                            background: '#3b82f6',
                                                            color: '#fff',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Set
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ marginTop: '16px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>Custom Rank Title</label>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <input
                                                    type="text"
                                                    defaultValue={userGamification.customRank || ''}
                                                    placeholder="Enter custom rank title..."
                                                    id="custom-rank-input"
                                                    style={{
                                                        flex: 1,
                                                        padding: '10px',
                                                        borderRadius: '8px',
                                                        border: '1px solid rgba(255,255,255,0.2)',
                                                        background: 'rgba(0,0,0,0.3)',
                                                        color: '#fff'
                                                    }}
                                                />
                                                <button
                                                    onClick={() => {
                                                        const input = document.getElementById('custom-rank-input') as HTMLInputElement
                                                        handleSetCustomRank(input.value)
                                                    }}
                                                    style={{
                                                        padding: '10px 20px',
                                                        borderRadius: '8px',
                                                        border: 'none',
                                                        background: '#8b5cf6',
                                                        color: '#fff',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Set
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const input = document.getElementById('custom-rank-input') as HTMLInputElement
                                                        input.value = ''
                                                        handleSetCustomRank('')
                                                    }}
                                                    style={{
                                                        padding: '10px 20px',
                                                        borderRadius: '8px',
                                                        border: '1px solid rgba(255,255,255,0.2)',
                                                        background: 'transparent',
                                                        color: '#fff',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '4px' }}>
                                                Overrides the standard rank name (Bronze, Silver, etc.) but keeps the icon/color of the actual level.
                                            </div>
                                        </div>

                                        {/* Quick XP buttons */}
                                        <div style={{ marginTop: '16px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>Quick Add XP</label>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                {[100, 500, 1000, 5000, 10000].map(amount => (
                                                    <button
                                                        key={amount}
                                                        onClick={() => handleSetXP(userGamification.totalXp + amount)}
                                                        style={{
                                                            padding: '8px 16px',
                                                            borderRadius: '8px',
                                                            border: 'none',
                                                            background: '#22c55e',
                                                            color: '#fff',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        +{amount.toLocaleString()}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', padding: '48px' }}>
                                Select a user to manage their gamification data
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
