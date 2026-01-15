'use client'

import { useEffect, useState, Suspense, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getMovieDetails, MovieDetails } from '@/lib/tmdb'
import { doc, getDoc, onSnapshot, updateDoc, serverTimestamp, collection, addDoc, query, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { ProfileBadge } from '@/components/gamification/ProfileBadge'
import { getRankFromLevel } from '@/lib/gamification/levels'

interface ChatMessage {
    id: string
    userId: string
    userName: string
    userLevel: number
    message: string
    timestamp: any
}

interface PartyMember {
    odau: string
    displayName: string
    level: number
    totalXp: number
    rank: string
    isHost: boolean
    joinedAt: any
}

function PartyPageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { user, userProfile } = useAuth()
    const [roomData, setRoomData] = useState<any>(null)
    const [movie, setMovie] = useState<MovieDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [server, setServer] = useState<string>('vidsrc.cc')
    const [error, setError] = useState<string | null>(null)

    // Chat state
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [isSending, setIsSending] = useState(false)
    const chatEndRef = useRef<HTMLDivElement>(null)

    // Members state
    const [members, setMembers] = useState<PartyMember[]>([])

    // UI state
    const [showServerMenu, setShowServerMenu] = useState(false)
    const [sidebarTab, setSidebarTab] = useState<'chat' | 'members'>('chat')
    const [isFullscreen, setIsFullscreen] = useState(false)

    const roomId = searchParams.get('id')

    // Fetch Room Data
    useEffect(() => {
        if (!db || !roomId) {
            if (!roomId) setLoading(false)
            return
        }

        const unsub = onSnapshot(doc(db, 'rooms', roomId), async (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data()
                setRoomData(data)

                if (!movie && data.movieId) {
                    try {
                        const movieData = await getMovieDetails(data.movieId)
                        setMovie(movieData)
                    } catch (err) {
                        console.error('Failed to fetch movie:', err)
                    }
                }
                setLoading(false)
            } else {
                setError('Room not found')
                setLoading(false)
            }
        })

        return () => unsub()
    }, [roomId, movie])

    // Subscribe to chat messages
    useEffect(() => {
        if (!db || !roomId) return

        const q = query(
            collection(db, 'rooms', roomId, 'messages'),
            orderBy('timestamp', 'desc'),
            limit(100)
        )

        const unsub = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as ChatMessage)).reverse()
            setMessages(msgs)
        })

        return () => unsub()
    }, [roomId])

    // Subscribe to members
    useEffect(() => {
        if (!db || !roomId) return

        const unsub = onSnapshot(collection(db, 'rooms', roomId, 'members'), (snapshot) => {
            const mbrs = snapshot.docs.map(doc => ({
                odau: doc.id,
                ...doc.data()
            } as PartyMember))
            setMembers(mbrs)
        })

        return () => unsub()
    }, [roomId])

    // Join room as member
    useEffect(() => {
        if (!db || !roomId || !user || !userProfile) return

        const memberRef = doc(db, 'rooms', roomId, 'members', user.uid)
        const gamification = userProfile.gamification || {}

        setDoc(memberRef, {
            displayName: userProfile.displayName || userProfile.username || 'User',
            level: gamification.level || 1,
            totalXp: gamification.totalXp || 0,
            rank: gamification.rank || 'Beginner',
            isHost: roomData?.hostId === user.uid,
            joinedAt: serverTimestamp()
        }, { merge: true })

        // Cleanup on unmount
        return () => {
            // Could remove member here, but let's keep them for history
        }
    }, [roomId, user, userProfile, roomData?.hostId])

    // Auto-scroll chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Heartbeat
    useEffect(() => {
        if (!db || !roomId || !roomData) return

        const isHost = user?.uid === roomData.hostId || roomData.hostId === 'anonymous'

        if (isHost) {
            const interval = setInterval(() => {
                if (db) {
                    updateDoc(doc(db, 'rooms', roomId), {
                        lastActive: serverTimestamp()
                    })
                }
            }, 30000)

            return () => clearInterval(interval)
        }
    }, [roomId, roomData, user])

    // Sync Server State
    useEffect(() => {
        if (roomData?.currentServer && roomData.currentServer !== server) {
            setServer(roomData.currentServer)
        }
    }, [roomData?.currentServer])

    const handleServerChange = async (newServer: string) => {
        setServer(newServer)
        setShowServerMenu(false)
        if (isHost && db && roomId) {
            await updateDoc(doc(db, 'rooms', roomId), {
                currentServer: newServer
            })
        }
    }

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !db || !roomId || !user || isSending) return

        setIsSending(true)
        const gamification = userProfile?.gamification || {}

        try {
            await addDoc(collection(db, 'rooms', roomId, 'messages'), {
                userId: user.uid,
                userName: userProfile?.displayName || userProfile?.username || 'User',
                userLevel: gamification.level || 1,
                message: newMessage.trim(),
                timestamp: serverTimestamp()
            })
            setNewMessage('')
        } catch (err) {
            console.error('Failed to send message:', err)
        } finally {
            setIsSending(false)
        }
    }

    const getEmbedUrl = () => {
        if (!roomData) return ''
        const id = roomData.movieId
        const type = roomData.contentType === 'tv' ? 'tv' : 'movie'
        const season = roomData.season
        const episode = roomData.episode

        if (type === 'tv' && season && episode) {
            switch (server) {
                case 'vidsrc.cc': return `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}`
                case 'vidsrc.to': return `https://vidsrc.to/embed/tv/${id}/${season}/${episode}`
                case 'vidsrc.xyz': return `https://vidsrc.xyz/embed/tv/${id}/${season}/${episode}`
                case 'embed.su': return `https://embed.su/embed/tv/${id}/${season}/${episode}`
                case 'superembed': return `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${episode}`
                default: return `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}`
            }
        }

        switch (server) {
            case 'vidsrc.cc': return `https://vidsrc.cc/v2/embed/movie/${id}`
            case 'vidsrc.to': return `https://vidsrc.to/embed/movie/${id}`
            case 'vidsrc.xyz': return `https://vidsrc.xyz/embed/movie/${id}`
            case 'embed.su': return `https://embed.su/embed/movie/${id}`
            case 'superembed': return `https://multiembed.mov/?video_id=${id}&tmdb=1`
            default: return `https://vidsrc.cc/v2/embed/movie/${id}`
        }
    }

    const isHost = user?.uid === roomData?.hostId || roomData?.hostId === 'anonymous'
    const userLevel = userProfile?.gamification?.level || 1
    const userRank = getRankFromLevel(userLevel)

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-white/10 border-t-red-500 rounded-full animate-spin"></div>
                    <span className="text-gray-400">Loading party...</span>
                </div>
            </div>
        )
    }

    if (error || !roomId) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] flex flex-col items-center justify-center text-white">
                <div className="text-6xl mb-6">🎬</div>
                <h1 className="text-2xl font-bold mb-4">Oops!</h1>
                <p className="text-gray-400 mb-6">{error || 'Room ID missing'}</p>
                <button
                    onClick={() => router.push('/')}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-full font-medium transition-all hover:scale-105"
                >
                    Go Home
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] flex flex-col">
            {/* Premium Header */}
            <header className="bg-black/60 backdrop-blur-xl border-b border-white/5 p-4 flex items-center justify-between z-50">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/')}
                        className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>

                    <div className="flex items-center gap-3">
                        {movie?.poster_path && (
                            <img
                                src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                                alt={movie.title}
                                className="h-12 rounded-lg shadow-lg"
                            />
                        )}
                        <div>
                            <h1 className="text-white font-bold flex items-center gap-2">
                                {movie?.title || roomData?.movieTitle || 'Watch Party'}
                                <span className="flex items-center gap-1 text-xs bg-red-600 px-2 py-0.5 rounded-full text-white">
                                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                                    LIVE
                                </span>
                            </h1>
                            <p className="text-xs text-gray-400 flex items-center gap-2">
                                <span className="font-mono">{roomId?.slice(0, 8)}...</span>
                                <span className="text-gray-600">•</span>
                                <span className="flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                    </svg>
                                    {members.length}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Your Profile Badge */}
                    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
                        <ProfileBadge
                            level={userLevel}
                            totalXp={userProfile?.gamification?.totalXp || 0}
                            rank={userRank.name}
                            size="small"
                            showProgress={false}
                        />
                        <span className="text-sm text-white font-medium">{userProfile?.displayName || 'You'}</span>
                        {isHost && (
                            <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-bold">HOST</span>
                        )}
                    </div>

                    {/* Server Switcher - HOST ONLY */}
                    {isHost && (
                        <div className="relative">
                            <button
                                onClick={() => setShowServerMenu(!showServerMenu)}
                                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-sm rounded-full border border-white/10 transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                                </svg>
                                {server}
                                <svg className={`w-4 h-4 transition-transform ${showServerMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {showServerMenu && (
                                <div className="absolute right-0 top-full mt-2 w-48 bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 overflow-hidden z-50">
                                    {['vidsrc.cc', 'vidsrc.to', 'vidsrc.xyz', 'embed.su', 'superembed'].map((s) => (
                                        <button
                                            key={s}
                                            onClick={() => handleServerChange(s)}
                                            className={`w-full text-left px-4 py-3 text-sm hover:bg-white/10 transition-colors flex items-center justify-between ${server === s ? 'text-red-400 bg-red-500/10' : 'text-gray-300'
                                                }`}
                                        >
                                            {s}
                                            {server === s && (
                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                                </svg>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Invite Button */}
                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(window.location.href)
                            // Could add toast notification here
                        }}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-full font-medium transition-all hover:scale-105 flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        Share
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Video Player */}
                <div className={`flex-1 relative bg-black ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
                    <iframe
                        key={server}
                        src={getEmbedUrl()}
                        className="w-full h-full absolute inset-0"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        style={{ border: 'none' }}
                    />

                    {/* Fullscreen Toggle */}
                    <button
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="absolute bottom-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-lg text-white transition-all z-10"
                    >
                        {isFullscreen ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* Sidebar */}
                <div className="w-full lg:w-96 bg-black/40 backdrop-blur-xl border-l border-white/5 flex flex-col h-80 lg:h-auto">
                    {/* Tabs */}
                    <div className="flex border-b border-white/5">
                        <button
                            onClick={() => setSidebarTab('chat')}
                            className={`flex-1 py-3 text-sm font-medium transition-colors ${sidebarTab === 'chat'
                                    ? 'text-white border-b-2 border-red-500'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            💬 Chat
                        </button>
                        <button
                            onClick={() => setSidebarTab('members')}
                            className={`flex-1 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${sidebarTab === 'members'
                                    ? 'text-white border-b-2 border-red-500'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            👥 Viewers
                            <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full">{members.length}</span>
                        </button>
                    </div>

                    {/* Chat Tab */}
                    {sidebarTab === 'chat' && (
                        <>
                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                                {messages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center">
                                        <div className="text-4xl mb-4">💬</div>
                                        <p className="text-gray-400 text-sm">No messages yet</p>
                                        <p className="text-gray-600 text-xs mt-1">Be the first to say something!</p>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const msgRank = getRankFromLevel(msg.userLevel || 1)
                                        const isOwnMessage = msg.userId === user?.uid

                                        return (
                                            <div key={msg.id} className={`flex gap-3 ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
                                                <div className="shrink-0">
                                                    <ProfileBadge
                                                        level={msg.userLevel || 1}
                                                        totalXp={0}
                                                        rank={msgRank.name}
                                                        size="small"
                                                        showProgress={false}
                                                    />
                                                </div>
                                                <div className={`flex-1 min-w-0 ${isOwnMessage ? 'text-right' : ''}`}>
                                                    <div className="flex items-center gap-2 mb-1" style={{ justifyContent: isOwnMessage ? 'flex-end' : 'flex-start' }}>
                                                        <span className="text-sm font-medium" style={{ color: msgRank.color }}>
                                                            {msg.userName}
                                                        </span>
                                                        <span className="text-xs text-gray-600">Lv.{msg.userLevel || 1}</span>
                                                    </div>
                                                    <div
                                                        className={`inline-block px-4 py-2 rounded-2xl text-sm max-w-full break-words ${isOwnMessage
                                                                ? 'bg-red-600 text-white rounded-tr-sm'
                                                                : 'bg-white/10 text-gray-200 rounded-tl-sm'
                                                            }`}
                                                    >
                                                        {msg.message}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })
                                )}
                                <div ref={chatEndRef} />
                            </div>

                            {/* Message Input */}
                            <div className="p-4 border-t border-white/5">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                        placeholder="Type a message..."
                                        className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        disabled={isSending || !newMessage.trim()}
                                        className="p-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-full transition-all"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Members Tab */}
                    {sidebarTab === 'members' && (
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                            {members.map((member) => {
                                const memberRank = getRankFromLevel(member.level || 1)

                                return (
                                    <div
                                        key={member.odau}
                                        className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors"
                                    >
                                        <ProfileBadge
                                            level={member.level || 1}
                                            totalXp={member.totalXp || 0}
                                            rank={member.rank || 'Beginner'}
                                            size="small"
                                            showProgress={false}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-white font-medium text-sm truncate">
                                                    {member.displayName}
                                                </span>
                                                {member.isHost && (
                                                    <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-bold shrink-0">
                                                        HOST
                                                    </span>
                                                )}
                                            </div>
                                            <div
                                                className="text-xs truncate"
                                                style={{ color: memberRank.color }}
                                            >
                                                {memberRank.icon} {memberRank.name}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}

                            {members.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-center">
                                    <div className="text-4xl mb-4">👥</div>
                                    <p className="text-gray-400 text-sm">No one here yet</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Admin Controls - HOST ONLY */}
                    {isHost && (
                        <div className="p-4 bg-gradient-to-t from-black/60 to-transparent border-t border-white/5">
                            <div className="text-xs text-gray-400 mb-2 flex items-center gap-2">
                                <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z" />
                                </svg>
                                Host Controls
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <button className="flex items-center justify-center gap-2 p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white text-sm transition-all">
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                    Sync Play
                                </button>
                                <button className="flex items-center justify-center gap-2 p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white text-sm transition-all">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                                    </svg>
                                    Sync Pause
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Custom Scrollbar Styles */}
            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255,255,255,0.1);
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255,255,255,0.2);
                }
            `}</style>
        </div>
    )
}

// Need to add setDoc import
import { setDoc } from 'firebase/firestore'

export default function PartyPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-white/10 border-t-red-500 rounded-full animate-spin"></div>
            </div>
        }>
            <PartyPageContent />
        </Suspense>
    )
}
