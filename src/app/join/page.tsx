'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getMovieDetails, getTVDetails, MovieDetails, TVDetails } from '@/lib/tmdb'
import { doc, onSnapshot, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Peer } from 'peerjs'
import { decodeJoinToken, validateAccessCode } from '@/lib/roomAccess'

function ViewerPageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { user } = useAuth()
    const [roomData, setRoomData] = useState<any>(null)
    const [content, setContent] = useState<MovieDetails | TVDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [stream, setStream] = useState<MediaStream | null>(null)

    // Sync mode state - for synchronized embed playback
    const [syncMode, setSyncMode] = useState<'stream' | 'embed'>('stream')
    const [isHostPlaying, setIsHostPlaying] = useState(false)
    const [syncTimestamp, setSyncTimestamp] = useState(0)
    const [currentServer, setCurrentServer] = useState('vidsrc.cc')
    const [controllerId, setControllerId] = useState<string | null>(null)
    const [syncVersion, setSyncVersion] = useState(0)
    const [initialStartTime, setInitialStartTime] = useState(0)
    const hasInitialSynced = useRef(false)

    // Access code state
    const [needsAccessCode, setNeedsAccessCode] = useState(false)
    const [accessCodeInput, setAccessCodeInput] = useState('')
    const [accessCodeError, setAccessCodeError] = useState('')
    const [isVerifying, setIsVerifying] = useState(false)
    const [accessGranted, setAccessGranted] = useState(false)

    // Chat State
    const [chat, setChat] = useState<{ sender: string, text: string, isMe?: boolean }[]>([])
    const [messageInput, setMessageInput] = useState('')
    const chatContainerRef = useRef<HTMLDivElement>(null)

    // PeerJS refs
    const peerRef = useRef<Peer | null>(null)
    const videoRef = useRef<HTMLVideoElement>(null)
    const connRef = useRef<any>(null)

    // Parse room ID from either ?id= or ?token=
    const rawRoomId = searchParams.get('id')
    const token = searchParams.get('token')

    // Decode token if present
    const tokenData = token ? decodeJoinToken(token) : null
    const roomId = rawRoomId || tokenData?.roomId || null
    const tokenAccessCode = tokenData?.accessCode || null

    // Auto-scroll chat
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
        }
    }, [chat])

    // Check if room is private and verify access
    useEffect(() => {
        async function checkAccess() {
            if (!db || !roomId) {
                if (!roomId) setLoading(false)
                return
            }

            try {
                const roomDoc = await getDoc(doc(db, 'rooms', roomId))
                if (!roomDoc.exists()) {
                    setError('Room not found')
                    setLoading(false)
                    return
                }

                const data = roomDoc.data()

                // Check if room is private
                if (data.isPrivate && data.accessCode) {
                    // If we have token with access code, verify it
                    if (tokenAccessCode && validateAccessCode(tokenAccessCode, data.accessCode)) {
                        setAccessGranted(true)
                    } else {
                        // Need to ask for access code
                        setNeedsAccessCode(true)
                        setLoading(false)
                        return
                    }
                } else {
                    // Public room, grant access
                    setAccessGranted(true)
                }
            } catch (err) {
                console.error('Error checking access:', err)
                setError('Failed to verify room access')
                setLoading(false)
            }
        }
        checkAccess()
    }, [roomId, tokenAccessCode])

    const handleVerifyCode = async () => {
        if (!db || !roomId || !accessCodeInput.trim()) return

        setIsVerifying(true)
        setAccessCodeError('')

        try {
            const roomDoc = await getDoc(doc(db, 'rooms', roomId))
            if (!roomDoc.exists()) {
                setAccessCodeError('Room not found')
                return
            }

            const data = roomDoc.data()
            if (validateAccessCode(accessCodeInput.trim(), data.accessCode)) {
                setNeedsAccessCode(false)
                setAccessGranted(true)
                setLoading(true) // Resume loading for room data
            } else {
                setAccessCodeError('Invalid access code')
            }
        } catch (err) {
            setAccessCodeError('Failed to verify code')
        } finally {
            setIsVerifying(false)
        }
    }

    // Initialize PeerJS (only after access granted)
    useEffect(() => {
        if (!roomId || !accessGranted) return

        let peer: Peer

        const initPeer = async () => {
            const { Peer } = await import('peerjs')
            peer = new Peer()

            peer.on('open', (id) => {
                console.log('Viewer Peer ID:', id)

                const conn = peer.connect(roomId)
                conn.on('open', () => {
                    console.log('Connected to Host')
                    connRef.current = conn
                })

                conn.on('data', (data: any) => {
                    if (data?.type === 'chat') {
                        setChat(prev => [...prev, {
                            sender: data.message.sender,
                            text: data.message.text,
                            isMe: false
                        }])
                    }
                })
            })

            peer.on('call', (call) => {
                console.log('Receiving call from Host')
                call.answer()
                call.on('stream', (remoteStream) => {
                    console.log('Received stream')
                    setStream(remoteStream)
                    if (videoRef.current) {
                        videoRef.current.srcObject = remoteStream
                        videoRef.current.play().catch(console.error)
                    }
                })
            })

            peerRef.current = peer
        }

        initPeer()

        return () => {
            if (peer) peer.destroy()
        }
    }, [roomId, accessGranted])

    const handleSendMessage = (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!messageInput.trim()) return

        setChat(prev => [...prev, { sender: 'Me', text: messageInput.trim(), isMe: true }])

        if (connRef.current) {
            connRef.current.send({ type: 'chat', text: messageInput.trim() })
        }

        setMessageInput('')
    }

    // Fetch Room Data (only after access granted)
    useEffect(() => {
        if (!db || !roomId || !accessGranted) {
            return
        }

        const unsub = onSnapshot(doc(db, 'rooms', roomId), async (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data()
                setRoomData(data)

                // Update sync state from host
                console.log('Room data received:', {
                    syncMode: data.syncMode,
                    movieId: data.movieId,
                    type: data.type,
                    season: data.season,
                    episode: data.episode,
                    currentServer: data.currentServer,
                    isPlaying: data.isPlaying,
                    syncTimestamp: data.syncTimestamp
                })

                if (data.syncMode) {
                    setSyncMode(data.syncMode)
                }
                if (data.isPlaying !== undefined) {
                    setIsHostPlaying(data.isPlaying)
                }

                // Handle initial sync and seeking
                if (data.syncTimestamp !== undefined) {
                    // Initial sync when joining
                    if (!hasInitialSynced.current && data.syncTimestamp > 0) {
                        setInitialStartTime(data.syncTimestamp)
                        setSyncTimestamp(data.syncTimestamp)
                        hasInitialSynced.current = true
                        setSyncVersion(v => v + 1)
                    }

                    setSyncTimestamp(prev => {
                        const drift = Math.abs(prev - data.syncTimestamp)

                        // If host seeks (large jump > 10s), force a hard sync
                        if (drift > 10) {
                            setInitialStartTime(data.syncTimestamp)
                            setSyncVersion(v => v + 1)
                            return data.syncTimestamp
                        }

                        // Small drift adjustment
                        if (drift > 2) {
                            return data.syncTimestamp
                        }
                        return prev
                    })
                }

                // Default to vidsrc.cc if no server specified
                setCurrentServer(data.currentServer || 'vidsrc.cc')

                if (data.controllerId) {
                    setControllerId(data.controllerId)
                } else {
                    // Default to host if no controller set
                    setControllerId(data.hostId)
                }

                // Fetch content details based on type (movie or TV)
                if (!content && data.movieId) {
                    try {
                        if (data.type === 'tv') {
                            const tvData = await getTVDetails(data.movieId)
                            setContent(tvData)
                        } else {
                            const movieData = await getMovieDetails(data.movieId)
                            setContent(movieData)
                        }
                    } catch (err) {
                        console.error(`Failed to fetch ${data.type || 'movie'}:`, err)
                    }
                }
                setLoading(false)
            } else {
                setError('Room not found')
                setLoading(false)
            }
        })

        return () => unsub()
    }, [roomId, content, accessGranted])

    // Auto-increment timer locally for smoother sync
    useEffect(() => {
        if (!isHostPlaying || syncMode !== 'embed') return

        const interval = setInterval(() => {
            setSyncTimestamp(prev => prev + 1)
        }, 1000)

        return () => clearInterval(interval)
    }, [isHostPlaying, syncMode])

    // Listen for messages from embed iframes (some providers support this)
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            try {
                const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data

                // VidLink specific events
                if (data?.event === 'play') {
                    if (user && controllerId === user.uid) {
                        sendSyncCommand(true, syncTimestamp)
                    }
                } else if (data?.event === 'pause') {
                    if (user && controllerId === user.uid) {
                        sendSyncCommand(false, syncTimestamp)
                    }
                }
            } catch (e) {
                // Not a JSON message or not from a provider we know
            }
        }

        window.addEventListener('message', handleMessage)
        return () => window.removeEventListener('message', handleMessage)
    }, [user, controllerId, syncTimestamp])

    const takeControl = async () => {
        if (!db || !roomId || !user) return
        try {
            await updateDoc(doc(db, 'rooms', roomId), {
                controllerId: user.uid,
                syncUpdatedAt: serverTimestamp()
            })
        } catch (err) {
            console.error('Failed to take control:', err)
        }
    }

    const sendSyncCommand = async (playing: boolean, timestamp?: number) => {
        if (!db || !roomId || !user) return
        // Only controller can send commands
        if (controllerId !== user.uid) return

        try {
            const updateData: any = {
                isPlaying: playing,
                status: playing ? 'playing' : 'paused',
                syncUpdatedAt: serverTimestamp(),
                lastActive: serverTimestamp()
            }

            if (timestamp !== undefined) {
                updateData.syncTimestamp = timestamp
            }

            await updateDoc(doc(db, 'rooms', roomId), updateData)
        } catch (err) {
            console.error('Failed to send sync command:', err)
        }
    }

    const handleSyncPlay = () => sendSyncCommand(true, syncTimestamp)
    const handleSyncPause = () => sendSyncCommand(false, syncTimestamp)
    const handleSyncSeek = (seconds: number) => {
        const newTime = Math.max(0, syncTimestamp + seconds)
        setSyncTimestamp(newTime)
        sendSyncCommand(isHostPlaying, newTime)
    }

    const getSandboxAttribute = () => {
        // These servers are known to work well with sandboxing
        const safeServers = ['vidsrc.cc', 'vidsrc.pro', 'vidsrc.icu', 'vidlink.pro', 'autoembed.cc']

        if (safeServers.includes(currentServer)) {
            return 'allow-forms allow-scripts allow-same-origin allow-pointer-lock'
        }
        return undefined
    }

    // Access Code UI
    if (needsAccessCode) {
        return (
            <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
                    <div className="text-5xl mb-4">🔒</div>
                    <h1 className="text-2xl font-bold text-white mb-2">Private Room</h1>
                    <p className="text-gray-400 mb-6">Enter the access code to join this party.</p>

                    <div className="space-y-4">
                        <input
                            type="text"
                            value={accessCodeInput}
                            onChange={(e) => setAccessCodeInput(e.target.value.toUpperCase())}
                            placeholder="XXXXXX"
                            maxLength={6}
                            className="w-full text-center text-3xl font-mono tracking-[0.5em] bg-black/50 border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-purple-500 transition uppercase"
                        />

                        {accessCodeError && (
                            <p className="text-red-400 text-sm">{accessCodeError}</p>
                        )}

                        <button
                            onClick={handleVerifyCode}
                            disabled={isVerifying || accessCodeInput.length < 6}
                            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white py-3 rounded-xl font-bold transition"
                        >
                            {isVerifying ? 'Verifying...' : 'Join Party'}
                        </button>

                        <button
                            onClick={() => router.push('/parties')}
                            className="text-gray-400 hover:text-white text-sm"
                        >
                            ← Back to Parties
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
        )
    }

    if (error || !roomId) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
                <h1 className="text-2xl font-bold mb-4">Oops!</h1>
                <p className="text-gray-400 mb-6">{error || 'Room ID missing'}</p>
                <button
                    onClick={() => router.push('/')}
                    className="px-6 py-2 bg-purple-600 rounded-full hover:bg-purple-700"
                >
                    Go Home
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-black flex flex-col">
            {/* Header */}
            <div className="bg-gray-900 border-b border-white/10 p-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.push('/')} className="text-gray-400 hover:text-white">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h1 className="text-white font-bold flex items-center gap-2">
                            {(content as any)?.title || (content as any)?.name || roomData?.movieTitle || 'Watch Party'}
                            <span className="text-xs bg-red-600 px-2 py-0.5 rounded text-white animate-pulse">LIVE</span>
                        </h1>
                        <p className="text-xs text-gray-400 flex items-center gap-2">
                            Room: {roomId}
                            <span className="bg-purple-500/20 text-purple-300 px-1.5 rounded text-[10px] border border-purple-500/30">VIEWER</span>
                            {roomData?.isPrivate && (
                                <span className="bg-yellow-500/20 text-yellow-300 px-1.5 rounded text-[10px] border border-yellow-500/30">🔒 PRIVATE</span>
                            )}
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col md:flex-row">
                {/* Video Player Container */}
                <div className="flex-1 relative bg-black flex items-center justify-center">
                    {/* STREAM MODE - Show WebRTC stream */}
                    {syncMode === 'stream' && stream && (
                        <video
                            ref={videoRef}
                            className="w-full h-full object-contain"
                            autoPlay
                            playsInline
                            controls={false}
                        />
                    )}

                    {/* STREAM MODE - Waiting for stream */}
                    {syncMode === 'stream' && !stream && (
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
                            <p className="text-gray-400">Waiting for Host to Stream...</p>
                        </div>
                    )}

                    {/* EMBED SYNC MODE - Show iframe with sync overlay */}
                    {syncMode === 'embed' && roomData?.movieId && (() => {
                        // Build embed URL based on server - different servers have different formats
                        const serverToUse = currentServer || 'vidsrc.pro'
                        let embedUrl = ''

                        if (serverToUse === 'vidsrc.pro') {
                            embedUrl = `https://vidsrc.pro/embed/${roomData.type === 'tv' ? 'tv' : 'movie'}/${roomData.movieId}${roomData.type === 'tv' && roomData.season ? `/${roomData.season}/${roomData.episode || 1}` : ''}`
                        } else if (serverToUse === 'vidsrc.cc') {
                            embedUrl = `https://vidsrc.cc/v2/embed/${roomData.type === 'tv' ? 'tv' : 'movie'}/${roomData.movieId}${roomData.type === 'tv' && roomData.season ? `/${roomData.season}/${roomData.episode || 1}` : ''}`
                        } else if (serverToUse === 'vidsrc.icu') {
                            embedUrl = `https://vidsrc.icu/embed/${roomData.type === 'tv' ? 'tv' : 'movie'}/${roomData.movieId}${roomData.type === 'tv' && roomData.season ? `/${roomData.season}/${roomData.episode || 1}` : ''}`
                        } else if (serverToUse === 'vidlink.pro') {
                            embedUrl = `https://vidlink.pro/${roomData.type === 'tv' ? 'tv' : 'movie'}/${roomData.movieId}${roomData.type === 'tv' && roomData.season ? `/${roomData.season}/${roomData.episode || 1}` : ''}`
                        } else if (serverToUse === 'autoembed.cc') {
                            embedUrl = `https://player.autoembed.cc/embed/${roomData.type === 'tv' ? 'tv' : 'movie'}/${roomData.movieId}${roomData.type === 'tv' && roomData.season ? `/${roomData.season}/${roomData.episode || 1}` : ''}`
                        } else {
                            // Default format
                            embedUrl = `https://${serverToUse}/embed/${roomData.type === 'tv' ? 'tv' : 'movie'}/${roomData.movieId}${roomData.type === 'tv' && roomData.season ? `/${roomData.season}/${roomData.episode || 1}` : ''}`
                        }

                        // Append start time if available
                        if (initialStartTime > 0) {
                            const separator = embedUrl.includes('?') ? '&' : '?'
                            const timeParam = serverToUse === 'vidlink.pro' ? 'start' : 't'
                            embedUrl += `${separator}${timeParam}=${Math.floor(initialStartTime)}`
                        }

                        console.log('Embed URL:', embedUrl)
                        return (
                            <div className="w-full h-full min-h-[50vh] relative flex flex-col">
                                {/* Server selector for viewer */}
                                <div className="absolute top-2 right-2 z-20 flex flex-col gap-1">
                                    <select
                                        value={serverToUse}
                                        onChange={(e) => setCurrentServer(e.target.value)}
                                        className="bg-black/90 text-white text-xs px-2 py-1 rounded border border-white/20"
                                    >
                                        <option value="vidsrc.pro">VidSrc Pro</option>
                                        <option value="vidsrc.cc">VidSrc CC</option>
                                        <option value="vidsrc.icu">VidSrc ICU</option>
                                        <option value="vidlink.pro">VidLink Pro</option>
                                        <option value="autoembed.cc">AutoEmbed</option>
                                    </select>
                                    {user && controllerId !== user.uid && (
                                        <button
                                            onClick={takeControl}
                                            className="bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg transition"
                                        >
                                            Take Control
                                        </button>
                                    )}
                                    {user && controllerId === user.uid && (
                                        <div className="bg-green-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg text-center">
                                            You're in Control
                                        </div>
                                    )}

                                    <div className="bg-black/90 text-green-400 text-[10px] px-2 py-0.5 rounded truncate max-w-[200px]">
                                        {embedUrl}
                                    </div>
                                    <button
                                        onClick={() => {
                                            setInitialStartTime(syncTimestamp)
                                            setSyncVersion(v => v + 1)
                                        }}
                                        className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg transition flex items-center justify-center gap-1"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                        Sync with Host
                                    </button>
                                </div>
                                {/* Embed iframe */}
                                <iframe
                                    key={syncVersion}
                                    src={embedUrl}
                                    className="w-full flex-1 min-h-[400px]"
                                    style={{ minHeight: '50vh', background: '#111' }}
                                    sandbox={getSandboxAttribute()}
                                    allowFullScreen
                                    allow="autoplay; fullscreen"
                                />

                                {/* Sync Status Overlay */}
                                <div className="absolute top-4 left-4 bg-black/80 backdrop-blur rounded-lg px-3 py-2 flex items-center gap-3 text-sm z-10">
                                    <div className={`w-2 h-2 rounded-full ${isHostPlaying ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
                                    <span className="text-white font-medium">
                                        {isHostPlaying ? 'Playing' : 'Paused'}
                                    </span>
                                    <span className="text-gray-400 font-mono">
                                        {Math.floor(syncTimestamp / 60)}:{(syncTimestamp % 60).toString().padStart(2, '0')}
                                    </span>
                                </div>

                                {/* Controller Playback Controls */}
                                {user && controllerId === user.uid && (
                                    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-md rounded-full px-6 py-3 flex items-center gap-6 border border-white/10 z-20 shadow-2xl">
                                        <button
                                            onClick={() => handleSyncSeek(-10)}
                                            className="text-white/80 hover:text-white transition"
                                            title="Rewind 10s"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.334 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
                                            </svg>
                                        </button>

                                        <button
                                            onClick={isHostPlaying ? handleSyncPause : handleSyncPlay}
                                            className="w-12 h-12 bg-purple-600 hover:bg-purple-700 rounded-full flex items-center justify-center text-white transition shadow-lg shadow-purple-600/20"
                                        >
                                            {isHostPlaying ? (
                                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                                                </svg>
                                            ) : (
                                                <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M8 5v14l11-7z" />
                                                </svg>
                                            )}
                                        </button>

                                        <button
                                            onClick={() => handleSyncSeek(10)}
                                            className="text-white/80 hover:text-white transition"
                                            title="Forward 10s"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.934 12.8a1 1 0 000-1.6l-5.334-4A1 1 0 005 8v8a1 1 0 001.6.8l5.334-4zM19.934 12.8a1 1 0 000-1.6l-5.334-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.334-4z" />
                                            </svg>
                                        </button>
                                    </div>
                                )}

                                {/* Sync Instructions */}
                                <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur rounded-lg px-4 py-3 text-center z-10">
                                    <p className="text-white text-sm font-medium">📡 Synced with Host</p>
                                    <p className="text-gray-400 text-xs mt-1">
                                        Seek your video to <span className="font-mono text-purple-400">{Math.floor(syncTimestamp / 60)}:{(syncTimestamp % 60).toString().padStart(2, '0')}</span> to stay in sync
                                    </p>
                                </div>
                            </div>
                        )
                    })()}

                    {/* EMBED SYNC MODE - No content selected */}
                    {syncMode === 'embed' && !roomData?.movieId && (
                        <div className="text-center">
                            <p className="text-gray-400">Waiting for Host to select content...</p>
                        </div>
                    )}
                </div>

                {/* Sidebar - Chat */}
                <div className="w-full md:w-80 bg-gray-900 border-l border-white/10 flex flex-col h-[40vh] md:h-auto">
                    <div className="p-3 border-b border-white/10 flex items-center justify-between">
                        <h3 className="text-white font-semibold text-sm">Party Chat</h3>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${(stream || syncMode === 'embed') ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
                            <span className="text-xs text-gray-500">{(stream || syncMode === 'embed') ? (syncMode === 'embed' ? 'Synced' : 'Live') : 'Waiting'}</span>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                        {chat.length === 0 ? (
                            <div className="text-center text-gray-600 text-xs mt-10">
                                <p>No messages yet.</p>
                                <p>Say hello!</p>
                            </div>
                        ) : (
                            chat.map((msg, i) => (
                                <div key={i} className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${msg.isMe
                                        ? 'bg-purple-600 text-white rounded-br-none'
                                        : 'bg-gray-800 text-gray-200 rounded-bl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                    <span className="text-[10px] text-gray-500 mt-1 px-1">
                                        {msg.sender}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-gray-900">
                        <div className="relative">
                            <input
                                type="text"
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                placeholder="Type a message..."
                                className="w-full bg-gray-800 text-white text-sm rounded-full pl-4 pr-10 py-2 focus:outline-none focus:ring-1 focus:ring-purple-500 border border-white/5"
                            />
                            <button
                                type="submit"
                                disabled={!messageInput.trim()}
                                className="absolute right-1 top-1 p-1.5 bg-purple-600 text-white rounded-full hover:bg-purple-700 disabled:opacity-50 disabled:hover:bg-purple-600 transition"
                            >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </div>
                    </form>
                </div>
            </div >
        </div >
    )
}

export default function ViewerPage() {
    return (
        <Suspense fallback={<div className="bg-black min-h-screen" />}>
            <ViewerPageContent />
        </Suspense>
    )
}
