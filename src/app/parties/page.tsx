'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { collection, query, where, orderBy, getDocs, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { closeRoom } from '@/lib/rooms'
import { generateJoinUrl } from '@/lib/roomAccess'
import Navbar from '@/components/Navbar'

interface PartyRoom {
    id: string
    name?: string
    hostId: string
    movieId?: string
    movieTitle?: string
    type: 'movie' | 'tv'
    status: 'playing' | 'paused' | 'waiting'
    isPersistent?: boolean
    isPrivate?: boolean
    accessCode?: string
    createdAt: any
    viewerCount?: number
}

export default function PartiesPage() {
    const { user, userProfile, loading } = useAuth()
    const router = useRouter()
    const [rooms, setRooms] = useState<PartyRoom[]>([])
    const [isLoadingData, setIsLoadingData] = useState(true)
    const [deletingRoomId, setDeletingRoomId] = useState<string | null>(null)

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login')
        }
    }, [user, loading, router])

    useEffect(() => {
        async function fetchRooms() {
            if (!db) return
            try {
                const q = query(
                    collection(db, 'rooms'),
                    orderBy('createdAt', 'desc'),
                    limit(20)
                )

                const snapshot = await getDocs(q)
                const fetchedRooms: PartyRoom[] = []
                snapshot.forEach(doc => {
                    const room = { id: doc.id, ...doc.data() } as PartyRoom & { isPrivate?: boolean }
                    if (room.isPrivate && room.hostId !== user?.uid) {
                        return
                    }
                    fetchedRooms.push(room)
                })
                setRooms(fetchedRooms)
            } catch (error) {
                console.error('Failed to load rooms', error)
            } finally {
                setIsLoadingData(false)
            }
        }
        fetchRooms()
    }, [user])

    const handleDeleteRoom = async (e: React.MouseEvent, roomId: string) => {
        e.preventDefault()
        e.stopPropagation()

        if (!user) return
        if (!confirm('Are you sure you want to delete this room? This cannot be undone.')) return

        setDeletingRoomId(roomId)
        try {
            const result = await closeRoom(roomId, user.uid, false)
            if (result.success) {
                setRooms(prev => prev.filter(r => r.id !== roomId))
            } else {
                alert(result.error || 'Failed to delete room')
            }
        } catch (error) {
            console.error('Failed to delete room:', error)
            alert('Failed to delete room')
        } finally {
            setDeletingRoomId(null)
        }
    }

    if (loading || !user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-white/10 border-t-red-500 rounded-full animate-spin"></div>
                    <span className="text-gray-400">Loading...</span>
                </div>
            </div>
        )
    }

    const myRooms = rooms.filter(r => r.hostId === user.uid)
    const otherRooms = rooms.filter(r => r.hostId !== user.uid)

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f]">
            <Navbar />

            <main className="pt-20 max-w-6xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            🎉 Watch Parties
                        </h1>
                        <p className="text-gray-400 mt-1">Join a party or create your own</p>
                    </div>
                    <Link
                        href="/parties/create"
                        className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full font-bold transition-all hover:scale-105 shadow-lg shadow-red-600/20"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Create Party
                    </Link>
                </div>

                {isLoadingData ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-12 h-12 border-4 border-white/10 border-t-red-500 rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-500">Loading parties...</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* My Rooms */}
                        {myRooms.length > 0 && (
                            <section>
                                <h2 className="text-lg font-bold text-red-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
                                    </svg>
                                    Your Parties
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {myRooms.map(room => (
                                        <RoomCard
                                            key={room.id}
                                            room={room}
                                            isMyRoom={true}
                                            isDeleting={deletingRoomId === room.id}
                                            onDelete={handleDeleteRoom}
                                            user={user}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Other Rooms */}
                        <section>
                            <h2 className="text-lg font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                                🌐 Public Parties
                            </h2>
                            {otherRooms.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {otherRooms.map(room => (
                                        <RoomCard
                                            key={room.id}
                                            room={room}
                                            isMyRoom={false}
                                            isDeleting={false}
                                            onDelete={handleDeleteRoom}
                                            user={user}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 border-dashed">
                                    <div className="text-5xl mb-4">🎬</div>
                                    <p className="text-gray-400 mb-4">No public parties available right now</p>
                                    <Link
                                        href="/parties/create"
                                        className="text-red-400 hover:text-red-300 font-medium"
                                    >
                                        Start the first one!
                                    </Link>
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    )
}

interface RoomCardProps {
    room: PartyRoom
    isMyRoom: boolean
    isDeleting: boolean
    onDelete: (e: React.MouseEvent, roomId: string) => void
    user: any
}

function RoomCard({ room, isMyRoom, isDeleting, onDelete, user }: RoomCardProps) {
    const statusColors = {
        playing: 'bg-green-500/20 text-green-400 border-green-500/30',
        paused: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        waiting: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    }

    return (
        <div className="relative group">
            <Link
                href={isMyRoom ? `/host?id=${room.id}` : `/join?id=${room.id}`}
                className="block bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20"
            >
                {/* Status Badge */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 pr-2">
                        <h3 className="font-bold text-lg text-white group-hover:text-red-400 transition-colors line-clamp-1">
                            {room.name || room.movieTitle || 'Untitled Party'}
                        </h3>
                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                            </svg>
                            Hosted by {isMyRoom ? 'You' : 'Someone'}
                        </div>
                    </div>
                    <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${statusColors[room.status] || statusColors.waiting}`}>
                        {room.status === 'playing' && '● '}{room.status}
                    </div>
                </div>

                {/* Tags */}
                <div className="flex items-center gap-2 text-sm flex-wrap">
                    <span className="bg-white/10 px-2.5 py-1 rounded-full text-xs text-gray-300 flex items-center gap-1">
                        {room.type === 'movie' ? '🎬' : '📺'} {room.type === 'movie' ? 'Movie' : 'TV Show'}
                    </span>
                    {room.isPrivate && (
                        <span className="bg-yellow-500/10 text-yellow-400 px-2.5 py-1 rounded-full text-xs border border-yellow-500/20 flex items-center gap-1">
                            🔒 Private
                        </span>
                    )}
                    {room.isPersistent && (
                        <span className="bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full text-xs border border-blue-500/20">
                            ♾️ Permanent
                        </span>
                    )}
                </div>

                {/* Content Title */}
                {room.movieTitle && room.name !== room.movieTitle && (
                    <div className="mt-3 pt-3 border-t border-white/5">
                        <p className="text-xs text-gray-400 line-clamp-1">
                            Now playing: <span className="text-gray-300">{room.movieTitle}</span>
                        </p>
                    </div>
                )}
            </Link>

            {/* Action Buttons - Only show for host */}
            {isMyRoom && (
                <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all z-10">
                    {room.isPrivate && room.accessCode && (
                        <button
                            onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                const url = generateJoinUrl(room.id, room.accessCode!)
                                navigator.clipboard.writeText(url)
                                // Could add toast here
                            }}
                            className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-lg transition-all backdrop-blur-sm"
                            title="Copy Private Invite Link"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                        </button>
                    )}
                    <button
                        onClick={(e) => onDelete(e, room.id)}
                        disabled={isDeleting}
                        className="p-2 bg-red-500/10 hover:bg-red-500/30 text-red-400 rounded-lg transition-all backdrop-blur-sm"
                        title="Delete Room"
                    >
                        {isDeleting ? (
                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        )}
                    </button>
                </div>
            )}
        </div>
    )
}
