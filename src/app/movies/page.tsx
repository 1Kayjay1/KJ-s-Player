'use client'

import { useEffect, useState } from 'react'
import { getPopularMovies, MediaItem } from '@/lib/tmdb'
import Navbar from '@/components/Navbar'
import ContentCard from '@/components/ContentCard'

export default function MoviesPage() {
    const [movies, setMovies] = useState<MediaItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadMovies() {
            try {
                const data = await getPopularMovies()
                setMovies(data.results)
            } catch (error) {
                console.error('Failed to load movies:', error)
            } finally {
                setLoading(false)
            }
        }
        loadMovies()
    }, [])

    return (
        <div className="min-h-screen bg-background text-white pb-20">
            <Navbar />
            <div className="pt-24 px-4 max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">Popular Movies</h1>

                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {movies.map((movie) => (
                            <ContentCard
                                key={movie.id}
                                id={movie.id}
                                title={movie.title || 'Unknown'}
                                posterPath={movie.poster_path}
                                type="movie"
                                rating={movie.vote_average}
                                year={(movie.release_date)?.split('-')[0]}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
