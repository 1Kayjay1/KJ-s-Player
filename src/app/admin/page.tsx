'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import AdminNavbar from '@/components/AdminNavbar'
import { UserProfile } from '@/types'
import { initializeGamificationProfile, getGamificationProfile, GamificationProfile } from '@/lib/gamification'
import { closeRoom, cleanupStaleRooms, Room } from '@/lib/rooms'

export default function AdminPage() {
    const { user, userProfile, loading } = useAuth()
    const router = useRouter()
    const [users, setUsers] = useState<(UserProfile & { gamification?: GamificationProfile | null })[]>([])
    const [rooms, setRooms] = useState<any[]>([])
    const [isLoadingData, setIsLoadingData] = useState(false)
    const [error, setError] = useState('')
    const [initMessage, setInitMessage] = useState('')

    // Protect the route
    useEffect(() => {
        if (!loading) {
            if (!user || (userProfile?.role !== 'dev' && userProfile?.role !== 'admin')) {
                router.push('/')
            }
        }
    }, [user, userProfile, loading, router])

    // Fetch Data
    useEffect(() => {
        if (userProfile?.role === 'dev' || userProfile?.role === 'admin') {
            fetchData()
        }
    }, [userProfile])

    const fetchData = async () => {
        if (!db) return
        setIsLoadingData(true)
        setError('')
        try {
            // Fetch Users
            const usersSnap = await getDocs(collection(db, 'users'))
            const usersList = usersSnap.docs.map(doc => doc.data() as UserProfile)

            // Also fetch gamification data for each user
            const usersWithGamification = await Promise.all(
                usersList.map(async (u) => {
                    const gamification = await getGamificationProfile(u.uid)
                    return { ...u, gamification }
                })
            )
            setUsers(usersWithGamification)

            // Fetch Rooms
            const roomsSnap = await getDocs(collection(db, 'rooms'))
            const roomsList = roomsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            setRooms(roomsList)

        } catch (err: any) {
            console.error('Failed to fetch admin data:', err)
            setError('Failed to fetch data. You might not have permission to list all users/rooms. Check Firestore Rules.')
        } finally {
            setIsLoadingData(false)
        }
    }

    const handleRoleChange = async (targetUid: string, newRole: 'user' | 'admin' | 'dev') => {
        if (!db || userProfile?.role !== 'dev') return

        try {
            await updateDoc(doc(db, 'users', targetUid), { role: newRole })
            setUsers(prev => prev.map(u => u.uid === targetUid ? { ...u, role: newRole } : u))
        } catch (err) {
            console.error('Failed to update role:', err)
            alert('Failed to update role')
        }
    }

    const handleStatusChange = async (roomId: string, newStatus: string) => {
        if (!db) return
        try {
            await updateDoc(doc(db, 'rooms', roomId), { status: newStatus })
            setRooms(prev => prev.map(r => r.id === roomId ? { ...r, status: newStatus } : r))
        } catch (err) {
            console.error('Failed to update status:', err)
            alert('Failed to update status')
        }
    }

    const handleDeleteRoom = async (roomId: string) => {
        if (!user) return
        if (!confirm('Are you sure you want to force close this room?')) return

        try {
            const result = await closeRoom(roomId, user.uid, true) // Admin override
            if (result.success) {
                setRooms(prev => prev.filter(r => r.id !== roomId))
            } else {
                alert(result.error || 'Failed to close room')
            }
        } catch (err) {
            console.error('Failed to delete room:', err)
            alert('Failed to delete room')
        }
    }

    const handleCleanupStaleRooms = async () => {
        if (!confirm('Clean up all rooms inactive for 30+ minutes?')) return

        try {
            setInitMessage('Cleaning up stale rooms...')
            const deletedCount = await cleanupStaleRooms(30)
            setInitMessage(`Cleaned up ${deletedCount} stale rooms!`)
            await fetchData()
            setTimeout(() => setInitMessage(''), 5000)
        } catch (err) {
            console.error('Failed to cleanup rooms:', err)
            setInitMessage(`Error: ${err}`)
        }
    }

    const handleInitializeGamification = async (targetUid: string) => {
        try {
            setInitMessage(`Initializing gamification for user...`)
            await initializeGamificationProfile(targetUid)
            setInitMessage(`Gamification profile initialized!`)
            // Refresh data
            await fetchData()
            setTimeout(() => setInitMessage(''), 3000)
        } catch (err) {
            console.error('Failed to initialize gamification:', err)
            setInitMessage(`Error: ${err}`)
        }
    }

    const handleInitializeAllUsers = async () => {
        if (!confirm('Initialize gamification profiles for ALL users? This may take a moment.')) return

        try {
            setInitMessage(`Initializing ${users.length} users...`)
            let count = 0
            for (const u of users) {
                if (!u.gamification) {
                    await initializeGamificationProfile(u.uid)
                    count++
                }
            }
            setInitMessage(`Done! Initialized ${count} new profiles.`)
            await fetchData()
            setTimeout(() => setInitMessage(''), 5000)
        } catch (err) {
            console.error('Failed to initialize all:', err)
            setInitMessage(`Error: ${err}`)
        }
    }

    if (loading || !userProfile || (userProfile.role !== 'dev' && userProfile.role !== 'admin')) {
        return <div className="min-h-screen bg-black flex items-center justify-center text-white">Loading...</div>
    }

    return (
        <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#fff' }}>
            <AdminNavbar />

            <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Dashboard</h1>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={handleCleanupStaleRooms}
                            style={{
                                padding: '10px 20px',
                                background: '#dc2626',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '14px',
                                cursor: 'pointer',
                            }}
                        >
                            🧹 Cleanup Stale Rooms
                        </button>
                        <button
                            onClick={handleInitializeAllUsers}
                            style={{
                                padding: '10px 20px',
                                background: '#8b5cf6',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '14px',
                                cursor: 'pointer',
                            }}
                        >
                            🎮 Init All Gamification
                        </button>
                        <button
                            onClick={fetchData}
                            style={{
                                padding: '10px 20px',
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '14px',
                                cursor: 'pointer',
                            }}
                        >
                            Refresh Data
                        </button>
                    </div>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', padding: '16px', borderRadius: '8px', marginBottom: '24px', color: '#fca5a5' }}>
                        {error}
                    </div>
                )}

                {initMessage && (
                    <div style={{ background: 'rgba(139, 92, 246, 0.2)', border: '1px solid #8b5cf6', padding: '16px', borderRadius: '8px', marginBottom: '24px', color: '#c4b5fd' }}>
                        {initMessage}
                    </div>
                )}

                {/* Stats Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '8px' }}>Total Users</div>
                        <div style={{ fontSize: '32px', fontWeight: 700 }}>{users.length}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '8px' }}>With Gamification</div>
                        <div style={{ fontSize: '32px', fontWeight: 700, color: '#8b5cf6' }}>{users.filter(u => u.gamification).length}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '8px' }}>Active Rooms</div>
                        <div style={{ fontSize: '32px', fontWeight: 700, color: '#a855f7' }}>{rooms.length}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', marginBottom: '8px' }}>System Status</div>
                        <div style={{ fontSize: '32px', fontWeight: 700, color: '#22c55e' }}>Online</div>
                    </div>
                </div>

                {/* User Management */}
                <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', marginBottom: '32px', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <h2 style={{ fontSize: '18px', fontWeight: 600 }}>User Management</h2>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>User</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Email</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Role</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Level</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u.uid} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '12px 16px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{
                                                    width: '32px',
                                                    height: '32px',
                                                    borderRadius: '50%',
                                                    background: u.accentColor || '#666',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '14px',
                                                    fontWeight: 600
                                                }}>
                                                    {u.username?.[0]?.toUpperCase() || '?'}
                                                </div>
                                                <span style={{ fontWeight: 500 }}>{u.displayName || u.username}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>{u.email}</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '4px',
                                                fontSize: '11px',
                                                fontWeight: 600,
                                                background: u.role === 'dev' ? '#991b1b' : u.role === 'admin' ? '#1e40af' : '#374151',
                                                color: '#fff'
                                            }}>
                                                {u.role?.toUpperCase() || 'USER'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 16px' }}>
                                            {u.gamification ? (
                                                <span style={{ color: '#8b5cf6', fontWeight: 600 }}>
                                                    Lv.{u.gamification.level} ({u.gamification.rank})
                                                </span>
                                            ) : (
                                                <span style={{ color: 'rgba(255,255,255,0.3)' }}>Not initialized</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                {userProfile.role === 'dev' && u.uid !== userProfile.uid && (
                                                    <select
                                                        value={u.role || 'user'}
                                                        onChange={(e) => handleRoleChange(u.uid, e.target.value as any)}
                                                        style={{
                                                            background: '#1a1a1f',
                                                            border: '1px solid rgba(255,255,255,0.2)',
                                                            borderRadius: '4px',
                                                            padding: '4px 8px',
                                                            color: '#fff',
                                                            fontSize: '12px'
                                                        }}
                                                    >
                                                        <option value="user">User</option>
                                                        <option value="admin">Admin</option>
                                                        <option value="dev">Dev</option>
                                                    </select>
                                                )}
                                                {!u.gamification && (
                                                    <button
                                                        onClick={() => handleInitializeGamification(u.uid)}
                                                        style={{
                                                            background: '#8b5cf6',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            padding: '4px 10px',
                                                            color: '#fff',
                                                            fontSize: '12px',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Init Gamification
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Room Management */}
                <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Active Rooms</h2>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Room ID</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Content</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Host</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Status</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rooms.map((r) => (
                                    <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: '#a855f7', fontSize: '13px' }}>{r.id}</td>
                                        <td style={{ padding: '12px 16px' }}>{r.movieTitle || 'Unknown'}</td>
                                        <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>{r.hostId}</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <select
                                                value={r.status}
                                                onChange={(e) => handleStatusChange(r.id, e.target.value)}
                                                style={{
                                                    background: '#14532d',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    padding: '4px 8px',
                                                    color: '#86efac',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <option value="waiting">WAITING</option>
                                                <option value="playing">PLAYING</option>
                                                <option value="paused">PAUSED</option>
                                                <option value="closed">CLOSED</option>
                                            </select>
                                        </td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <button
                                                onClick={() => handleDeleteRoom(r.id)}
                                                style={{
                                                    background: 'transparent',
                                                    border: 'none',
                                                    color: '#ef4444',
                                                    fontSize: '13px',
                                                    cursor: 'pointer',
                                                    fontWeight: 500
                                                }}
                                            >
                                                Force Close
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {rooms.length === 0 && (
                                    <tr>
                                        <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                                            No active rooms found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    )
}
