'use client'

import { useEffect, useState, Suspense, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getMovieDetails, MovieDetails } from '@/lib/tmdb'
import { doc, setDoc, serverTimestamp, onSnapshot, collection, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import PlayerOverlay from '@/components/PlayerOverlay'
import LikeDislikeButtons from '@/components/LikeDislikeButtons'
import { trackEvent, initializeGamificationProfile, updateWatchProgress } from '@/lib/gamification'

function WatchMovieContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { user, userProfile } = useAuth()
    const [movie, setMovie] = useState<MovieDetails | null>(null)
    const [loading, setLoading] = useState(true)

    const movieId = searchParams.get('id')

    useEffect(() => {
        async function fetchMovie() {
            if (!movieId) {
                setLoading(false)
                return
            }
            try {
                const data = await getMovieDetails(movieId)
                setMovie(data)
            } catch (error) {
                console.error('Failed to fetch movie:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchMovie()
    }, [movieId])

    // Track watch history and gamification
    const hasTrackedGamification = useRef(false)

    useEffect(() => {
        async function trackHistory() {
            if (!user || !movie || !db || !movieId) return
            try {
                // Track watch history
                const historyRef = doc(db, 'users', user.uid, 'watchHistory', `movie_${movieId}`)
                await setDoc(historyRef, {
                    type: 'movie',
                    tmdbId: movieId,
                    title: movie.title,
                    posterPath: movie.poster_path,
                    lastWatched: serverTimestamp(),
                }, { merge: true })

                // Track gamification event (once per page load)
                if (!hasTrackedGamification.current) {
                    hasTrackedGamification.current = true

                    // Initialize profile if needed
                    await initializeGamificationProfile(user.uid)

                    // Track login/first watch event
                    await trackEvent(user.uid, 'login', {})


                }
            } catch (error) {
                console.error('Failed to track history:', error)
            }
        }
        trackHistory()
    }, [user, movie, movieId])

    // Easter Egg: The Passion of the Christ (ID: 615)
    const startTime = useRef(Date.now())
    const hasTriggeredEasterEgg = useRef(false)

    useEffect(() => {
        // Reset timer on movie change
        startTime.current = Date.now()
        hasTriggeredEasterEgg.current = false
    }, [movieId])

    useEffect(() => {
        if (movieId !== '615' || !user) return

        const interval = setInterval(async () => {
            const timeSpentMinutes = (Date.now() - startTime.current) / 1000 / 60

            if (timeSpentMinutes >= 110 && !hasTriggeredEasterEgg.current) {
                hasTriggeredEasterEgg.current = true
                await trackEvent(user.uid, 'passion_of_christ_completed', {})
                // Optional: Show a toast or notification here if you have a UI for it
                console.log('Easter egg triggered: Disciple tag earned')
            }
        }, 60000) // Check every minute

        return () => clearInterval(interval)

    }, [movieId, user])

    useEffect(() => {
        if (!user || !movie || !movieId || !db) return

        // Initial fetch of progress to get previous duration could be done here,
        // but for simplicity we'll just start tracking "session time" and add it to whatever is in DB
        // via a transaction or just read-modify-write in the interval.
        // Actually updateWatchProgress overwrites 'duration'. 
        // So we MUST know the previous duration.

        let previousDuration = 0
        const progressRef = doc(db, 'users', user.uid, 'progress', `movie_${movieId}`)
        getDoc(progressRef).then(snap => {
            if (snap.exists()) {
                previousDuration = snap.data().duration || 0
            }
        })

        const startTime = Date.now()
        const interval = setInterval(async () => {
            const sessionMinutes = (Date.now() - startTime) / 1000 / 60
            const totalDuration = previousDuration + sessionMinutes
            const movieRuntime = movie.runtime || 120

            await updateWatchProgress(
                user.uid,
                `movie_${movieId}`,
                'movie',
                totalDuration,
                movieRuntime,
                {
                    title: movie.title,
                    posterPath: movie.poster_path,
                    year: movie.release_date ? new Date(movie.release_date).getFullYear() : null,
                    genres: movie.genres?.map(g => g.name) || []
                }
            )
        }, 30000) // Update every 30 seconds

        return () => clearInterval(interval)
    }, [user, movie, movieId])

    // Room state
    const roomId = searchParams.get('room')
    const [isHost, setIsHost] = useState(false)
    const [roomData, setRoomData] = useState<any>(null)

    // Initialize room or check status
    useEffect(() => {
        if (!roomId || !db) return

        const unsub = onSnapshot(doc(db, 'rooms', roomId), (doc) => {
            if (doc.exists()) {
                setRoomData(doc.data())
            }
        })
        return () => unsub()
    }, [roomId])

    const [isCreatingRoom, setIsCreatingRoom] = useState(false)

    const handleHost = async () => {
        if (!movie || !db || !movieId) return
        setIsCreatingRoom(true)

        try {
            const newRoomRef = doc(collection(db, 'rooms'))

            // Create a timeout promise
            const timeout = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Connection timed out. \n\nPOSSIBLE CAUSE: You have not clicked "Create Database" in the Firebase Console -> Firestore Database section.\n\nPlease go to Firebase Console, create the database (in Test Mode), and try again.')), 5000)
            )

            // Race the setDoc against the timeout
            await Promise.race([
                setDoc(newRoomRef, {
                    movieId,
                    movieTitle: movie.title,
                    type: 'movie',
                    createdAt: serverTimestamp(),
                    lastActive: serverTimestamp(),
                    status: 'playing',
                    hostId: user?.uid || 'anonymous',
                }),
                timeout
            ])

            setIsHost(true)
            router.push(`/host?id=${newRoomRef.id}`)
        } catch (error: any) {
            console.error('Error creating room:', error)
            alert(`Failed to create party room. Error: ${error.message}\n\nMake sure your Firestore Database rules are set to Test Mode (allow read, write: if true;).`)
        } finally {
            setIsCreatingRoom(false)
        }
    }

    // Handle auto-hosting from details page
    useEffect(() => {
        if (searchParams.get('action') === 'host' && !roomId && !isHost && movie && db) {
            handleHost()
        }
    }, [searchParams, roomId, isHost, movie])

    // Server state
    const [server, setServer] = useState<string>('vidsrc.cc')

    const getEmbedUrl = () => {
        if (!movieId) return ''
        switch (server) {
            case 'vidsrc.cc':
                return `https://vidsrc.cc/v2/embed/movie/${movieId}`
            case 'vidsrc.to':
                return `https://vidsrc.to/embed/movie/${movieId}`
            case 'vidsrc.xyz':
                return `https://vidsrc.xyz/embed/movie/${movieId}`
            case 'embed.su':
                return `https://embed.su/embed/movie/${movieId}`
            case 'superembed':
                return `https://multiembed.mov/?video_id=${movieId}&tmdb=1`
            case 'autoembed':
                return `https://player.autoembed.cc/embed/movie/${movieId}`
            default:
                return `https://vidsrc.cc/v2/embed/movie/${movieId}`
        }
    }

    const getSandboxAttribute = () => {
        if (server === 'vidsrc.cc') {
            return 'allow-forms allow-scripts allow-same-origin' // Strict
        }
        return undefined
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        )
    }

    if (!movieId) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center text-white">
                Movie not found
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-black relative group">
            <PlayerOverlay
                title={movie?.title || 'Loading...'}
                subTitle={movie?.release_date?.split('-')[0]}
                currentServer={server}
                onServerChange={setServer}
                onBack={() => router.back()}
                isHost={!!roomId}
                roomId={roomId || undefined}
                onHostParty={!roomId ? handleHost : undefined}
                isCreatingParty={isCreatingRoom}
            />

            {/* Like/Dislike Buttons - Bottom Left */}
            {movie && movieId && (
                <div className="absolute bottom-6 left-6 z-40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-auto">
                    <div className="flex items-center gap-3 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2">
                        <span className="text-white/80 text-sm">Rate:</span>
                        <LikeDislikeButtons
                            tmdbId={parseInt(movieId)}
                            type="movie"
                            title={movie.title || 'Unknown'}
                            genres={movie.genres || []}
                            size="medium"
                        />
                    </div>
                </div>
            )}

            {/* Video Player */}
            <div className="w-full h-screen">
                <iframe
                    key={server} // Force re-render on server change
                    src={getEmbedUrl()}
                    className="w-full h-full"
                    sandbox={getSandboxAttribute()}
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    style={{ border: 'none' }}
                />
            </div>
        </div>
    )
}

export default function WatchMoviePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        }>
            <WatchMovieContent />
        </Suspense>
    )
}
