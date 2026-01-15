/**
 * PERSONALIZED RECOMMENDATION ALGORITHM
 * 
 * Analyzes user watch history AND ratings (likes/dislikes) to provide 
 * personalized content recommendations.
 * Falls back to trending content for new users.
 */

import { db } from './firebase'
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore'
import {
    getMovieDetails,
    getTVDetails,
    discoverMovies,
    discoverTV,
    getTrending,
    MediaItem,
    MovieDetails,
    TVDetails
} from './tmdb'
import { getGenrePreferences, getDislikedContentIds, getLikedContentIds } from './ratings'

interface WatchHistoryItem {
    id: string
    tmdbId: string
    type: 'movie' | 'tv'
    title?: string
    posterPath?: string
}

interface GenreScore {
    id: number
    name: string
    score: number
}

interface RecommendationResult {
    items: MediaItem[]
    basedOn: 'personalized' | 'trending'
    topGenres: string[]
    preferredType: 'movie' | 'tv' | 'mixed'
}

/**
 * Get personalized recommendations for a user
 */
export async function getPersonalizedRecommendations(
    userId: string,
    maxResults: number = 20
): Promise<RecommendationResult> {
    if (!db) {
        return getFallbackRecommendations(maxResults)
    }

    try {
        // 1. Fetch user's watch history (up to 50 items for analysis)
        const historyRef = collection(db, 'users', userId, 'watchHistory')
        const q = query(historyRef, orderBy('lastWatched', 'desc'), limit(50))
        const snapshot = await getDocs(q)

        if (snapshot.empty) {
            return getFallbackRecommendations(maxResults)
        }

        const historyItems: WatchHistoryItem[] = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as WatchHistoryItem))

        // 2. Deduplicate by tmdbId
        const uniqueItems = new Map<string, WatchHistoryItem>()
        for (const item of historyItems) {
            if (!uniqueItems.has(item.tmdbId)) {
                uniqueItems.set(item.tmdbId, item)
            }
        }
        const watchHistory = Array.from(uniqueItems.values())

        // 2.5 Fetch user's ratings and genre preferences
        const [dislikedIds, likedIds, ratingGenrePrefs] = await Promise.all([
            getDislikedContentIds(userId),
            getLikedContentIds(userId),
            getGenrePreferences(userId)
        ])

        // Build set of IDs to exclude (watched + disliked)
        const watchedIds = new Set<number>(watchHistory.map(item => parseInt(item.tmdbId)))
        // Add disliked content to exclusion list
        dislikedIds.forEach(id => watchedIds.add(id))

        // Get disliked genres (negative score from ratings)
        const dislikedGenres = new Set<number>(
            ratingGenrePrefs.filter(p => p.score < -1).map(p => p.genreId)
        )

        // 3. Analyze watch history to build genre preferences
        const genreScores = new Map<number, GenreScore>()
        let movieCount = 0
        let tvCount = 0

        // First, apply rating-based genre preferences (strong signal)
        for (const pref of ratingGenrePrefs) {
            // Each like/dislike is worth 3x a watch
            genreScores.set(pref.genreId, {
                id: pref.genreId,
                name: pref.genreName,
                score: pref.score * 3
            })
        }

        // Fetch details for watched content (limit to recent 20 for performance)
        const itemsToAnalyze = watchHistory.slice(0, 20)
        const detailPromises = itemsToAnalyze.map(async (item, index) => {
            try {
                // Weight: more recent items get higher weight
                const recencyWeight = 1 + (20 - index) * 0.1 // 1.0 to 3.0

                if (item.type === 'movie') {
                    movieCount++
                    const details = await getMovieDetails(item.tmdbId)
                    return { details, type: 'movie', weight: recencyWeight }
                } else {
                    tvCount++
                    const details = await getTVDetails(item.tmdbId)
                    return { details, type: 'tv', weight: recencyWeight }
                }
            } catch (error) {
                // Content might have been removed from TMDB
                return null
            }
        })

        const detailsResults = await Promise.all(detailPromises)

        // Build genre scores
        for (const result of detailsResults) {
            if (!result || !result.details.genres) continue

            for (const genre of result.details.genres) {
                const existing = genreScores.get(genre.id)
                if (existing) {
                    existing.score += result.weight
                } else {
                    genreScores.set(genre.id, {
                        id: genre.id,
                        name: genre.name,
                        score: result.weight
                    })
                }
            }
        }

        // 4. Sort genres by score
        const sortedGenres = Array.from(genreScores.values())
            .sort((a, b) => b.score - a.score)

        if (sortedGenres.length === 0) {
            return getFallbackRecommendations(maxResults)
        }

        // 5. Determine content type preference
        const preferredType: 'movie' | 'tv' | 'mixed' =
            movieCount > tvCount * 1.5 ? 'movie' :
                tvCount > movieCount * 1.5 ? 'tv' : 'mixed'

        // 6. Fetch recommendations based on top genres (excluding heavily disliked ones)
        const recommendations: MediaItem[] = []
        const usedGenreIds = new Set<number>()
        // Filter out disliked genres from top genres
        const topGenres = sortedGenres
            .filter(g => !dislikedGenres.has(g.id) && g.score > 0)
            .slice(0, 3)

        // Get recommendations for each top genre
        for (const genre of topGenres) {
            usedGenreIds.add(genre.id)

            const remaining = maxResults - recommendations.length
            if (remaining <= 0) break

            try {
                if (preferredType === 'movie' || preferredType === 'mixed') {
                    const movieRecs = await discoverMovies(genre.id)
                    const filtered = movieRecs.results
                        .filter(item => !watchedIds.has(item.id))
                        .slice(0, Math.ceil(remaining / 2))

                    for (const item of filtered) {
                        if (!recommendations.some(r => r.id === item.id)) {
                            recommendations.push({ ...item, media_type: 'movie' })
                        }
                    }
                }

                if (preferredType === 'tv' || preferredType === 'mixed') {
                    const tvRecs = await discoverTV(genre.id)
                    const filtered = tvRecs.results
                        .filter(item => !watchedIds.has(item.id))
                        .slice(0, Math.ceil(remaining / 2))

                    for (const item of filtered) {
                        if (!recommendations.some(r => r.id === item.id)) {
                            recommendations.push({ ...item, media_type: 'tv' })
                        }
                    }
                }
            } catch (error) {
                console.error(`Failed to fetch recommendations for genre ${genre.name}:`, error)
            }
        }

        // 7. If we still need more, add trending content
        if (recommendations.length < maxResults) {
            const trending = await getTrending()
            const filtered = trending.results
                .filter(item => {
                    const mediaType = item.media_type
                    if (mediaType !== 'movie' && mediaType !== 'tv') return false
                    if (watchedIds.has(item.id)) return false
                    if (recommendations.some(r => r.id === item.id)) return false
                    return true
                })
                .slice(0, maxResults - recommendations.length)

            recommendations.push(...filtered)
        }

        // 8. Shuffle recommendations slightly to add variety
        // (Keep first few as they're most relevant, shuffle the rest)
        const topRecs = recommendations.slice(0, 5)
        const rest = recommendations.slice(5)
        for (let i = rest.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [rest[i], rest[j]] = [rest[j], rest[i]]
        }

        return {
            items: [...topRecs, ...rest].slice(0, maxResults),
            basedOn: 'personalized',
            topGenres: topGenres.map(g => g.name),
            preferredType
        }

    } catch (error) {
        console.error('Error generating recommendations:', error)
        return getFallbackRecommendations(maxResults)
    }
}

/**
 * Fallback to trending content for new users or on error
 */
async function getFallbackRecommendations(maxResults: number): Promise<RecommendationResult> {
    try {
        const trending = await getTrending()
        const filtered = trending.results
            .filter(item => item.media_type === 'movie' || item.media_type === 'tv')
            .slice(0, maxResults)

        return {
            items: filtered,
            basedOn: 'trending',
            topGenres: [],
            preferredType: 'mixed'
        }
    } catch (error) {
        console.error('Error fetching trending:', error)
        return {
            items: [],
            basedOn: 'trending',
            topGenres: [],
            preferredType: 'mixed'
        }
    }
}

/**
 * Get a simple explanation of why content was recommended
 */
export function getRecommendationReason(result: RecommendationResult): string {
    if (result.basedOn === 'trending') {
        return "🔥 Popular right now"
    }

    if (result.topGenres.length === 0) {
        return "✨ Recommended for you"
    }

    const genres = result.topGenres.slice(0, 2).join(' & ')
    const typeEmoji = result.preferredType === 'movie' ? '🎬' :
        result.preferredType === 'tv' ? '📺' : '🎭'

    return `${typeEmoji} Because you like ${genres}`
}
