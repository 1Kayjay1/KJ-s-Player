const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

export const getImageUrl = (path: string | null, size: 'w500' | 'w780' | 'original' = 'w500') => {
  if (!path) return '/placeholder.jpg'
  return `${TMDB_IMAGE_BASE}/${size}${path}`
}

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`)
  url.searchParams.set('api_key', TMDB_API_KEY || '')
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value))

  const res = await fetch(url.toString())
  if (!res.ok) {
    console.error(`TMDB API error: ${res.status} for URL: ${url.toString()}`)
    throw new Error(`TMDB API error: ${res.status}`)
  }
  return res.json()
}

export const getTrending = (timeWindow: 'day' | 'week' = 'day') =>
  tmdbFetch<TMDBResponse>(`/trending/all/${timeWindow}`)

export const getPopularMovies = () =>
  tmdbFetch<TMDBResponse>('/movie/popular')

export const getPopularTV = () =>
  tmdbFetch<TMDBResponse>('/tv/popular')

export const getTopRatedMovies = () =>
  tmdbFetch<TMDBResponse>('/movie/top_rated')

export const getTopRatedTV = () =>
  tmdbFetch<TMDBResponse>('/tv/top_rated')

export const getMovieDetails = (id: string) =>
  tmdbFetch<MovieDetails>(`/movie/${id}`)

export const getTVDetails = (id: string) =>
  tmdbFetch<TVDetails>(`/tv/${id}`)

export const searchMulti = (query: string) =>
  tmdbFetch<TMDBResponse>('/search/multi', { query })

export const discoverMovies = (genreId?: number) =>
  tmdbFetch<TMDBResponse>('/discover/movie', genreId ? { with_genres: String(genreId) } : {})

export const discoverTV = (genreId?: number) =>
  tmdbFetch<TMDBResponse>('/discover/tv', genreId ? { with_genres: String(genreId) } : {})

// Types
export interface TMDBResponse {
  page: number
  results: MediaItem[]
  total_pages: number
  total_results: number
}

export interface MediaItem {
  id: number
  title?: string
  name?: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  media_type?: 'movie' | 'tv' | 'person'
  vote_average: number
  release_date?: string
  first_air_date?: string
}

export interface MovieDetails extends MediaItem {
  runtime: number
  genres: { id: number; name: string }[]
}

export interface TVDetails extends MediaItem {
  episode_run_time: number[]
  number_of_seasons: number
  seasons: Season[]
  genres: { id: number; name: string }[]
}

export interface Season {
  id: number
  season_number: number
  name: string
  episode_count: number
  poster_path: string | null
}
