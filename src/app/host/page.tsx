'use client'

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getMovieDetails, MovieDetails } from '@/lib/tmdb'
import { doc, onSnapshot, updateDoc, serverTimestamp, collection, addDoc, query, orderBy, limit } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Peer, DataConnection } from 'peerjs'
import PlayerOverlay from '@/components/PlayerOverlay'
import RoomLobby from '@/components/RoomLobby'
import InviteFriendsModal from '@/components/InviteFriendsModal'
import { trackEvent, initializeGamificationProfile } from '@/lib/gamification'
import { getTVDetails, TVDetails } from '@/lib/tmdb'
import { closeRoom } from '@/lib/rooms'

function HostPageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { user, userProfile, loading: authLoading } = useAuth()
    const [roomData, setRoomData] = useState<any>(null)
    const [content, setContent] = useState<MovieDetails | TVDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [server, setServer] = useState<string>('vidsrc.cc')
    const [error, setError] = useState<string | null>(null)
    const [isStreaming, setIsStreaming] = useState(false)
    const [showInviteModal, setShowInviteModal] = useState(false)

    // Sync mode state for mobile hosts
    const [isMobileHost, setIsMobileHost] = useState(false)
    const [syncMode, setSyncMode] = useState<'stream' | 'embed'>('stream')
    const [isPlaying, setIsPlaying] = useState(false)
    const [syncTimestamp, setSyncTimestamp] = useState(0)
    const [controllerId, setControllerId] = useState<string | null>(null)

    // Redirect if not logged in
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login')
        }
    }, [user, authLoading, router])

    // Detect mobile/iPad and auto-set sync mode
    useEffect(() => {
        const isIPad = /iPad/i.test(navigator.userAgent) ||
            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
            (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
        const isMobile = /iPhone|iPod|Android/i.test(navigator.userAgent) || isIPad
        const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)

        // If mobile or Safari (no screen share support), default to embed sync mode
        if (isMobile || isSafari) {
            setIsMobileHost(true)
            setSyncMode('embed')
        }
    }, [])

    // Chat State
    const [chat, setChat] = useState<{ sender: string, text: string, isHost?: boolean }[]>([])
    const [messageInput, setMessageInput] = useState('')
    const chatContainerRef = useRef<HTMLDivElement>(null)

    // PeerJS refs
    const peerRef = useRef<Peer | null>(null)
    const streamRef = useRef<MediaStream | null>(null)
    const connectionsRef = useRef<DataConnection[]>([])
    const videoContainerRef = useRef<HTMLDivElement>(null)

    const roomId = searchParams.get('id')

    // Auto-scroll chat
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
        }
    }, [chat])

    // Firestore Chat Listener
    useEffect(() => {
        if (!db || !roomId) return

        const q = query(
            collection(db, 'rooms', roomId, 'messages'),
            orderBy('createdAt', 'asc'),
            limit(100)
        )

        const unsub = onSnapshot(q, (snapshot) => {
            const messages = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as any[]

            setChat(messages.map(m => ({
                sender: m.senderName,
                text: m.text,
                isHost: m.senderId === roomData?.hostId, // Determine host based on ID
                createdAt: m.createdAt
            })))
        })

        return () => unsub()
    }, [roomId, roomData?.hostId])

    // Initialize PeerJS
    useEffect(() => {
        if (!roomId) return

        let peer: Peer

        const initPeer = async () => {
            const { Peer } = await import('peerjs')
            peer = new Peer(roomId) // Host ID is the Room ID

            peer.on('open', (id) => {
                console.log('Host Peer ID:', id)
            })

            peer.on('connection', (conn) => {
                console.log('Viewer connected:', conn.peer)
                connectionsRef.current.push(conn)

                // Send welcome message or current chat history? 
                // For now, just let them join empty or see new messages.

                conn.on('data', (data: any) => {
                    // PeerJS data channel used for signaling or other real-time events if needed
                    // Chat is now handled by Firestore
                })

                // If we are already streaming, call the new viewer immediately
                if (streamRef.current) {
                    callViewer(conn.peer, streamRef.current, peer)
                }

                conn.on('close', () => {
                    connectionsRef.current = connectionsRef.current.filter(c => c.peer !== conn.peer)
                })
            })

            peerRef.current = peer
        }

        initPeer()

        return () => {
            if (peer) peer.destroy()
        }
    }, [roomId])

    const callViewer = (viewerId: string, stream: MediaStream, peer: Peer) => {
        console.log('Calling viewer:', viewerId)
        const call = peer.call(viewerId, stream)
        call.on('close', () => {
            console.log('Call closed for:', viewerId)
        })
        call.on('error', (err) => {
            console.error('Call error:', err)
        })
    }

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!messageInput.trim() || !user || !db || !roomId) return

        try {
            await addDoc(collection(db, 'rooms', roomId, 'messages'), {
                text: messageInput.trim(),
                senderId: user.uid,
                senderName: user.displayName || 'User', // Use actual display name
                createdAt: serverTimestamp()
            })
            setMessageInput('')
        } catch (error) {
            console.error('Failed to send message:', error)
        }
    }

    const startStream = async () => {
        try {
            // 1. Check for basic support
            if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
                const tryAnyway = confirm('Your browser reports that Screen Sharing is not supported. This is common on mobile browsers or if permissions are restricted. Do you want to try anyway?')
                if (!tryAnyway) return
            }

            // 2. Check for mobile/iPad and warn
            const isIPad = /iPad/i.test(navigator.userAgent) ||
                (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
                (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

            const isMobile = /iPhone|iPod|Android/i.test(navigator.userAgent) || isIPad;

            if (isMobile) {
                console.log('Mobile/iPad detected, skipping strict Region Capture requirements.')
            }

            // 3. Prepare Region Capture (cropping) if supported
            let cropTarget = null
            const supportsRegionCapture = !!(window as any).CropTarget

            if (supportsRegionCapture && videoContainerRef.current) {
                try {
                    cropTarget = await (window as any).CropTarget.fromElement(videoContainerRef.current)
                } catch (e) {
                    console.warn('Failed to create crop target:', e)
                }
            } else if (!isMobile && !supportsRegionCapture) {
                // Only warn on desktop if cropping is missing (Safari/Firefox)
                console.warn('Region Capture not supported, falling back to full screen/tab share.')
            }

            // 4. Start Screen Share
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true,
                preferCurrentTab: true, // Hint to browser to offer current tab
            } as any)

            const [track] = stream.getVideoTracks()

            // 5. Apply crop if possible
            if (cropTarget && (track as any).cropTo) {
                try {
                    await (track as any).cropTo(cropTarget)
                } catch (e) {
                    console.warn('Failed to crop track:', e)
                }
            }

            streamRef.current = stream
            setIsStreaming(true)

            // Track party hosted for gamification
            if (user && roomId) {
                initializeGamificationProfile(user.uid).then(() => {
                    trackEvent(user.uid, 'party_hosted', {
                        roomId: roomId,
                        movieId: content?.id,
                        movieTitle: content?.title || content?.name
                    })
                })
            }

            // Call all currently connected viewers
            if (peerRef.current) {
                connectionsRef.current.forEach(conn => {
                    callViewer(conn.peer, stream, peerRef.current!)
                })
            }

            // Handle stream stop (user clicks "Stop Sharing" in browser UI)
            track.onended = () => {
                stopStream()
            }

        } catch (err: any) {
            console.error('Failed to start stream:', err)

            // Detect Safari or iOS to give a better error message
            const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
            const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
                (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

            if (isSafari || isIOS) {
                alert('Screen sharing is not supported on Safari or iOS devices. To host a watch party and broadcast your screen, please use a desktop computer with Chrome or Edge.')
            } else if (err?.name === 'NotAllowedError') {
                alert('You cancelled screen sharing or permission was denied. Please try again and allow screen sharing when prompted.')
            } else {
                alert('Failed to start stream. On desktop Chrome, make sure to select "This Tab" and enable "Share tab audio".')
            }
        }
    }

    const stopStream = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop())
            streamRef.current = null
        }
        setIsStreaming(false)
    }

    // ==================== SYNC MODE CONTROLS ====================
    // These functions update Firestore with playback state that viewers sync to

    const sendSyncCommand = async (playing: boolean, timestamp?: number) => {
        if (!db || !roomId || !user) return
        // Only controller can send commands
        if (controllerId && controllerId !== user.uid) return

        try {
            const updateData: any = {
                syncMode: 'embed',
                isPlaying: playing,
                status: playing ? 'playing' : 'paused',
                currentServer: server, // Include the server for viewers
                syncUpdatedAt: serverTimestamp(),
                lastActive: serverTimestamp()
            }

            if (timestamp !== undefined) {
                updateData.syncTimestamp = timestamp
            }

            console.log('Sending sync command:', updateData)
            await updateDoc(doc(db, 'rooms', roomId), updateData)
            setIsPlaying(playing)
            if (timestamp !== undefined) setSyncTimestamp(timestamp)
        } catch (err) {
            console.error('Failed to send sync command:', err)
        }
    }

    // Sync server change to Firestore so viewers get the update
    const handleServerChange = async (newServer: string) => {
        setServer(newServer)
        if (!db || !roomId) return

        try {
            await updateDoc(doc(db, 'rooms', roomId), {
                currentServer: newServer,
                syncUpdatedAt: serverTimestamp()
            })
            console.log('Server synced to:', newServer)
        } catch (err) {
            console.error('Failed to sync server:', err)
        }
    }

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

    const handleSyncPlay = () => sendSyncCommand(true, syncTimestamp)
    const handleSyncPause = () => sendSyncCommand(false, syncTimestamp)
    const handleSyncSeek = (seconds: number) => {
        const newTime = Math.max(0, syncTimestamp + seconds)
        setSyncTimestamp(newTime)
        sendSyncCommand(isPlaying, newTime)
    }
    const handleSyncJumpTo = (timestamp: number) => {
        setSyncTimestamp(timestamp)
        sendSyncCommand(isPlaying, timestamp)
    }

    // Auto-increment timer when playing
    useEffect(() => {
        if (!isPlaying || syncMode !== 'embed') return

        const interval = setInterval(() => {
            setSyncTimestamp(prev => {
                const newTime = prev + 1
                // Update Firestore every 2 seconds to reduce writes but maintain sync
                if (newTime % 2 === 0) {
                    if (db && roomId) {
                        updateDoc(doc(db, 'rooms', roomId), {
                            syncTimestamp: newTime,
                            syncUpdatedAt: serverTimestamp()
                        }).catch(console.error)
                    }
                }
                return newTime
            })
        }, 1000)

        return () => clearInterval(interval)
    }, [isPlaying, syncMode, roomId])

    // Listen for messages from embed iframes (some providers support this)
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            try {
                const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data

                // VidLink specific events
                if (data?.event === 'play') {
                    if (user && controllerId === user.uid) {
                        handleSyncPlay()
                    }
                } else if (data?.event === 'pause') {
                    if (user && controllerId === user.uid) {
                        handleSyncPause()
                    }
                }
            } catch (e) {
                // Not a JSON message
            }
        }

        window.addEventListener('message', handleMessage)
        return () => window.removeEventListener('message', handleMessage)
    }, [user, controllerId, isPlaying])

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

                // Update sync state if someone else is controlling
                if (data.controllerId) setControllerId(data.controllerId)
                else setControllerId(data.hostId)

                if (data.syncMode) setSyncMode(data.syncMode)
                if (data.isPlaying !== undefined) setIsPlaying(data.isPlaying)
                if (data.syncTimestamp !== undefined) setSyncTimestamp(data.syncTimestamp)
                if (data.currentServer) setServer(data.currentServer)

                // Fetch content details if not already fetched or if changed
                if (data.movieId && (!content || content.id.toString() !== data.movieId)) {
                    try {
                        let contentData
                        if (data.type === 'tv') {
                            contentData = await getTVDetails(data.movieId)
                        } else {
                            contentData = await getMovieDetails(data.movieId)
                        }
                        setContent(contentData)
                    } catch (err) {
                        console.error('Failed to fetch content:', err)
                    }
                }
                setLoading(false)
            } else {
                setError('Room not found')
                setLoading(false)
            }
        })

        return () => unsub()
    }, [roomId, content])

    // Heartbeat (Update lastActive)
    useEffect(() => {
        if (!db || !roomId || !roomData) return

        // Only host updates heartbeat
        const isHost = user?.uid === roomData.hostId || roomData.hostId === 'anonymous'

        if (isHost) {
            const interval = setInterval(() => {
                if (db) {
                    updateDoc(doc(db, 'rooms', roomId), {
                        lastActive: serverTimestamp()
                    })
                }
            }, 30000) // Every 30 seconds

            return () => clearInterval(interval)
        }
    }, [roomId, roomData, user])

    // Sync Server State
    useEffect(() => {
        if (roomData?.currentServer && roomData.currentServer !== server) {
            setServer(roomData.currentServer)
        }
    }, [roomData?.currentServer])



    const getEmbedUrl = () => {
        if (!roomData || !roomData.movieId) return ''
        const id = roomData.movieId
        const type = roomData.type || 'movie'
        const season = roomData.season || 1
        const episode = roomData.episode || 1

        if (type === 'tv') {
            switch (server) {
                case 'vidsrc.cc': return `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}`
                case 'vidsrc.to': return `https://vidsrc.to/embed/tv/${id}/${season}/${episode}`
                case 'vidsrc.xyz': return `https://vidsrc.xyz/embed/tv/${id}/${season}/${episode}`
                case 'embed.su': return `https://embed.su/embed/tv/${id}/${season}/${episode}`
                case 'superembed': return `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${episode}`
                default: return `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}`
            }
        } else {
            switch (server) {
                case 'vidsrc.cc': return `https://vidsrc.cc/v2/embed/movie/${id}`
                case 'vidsrc.to': return `https://vidsrc.to/embed/movie/${id}`
                case 'vidsrc.xyz': return `https://vidsrc.xyz/embed/movie/${id}`
                case 'embed.su': return `https://embed.su/embed/movie/${id}`
                case 'superembed': return `https://multiembed.mov/?video_id=${id}&tmdb=1`
                default: return `https://vidsrc.cc/v2/embed/movie/${id}`
            }
        }
    }

    const getSandboxAttribute = () => {
        // These servers are known to work well with sandboxing
        const safeServers = ['vidsrc.cc', 'vidsrc.pro', 'vidsrc.icu', 'vidlink.pro', 'autoembed.cc']

        if (safeServers.includes(server)) {
            // allow-forms, allow-scripts, allow-same-origin are required for the player to function
            // allow-pointer-lock is for custom player controls
            // allow-top-navigation is REMOVED to prevent ads from taking over the entire page
            // We EXCLUDE allow-popups and allow-modals to block ads
            return 'allow-forms allow-scripts allow-same-origin allow-pointer-lock'
        }

        // Fallback for unknown servers
        return undefined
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
        <div className="min-h-screen bg-black flex flex-col relative group">
            {/* Overlay Header */}
            <div className="absolute top-0 left-0 right-0 z-50 pointer-events-none group-hover:opacity-100 transition-opacity duration-300">
                <PlayerOverlay
                    title={content?.title || content?.name || roomData?.movieTitle || roomData?.name || 'Watch Party'}
                    subTitle={`Room: ${roomData?.name || roomId}`}
                    currentServer={server}
                    onServerChange={handleServerChange}
                    onBack={() => router.push('/parties')}
                    isHost={true}
                    roomId={roomId}
                    // Add ability to clear content (return to lobby)
                    onClearContent={async () => {
                        if (db && roomId) {
                            await updateDoc(doc(db, 'rooms', roomId), {
                                movieId: null,
                                movieTitle: null,
                                type: null,
                                status: 'waiting'
                            })
                        }
                    }}
                    // Close room permanently
                    onCloseRoom={async () => {
                        if (user && roomId) {
                            const isAdmin = userProfile?.role === 'admin' || userProfile?.role === 'dev'
                            const result = await closeRoom(roomId, user.uid, isAdmin)
                            if (result.success) {
                                router.push('/parties')
                            } else {
                                alert(result.error || 'Failed to close room')
                            }
                        }
                    }}
                />
            </div>

            {/* Host Controls - Stream or Sync Mode */}
            <div className="absolute top-24 right-6 z-40 flex flex-col gap-2 pointer-events-auto opacity-0 group-hover:opacity-100 transition-opacity duration-300">

                {/* Mode Toggle for Desktop Users */}
                {!isMobileHost && (
                    <div className="flex bg-black/80 rounded-full p-1 mb-2">
                        <button
                            onClick={() => setSyncMode('stream')}
                            className={`px-3 py-1 text-xs rounded-full transition ${syncMode === 'stream' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}
                        >
                            Stream
                        </button>
                        <button
                            onClick={() => setSyncMode('embed')}
                            className={`px-3 py-1 text-xs rounded-full transition ${syncMode === 'embed' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}
                        >
                            Sync
                        </button>
                    </div>
                )}

                {/* Mobile Host Info Badge */}
                {isMobileHost && (
                    <div className="bg-blue-600/90 text-white text-xs px-3 py-1.5 rounded-full mb-2 flex items-center gap-1">
                        📱 Sync Mode (Mobile)
                    </div>
                )}

                {/* STREAM MODE CONTROLS */}
                {syncMode === 'stream' && !isMobileHost && (
                    <>
                        {!isStreaming ? (
                            <button
                                onClick={startStream}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-full font-medium animate-pulse shadow-lg"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                Start Broadcast
                            </button>
                        ) : (
                            <button
                                onClick={stopStream}
                                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-full font-medium shadow-lg"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" /></svg>
                                Stop Broadcast
                            </button>
                        )}
                    </>
                )}

                {/* SYNC MODE CONTROLS */}
                {(syncMode === 'embed' || isMobileHost) && (
                    <div className="bg-black/90 backdrop-blur rounded-xl p-3 flex flex-col gap-2 shadow-xl border border-white/10">
                        <div className="text-xs text-gray-400 text-center mb-1">Sync Controls</div>

                        {user && controllerId !== user.uid && (
                            <div className="flex flex-col gap-2 mb-2">
                                <div className="text-[10px] text-yellow-400 text-center font-medium">
                                    Someone else is controlling playback
                                </div>
                                <button
                                    onClick={takeControl}
                                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-lg transition"
                                >
                                    Take Back Control
                                </button>
                            </div>
                        )}

                        {user && controllerId === user.uid && (
                            <>
                                {/* Play/Pause */}
                                <div className="flex gap-2 justify-center">
                                    {!isPlaying ? (
                                        <button
                                            onClick={handleSyncPlay}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium"
                                        >
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                            Play
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleSyncPause}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded-lg font-medium"
                                        >
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                                            Pause
                                        </button>
                                    )}
                                </div>

                                {/* Seek Controls */}
                                <div className="flex gap-1 justify-center">
                                    <button onClick={() => handleSyncSeek(-30)} className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-xs text-white">-30s</button>
                                    <button onClick={() => handleSyncSeek(-10)} className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-xs text-white">-10s</button>
                                    <button onClick={() => handleSyncSeek(10)} className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-xs text-white">+10s</button>
                                    <button onClick={() => handleSyncSeek(30)} className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-xs text-white">+30s</button>
                                </div>

                                {/* Current Time Display */}
                                <div className="text-center text-xs text-gray-300 font-mono bg-black/50 rounded py-1">
                                    {Math.floor(syncTimestamp / 60)}:{(syncTimestamp % 60).toString().padStart(2, '0')}
                                </div>

                                {/* Jump to Time */}
                                <div className="flex gap-1">
                                    <button onClick={() => handleSyncJumpTo(0)} className="flex-1 px-2 py-1 bg-purple-600/50 hover:bg-purple-600 rounded text-xs text-white">Start</button>
                                    <button onClick={() => handleSyncJumpTo(syncTimestamp + 300)} className="flex-1 px-2 py-1 bg-purple-600/50 hover:bg-purple-600 rounded text-xs text-white">+5min</button>
                                </div>
                            </>
                        )}

                        <div className="text-[10px] text-gray-500 text-center mt-1">
                            Viewers will sync to your controls
                        </div>
                    </div>
                )}

                {/* Force Sync Button */}
                <button
                    onClick={() => sendSyncCommand(isPlaying, syncTimestamp)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-full font-medium shadow-lg transition-all active:scale-95"
                    title="Force all viewers to jump to your current time"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Force Sync
                </button>

                {/* Invite Friends Button */}
                <button
                    onClick={() => setShowInviteModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-full font-medium shadow-lg"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                    Invite Friends
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col md:flex-row">
                {/* Video Player Container */}
                {/* Video Player Container or Lobby */}
                <div ref={videoContainerRef} className="flex-1 relative bg-black flex flex-col">
                    {!roomData?.movieId ? (
                        <RoomLobby
                            roomId={roomId}
                            isHost={user?.uid === roomData?.hostId || roomData?.hostId === 'anonymous'}
                            roomName={roomData?.name}
                        />
                    ) : (
                        <iframe
                            key={server}
                            src={getEmbedUrl()}
                            className="w-full h-full absolute inset-0"
                            sandbox={getSandboxAttribute()}
                            allowFullScreen
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            style={{ border: 'none' }}
                        />
                    )}
                </div>

                {/* Sidebar - Chat */}
                <div className="w-full md:w-80 bg-gray-900 border-l border-white/10 flex flex-col h-[40vh] md:h-auto">
                    <div className="p-3 border-b border-white/10 flex items-center justify-between">
                        <h3 className="text-white font-semibold text-sm">Party Chat</h3>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
                            <span className="text-xs text-gray-500">{connectionsRef.current.length} viewers</span>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                        {chat.length === 0 ? (
                            <div className="text-center text-gray-600 text-xs mt-10">
                                <p>No messages yet.</p>
                                <p>Start the conversation!</p>
                            </div>
                        ) : (
                            chat.map((msg, i) => (
                                <div key={i} className={`flex flex-col ${msg.isHost ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${msg.isHost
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
            </div>

            {/* Invite Friends Modal */}
            <InviteFriendsModal
                isOpen={showInviteModal}
                onClose={() => setShowInviteModal(false)}
                roomId={roomId}
                roomName={roomData?.name || 'Watch Party'}
                contentTitle={content?.title || content?.name}
                contentType={roomData?.type}
            />
        </div>
    )
}

export default function HostPage() {
    return (
        <Suspense fallback={<div className="bg-black min-h-screen" />}>
            <HostPageContent />
        </Suspense>
    )
}
