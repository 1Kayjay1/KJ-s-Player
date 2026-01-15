'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import { getTVDetails, TVDetails, getImageUrl } from '@/lib/tmdb'

function TVDetailPageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [show, setShow] = useState<TVDetails | null>(null)
    const [selectedSeason, setSelectedSeason] = useState(1)
    const [loading, setLoading] = useState(true)

    const showId = searchParams.get('id')

    useEffect(() => {
        async function fetchShow() {
            if (!showId) {
                setLoading(false)
                return
            }
            try {
                const data = await getTVDetails(showId)
                setShow(data)
                // Set first valid season
                const firstSeason = data.seasons?.find(s => s.season_number > 0)
                if (firstSeason) setSelectedSeason(firstSeason.season_number)
            } catch (error) {
                console.error('Failed to fetch show:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchShow()
    }, [showId])

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        )
    }

    if (!show) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p className="text-white">Show not found</p>
            </div>
        )
    }

    const currentSeason = show.seasons?.find(s => s.season_number === selectedSeason)

    return (
        <main className="min-h-screen bg-background">
            <Navbar />

            {/* Hero backdrop */}
            <div className="relative h-[60vh] md:h-[70vh]">
                <Image
                    src={getImageUrl(show.backdrop_path, 'original')}
                    alt={show.name || ''}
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
                            src={getImageUrl(show.poster_path, 'w500')}
                            alt={show.name || ''}
                            width={256}
                            height={384}
                            className="rounded-lg shadow-2xl"
                        />
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{show.name}</h1>

                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400 mb-4">
                            <span className="text-green-500 font-semibold">{Math.round((show.vote_average || 0) * 10)}% Match</span>
                            <span>{show.first_air_date?.split('-')[0]}</span>
                            <span>{show.number_of_seasons} Season{show.number_of_seasons !== 1 ? 's' : ''}</span>
                        </div>

                        {show.genres && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {show.genres.map((genre) => (
                                    <span key={genre.id} className="px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                                        {genre.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        <p className="text-gray-300 mb-6 leading-relaxed">{show.overview}</p>

                        <div className="flex flex-wrap gap-3 mb-8">
                            <button
                                onClick={() => router.push(`/watch/tv?id=${show.id}&s=${selectedSeason}&e=1`)}
                                className="flex items-center gap-2 px-8 py-3 bg-white hover:bg-gray-200 text-black font-semibold rounded transition"
                            >
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                Play S{selectedSeason} E1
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

                {/* Seasons */}
                {show.seasons && show.seasons.length > 0 && (
                    <div className="mt-8">
                        <div className="flex items-center gap-4 mb-4">
                            <h2 className="text-xl font-semibold text-white">Episodes</h2>
                            <select
                                value={selectedSeason}
                                onChange={(e) => setSelectedSeason(Number(e.target.value))}
                                className="bg-gray-800 text-white px-4 py-2 rounded border border-gray-600 focus:outline-none focus:border-white"
                            >
                                {show.seasons.filter(s => s.season_number > 0).map((season) => (
                                    <option key={season.id} value={season.season_number}>
                                        Season {season.season_number}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {currentSeason && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                {Array.from({ length: currentSeason.episode_count }, (_, i) => i + 1).map((ep) => (
                                    <button
                                        key={ep}
                                        onClick={() => router.push(`/watch/tv?id=${show.id}&s=${selectedSeason}&e=${ep}`)}
                                        className="bg-gray-800 hover:bg-gray-700 rounded p-4 text-left transition"
                                    >
                                        <span className="text-white font-medium">Episode {ep}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    )
}

export default function TVDetailPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        }>
            <TVDetailPageContent />
        </Suspense>
    )
}
