'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import { getMovieDetails, MovieDetails, getImageUrl } from '@/lib/tmdb'

function MovieDetailPageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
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

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        )
    }

    if (!movie) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p className="text-white">Movie not found</p>
            </div>
        )
    }

    const formatRuntime = (minutes: number) => {
        const h = Math.floor(minutes / 60)
        const m = minutes % 60
        return `${h}h ${m}m`
    }

    return (
        <main className="min-h-screen bg-background">
            <Navbar />

            {/* Hero backdrop */}
            <div className="relative h-[60vh] md:h-[70vh]">
                <Image
                    src={getImageUrl(movie.backdrop_path, 'original')}
                    alt={movie.title || ''}
                    fill
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent" />
            </div>

            {/* Content */}
            <div className="relative -mt-48 z-10 px-4 md:px-12 max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Poster */}
                    <div className="flex-shrink-0 w-48 md:w-64 mx-auto md:mx-0">
                        <Image
                            src={getImageUrl(movie.poster_path, 'w500')}
                            alt={movie.title || ''}
                            width={256}
                            height={384}
                            className="rounded-lg shadow-2xl"
                        />
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{movie.title}</h1>

                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400 mb-4">
                            <span className="text-green-500 font-semibold">{Math.round((movie.vote_average || 0) * 10)}% Match</span>
                            <span>{movie.release_date?.split('-')[0]}</span>
                            {movie.runtime && <span>{formatRuntime(movie.runtime)}</span>}
                        </div>

                        {movie.genres && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {movie.genres.map((genre) => (
                                    <span key={genre.id} className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                                        {genre.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        <p className="text-gray-300 mb-6 leading-relaxed">{movie.overview}</p>

                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => router.push(`/watch/movie?id=${movie.id}`)}
                                className="flex items-center gap-2 px-8 py-3 bg-white hover:bg-gray-200 text-black font-semibold rounded transition"
                            >
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                Play
                            </button>

                            <button
                                onClick={() => router.push(`/watch/movie?id=${movie.id}&action=host`)}
                                className="flex items-center gap-2 px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded transition shadow-lg shadow-purple-900/20"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Host Party
                            </button>

                            <button className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded transition">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                My List
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}

export default function MovieDetailPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        }>
            <MovieDetailPageContent />
        </Suspense>
    )
}
