'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ContentCard from '@/components/ContentCard'
import { searchMulti, MediaItem } from '@/lib/tmdb'

function SearchResults() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function search() {
      if (!query.trim()) {
        setResults([])
        return
      }
      setLoading(true)
      try {
        const data = await searchMulti(query)
        // Filter to only movies and TV shows
        setResults(data.results.filter(item => 
          item.media_type === 'movie' || item.media_type === 'tv'
        ))
      } catch (error) {
        console.error('Search failed:', error)
      } finally {
        setLoading(false)
      }
    }
    search()
  }, [query])

  return (
    <main className="min-h-screen bg-background pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">
          {query ? `Results for "${query}"` : 'Search'}
        </h1>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {results.map((item) => (
              <ContentCard
                key={item.id}
                id={item.id}
                title={item.title || item.name || 'Unknown'}
                posterPath={item.poster_path}
                type={item.media_type === 'tv' ? 'tv' : 'movie'}
                rating={item.vote_average}
                year={(item.release_date || item.first_air_date)?.split('-')[0]}
              />
            ))}
          </div>
        ) : query ? (
          <p className="text-gray-400 text-center py-12">No results found for "{query}"</p>
        ) : (
          <p className="text-gray-400 text-center py-12">Enter a search term to find movies and TV shows</p>
        )}
      </div>
    </main>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
      </div>
    }>
      <SearchResults />
    </Suspense>
  )
}
