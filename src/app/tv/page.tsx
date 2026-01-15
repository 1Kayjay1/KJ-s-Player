'use client'

import { useEffect, useState } from 'react'
import { getPopularTV, MediaItem } from '@/lib/tmdb'
import Navbar from '@/components/Navbar'
import ContentCard from '@/components/ContentCard'

export default function TVShowsPage() {
    const [shows, setShows] = useState<MediaItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadShows() {
            try {
                const data = await getPopularTV()
                setShows(data.results)
            } catch (error) {
                console.error('Failed to load TV shows:', error)
            } finally {
                setLoading(false)
            }
        }
        loadShows()
    }, [])

    return (
        <div className="min-h-screen bg-background text-white pb-20">
            <Navbar />
            <div className="pt-24 px-4 max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Popular TV Shows</h1>

                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {shows.map((show) => (
                            <ContentCard
                                key={show.id}
                                id={show.id}
                                title={show.name || 'Unknown'}
                                posterPath={show.poster_path}
                                type="tv"
                                rating={show.vote_average}
                                year={(show.first_air_date)?.split('-')[0]}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
