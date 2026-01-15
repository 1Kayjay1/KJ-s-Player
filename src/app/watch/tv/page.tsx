'use client'

import { useEffect, useState, Suspense, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getTVDetails, TVDetails } from '@/lib/tmdb'
import { doc, setDoc, serverTimestamp, collection, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import PlayerOverlay from '@/components/PlayerOverlay'
import AutoplayOverlay from '@/components/AutoplayOverlay'
import LikeDislikeButtons from '@/components/LikeDislikeButtons'
import { trackEvent, initializeGamificationProfile, updateWatchProgress } from '@/lib/gamification'

function WatchTVContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { user } = useAuth()
    const [show, setShow] = useState<TVDetails | null>(null)
    const [loading, setLoading] = useState(true)
    const [server, setServer] = useState('vidsrc.cc')
    const [showAutoplay, setShowAutoplay] = useState(false)
    const [autoplayEnabled, setAutoplayEnabled] = useState(true)
    const watchStartTime = useRef<number>(Date.now())

    const showId = searchParams.get('id')
    const season = searchParams.get('s') || '1'
    const episode = searchParams.get('e') || '1'

    useEffect(() => {
        async function fetchShow() {
            if (!showId) {
                setLoading(false)
                return
            }
            try {
                const data = await getTVDetails(showId)
                setShow(data)
            } catch (error) {
                console.error('Failed to fetch show:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchShow()
    }, [showId])

    // Track watch history and gamification
    const hasTrackedGamification = useRef(false)

    useEffect(() => {
        async function trackHistory() {
            if (!user || !show || !db || !showId) return
            try {
                // Track watch history
                const historyRef = doc(db, 'users', user.uid, 'watchHistory', `tv_${showId}_s${season}_e${episode}`)
                await setDoc(historyRef, {
                    type: 'tv',
                    tmdbId: showId,
                    title: show.name,
                    posterPath: show.poster_path,
                    season: parseInt(season),
                    episode: parseInt(episode),
                    lastWatched: serverTimestamp(),
                }, { merge: true })

                // Track gamification event (once per page load)
                if (!hasTrackedGamification.current) {
                    hasTrackedGamification.current = true

                    // Initialize profile if needed
                    await initializeGamificationProfile(user.uid)

                    // Track login/first watch event
                    await trackEvent(user.uid, 'login', {})

                    // Track TV episode started
                    await trackEvent(user.uid, 'tv_episode_completed', {
                        showId: showId,
                        title: show.name,
                        season: parseInt(season),
                        episode: parseInt(episode),
                        duration: 45, // Approximate episode duration
                        genres: show.genres?.map(g => g.name) || []
                    })
                }
            } catch (error) {
                console.error('Failed to track history:', error)
            }
        }
        trackHistory()
    }, [user, show, showId, season, episode])

    // Progress Tracking
    useEffect(() => {
        if (!user || !show || !showId || !db) return

        const episodeId = `tv_${showId}_s${season}_e${episode}`
        const showProgressId = `tv_${showId}`

        let previousDuration = 0
        const progressRef = doc(db, 'users', user.uid, 'progress', episodeId)
        getDoc(progressRef).then(snap => {
            if (snap.exists()) {
                previousDuration = snap.data().duration || 0
            }
        })

        const startTime = Date.now()
        const interval = setInterval(async () => {
            const sessionMinutes = (Date.now() - startTime) / 1000 / 60
            const totalDuration = previousDuration + sessionMinutes
            const episodeRuntime = (show.episode_run_time && show.episode_run_time[0]) || 45

            const metadata = {
                title: show.name,
                posterPath: show.poster_path,
                season: parseInt(season),
                episode: parseInt(episode),
                genres: show.genres?.map(g => g.name) || []
            }

            // Update Episode Progress
            await updateWatchProgress(
                user.uid,
                episodeId,
                'episode',
                totalDuration,
                episodeRuntime,
                metadata
            )

            // Update Show Progress (mirroring current episode)
            // This allows the Show Card to display the progress of the last watched episode
            await updateWatchProgress(
                user.uid,
                showProgressId,
                'episode', // Treat show progress as episode progress for visual consistency
                totalDuration,
                episodeRuntime,
                {
                    ...metadata,
                    lastWatchedEpisode: episodeId
                }
            )

        }, 30000) // Update every 30 seconds

        return () => clearInterval(interval)
    }, [user, show, showId, season, episode])

    const [isCreatingRoom, setIsCreatingRoom] = useState(false)

    const handleHost = async () => {
        if (!show || !db || !showId) return
        setIsCreatingRoom(true)

        try {
            const newRoomRef = doc(collection(db, 'rooms'))

            // Create a timeout promise
            const timeout = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Connection timed out.')), 5000)
            )

            // Race the setDoc against the timeout
            await Promise.race([
                setDoc(newRoomRef, {
                    movieId: showId,
                    movieTitle: show.name,
                    type: 'tv',
                    season: parseInt(season),
                    episode: parseInt(episode),
                    createdAt: serverTimestamp(),
                    lastActive: serverTimestamp(),
                    status: 'playing',
                    hostId: user?.uid || 'anonymous',
                }),
                timeout
            ])

            router.push(`/host?id=${newRoomRef.id}`)
        } catch (error: any) {
            console.error('Error creating room:', error)
            alert(`Failed to create party room. Error: ${error.message}`)
        } finally {
            setIsCreatingRoom(false)
        }
    }

    const currentSeason = show?.seasons?.find(s => s.season_number === parseInt(season))
    const hasNextEpisode = currentSeason && parseInt(episode) < currentSeason.episode_count
    const hasPrevEpisode = parseInt(episode) > 1

    const goToEpisode = (ep: number) => {
        setShowAutoplay(false)
        router.push(`/watch/tv?id=${showId}&s=${season}&e=${ep}`)
    }

    // Autoplay timer - trigger autoplay overlay after approximate episode duration
    useEffect(() => {
        // Load autoplay preference
        const savedPref = localStorage.getItem('autoplay_enabled')
        if (savedPref !== null) {
            setAutoplayEnabled(savedPref === 'true')
        }

        // Reset state when episode changes
        setShowAutoplay(false)
        watchStartTime.current = Date.now()

        if (!hasNextEpisode || !autoplayEnabled || !show) return

        // Estimate episode duration (use runtime if available, otherwise 45 min default)
        const episodeRuntime = (show.episode_run_time?.[0] || 45) * 60 * 1000 // Convert to ms
        // Trigger autoplay prompt 2 minutes before end (simulating credits)
        const triggerTime = Math.max(episodeRuntime - 120000, 60000) // At least 1 minute

        const timer = setTimeout(() => {
            setShowAutoplay(true)
        }, triggerTime)

        return () => clearTimeout(timer)
    }, [showId, season, episode, hasNextEpisode, autoplayEnabled, show])

    const handleAutoplayNext = () => {
        if (hasNextEpisode) {
            goToEpisode(parseInt(episode) + 1)
        }
    }

    const handleAutoplayCancel = () => {
        setShowAutoplay(false)
        // Optionally disable autoplay for this session
        localStorage.setItem('autoplay_enabled', 'false')
        setAutoplayEnabled(false)
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        )
    }

    if (!showId) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center text-white">
                Show not found
            </div>
        )
    }

    // Vidsrc.cc embed URL for TV shows

    const getEmbedUrl = () => {
        switch (server) {
            case 'vidsrc.cc': return `https://vidsrc.cc/v2/embed/tv/${showId}/${season}/${episode}`
            case 'vidsrc.to': return `https://vidsrc.to/embed/tv/${showId}/${season}/${episode}`
            case 'vidsrc.xyz': return `https://vidsrc.xyz/embed/tv/${showId}/${season}/${episode}`
            case 'embed.su': return `https://embed.su/embed/tv/${showId}/${season}/${episode}`
            case 'superembed': return `https://multiembed.mov/?video_id=${showId}&tmdb=1&s=${season}&e=${episode}`
            case 'autoembed': return `https://player.autoembed.cc/embed/tv/${showId}/${season}/${episode}`
            default: return `https://vidsrc.cc/v2/embed/tv/${showId}/${season}/${episode}`
        }
    }

    const getSandboxAttribute = () => {
        if (server === 'vidsrc.cc') {
            return 'allow-forms allow-scripts allow-same-origin' // Strict (No popups)
        }
        // Other servers detect sandboxing and break. We must disable it for them to work.
        return undefined
    }

    return (
        <div className="min-h-screen bg-black relative group">
            <PlayerOverlay
                title={show?.name || 'Loading...'}
                subTitle={`Season ${season} • Episode ${episode}`}
                currentServer={server}
                onServerChange={setServer}
                onBack={() => router.back()}
                episodeNav={{
                    current: parseInt(episode),
                    onNext: () => hasNextEpisode && goToEpisode(parseInt(episode) + 1),
                    onPrev: () => hasPrevEpisode && goToEpisode(parseInt(episode) - 1),
                    hasNext: !!hasNextEpisode,
                    hasPrev: hasPrevEpisode
                }}
                onHostParty={handleHost}
                isCreatingParty={isCreatingRoom}
                autoplayEnabled={autoplayEnabled}
                onAutoplayChange={(enabled) => {
                    setAutoplayEnabled(enabled)
                    localStorage.setItem('autoplay_enabled', String(enabled))
                }}
            />

            {/* Like/Dislike Buttons - Bottom Left */}
            {show && showId && (
                <div className="absolute bottom-6 left-6 z-40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-auto">
                    <div className="flex items-center gap-3 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2">
                        <span className="text-white/80 text-sm">Rate:</span>
                        <LikeDislikeButtons
                            tmdbId={parseInt(showId)}
                            type="tv"
                            title={show.name || 'Unknown'}
                            genres={show.genres || []}
                            size="medium"
                        />
                    </div>
                </div>
            )}

            {/* Video Player */}
            <div className="w-full h-screen">
                <iframe
                    key={server}
                    src={getEmbedUrl()}
                    className="w-full h-full"
                    sandbox={getSandboxAttribute()}
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    style={{ border: 'none' }}
                />
            </div>

            {/* Autoplay Overlay */}
            <AutoplayOverlay
                show={showAutoplay && !!hasNextEpisode}
                nextEpisode={{
                    season: parseInt(season),
                    episode: parseInt(episode) + 1
                }}
                onPlay={handleAutoplayNext}
                onCancel={handleAutoplayCancel}
                duration={15}
            />
        </div>
    )
}

export default function WatchTVPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        }>
            <WatchTVContent />
        </Suspense>
    )
}
