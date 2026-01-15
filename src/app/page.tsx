'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import HeroBanner from '@/components/HeroBanner'
import ContentRow from '@/components/ContentRow'
import { getTrending, getPopularMovies, getPopularTV, getTopRatedMovies, getTopRatedTV } from '@/lib/tmdb'
import { useAuth } from '@/lib/auth-context'
import { getPersonalizedRecommendations, getRecommendationReason } from '@/lib/recommendations'

interface ContentItem {
  id: number
  title?: string
  name?: string
  overview?: string
  poster_path: string | null
  backdrop_path: string | null
  vote_average?: number
  release_date?: string
  first_air_date?: string
  media_type?: 'movie' | 'tv'
}

export default function Home() {
  const { user } = useAuth()
  const [trending, setTrending] = useState<ContentItem[]>([])
  const [popularMovies, setPopularMovies] = useState<ContentItem[]>([])
  const [popularTV, setPopularTV] = useState<ContentItem[]>([])
  const [topMovies, setTopMovies] = useState<ContentItem[]>([])
  const [topTV, setTopTV] = useState<ContentItem[]>([])
  const [forYou, setForYou] = useState<ContentItem[]>([])
  const [forYouReason, setForYouReason] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchContent() {
      try {
        const [trendingData, moviesData, tvData, topMoviesData, topTVData] = await Promise.all([
          getTrending(),
          getPopularMovies(),
          getPopularTV(),
          getTopRatedMovies(),
          getTopRatedTV(),
        ])
        // Filter trending to only movies/TV (exclude people) and cast properly
        const filteredTrending = (trendingData.results || []).filter(
          (item: any) => item.media_type === 'movie' || item.media_type === 'tv'
        ) as ContentItem[]
        setTrending(filteredTrending)
        setPopularMovies((moviesData.results || []) as ContentItem[])
        setPopularTV((tvData.results || []) as ContentItem[])
        setTopMovies((topMoviesData.results || []) as ContentItem[])
        setTopTV((topTVData.results || []) as ContentItem[])
      } catch (error) {
        console.error('Failed to fetch content:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchContent()
  }, [])

  // Fetch personalized recommendations when user is logged in
  useEffect(() => {
    async function fetchRecommendations() {
      if (!user) {
        setForYou([])
        setForYouReason('')
        return
      }
      try {
        const result = await getPersonalizedRecommendations(user.uid, 15)
        // Cast to ContentItem (adding media_type which is already set by the service)
        setForYou(result.items as unknown as ContentItem[])
        setForYouReason(getRecommendationReason(result))
      } catch (error) {
        console.error('Failed to fetch recommendations:', error)
      }
    }
    fetchRecommendations()
  }, [user])

  // Get featured item for hero banner
  const featured = trending[0]

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      {featured && (
        <HeroBanner
          id={featured.id}
          title={featured.title || featured.name || 'Unknown'}
          overview={featured.overview || ''}
          backdropPath={featured.backdrop_path}
          type={featured.media_type === 'tv' ? 'tv' : 'movie'}
        />
      )}

      <div className="-mt-32 relative z-10">
        <ContentRow
          title="Trending Now"
          items={trending}
          type="movie"
        />

        {/* Personalized Recommendations - only show if logged in and has recommendations */}
        {forYou.length > 0 && (
          <div className="mb-8">
            <div className="px-4 mb-3">
              <h2 className="text-white text-lg md:text-xl font-semibold flex items-center gap-2">
                ⚡ For You
              </h2>
              {forYouReason && (
                <p className="text-sm text-gray-400 mt-1">{forYouReason}</p>
              )}
            </div>
            <ContentRow
              title=""
              items={forYou}
              type="movie"
            />
          </div>
        )}
        <ContentRow
          title="Popular Movies"
          items={popularMovies}
          type="movie"
        />

        <ContentRow
          title="Popular TV Shows"
          items={popularTV}
          type="tv"
        />

        <ContentRow
          title="Top Rated Movies"
          items={topMovies}
          type="movie"
        />

        <ContentRow
          title="Top Rated TV Shows"
          items={topTV}
          type="tv"
        />
      </div>
    </main>
  )
}
