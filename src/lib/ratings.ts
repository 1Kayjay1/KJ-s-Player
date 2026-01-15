/**
 * RATINGS SERVICE
 * 
 * Like/Dislike system for content that influences recommendations.
 * Stores user preferences to show more of what they like, less of what they dislike.
 */

import { db } from './firebase'
import {
    doc,
    setDoc,
    getDoc,
    getDocs,
    deleteDoc,
    collection,
    query,
    where,
    serverTimestamp,
    Timestamp
} from 'firebase/firestore'

// ==================== TYPES ====================

export type RatingType = 'like' | 'dislike' | null

export interface ContentRating {
    contentId: string
    tmdbId: number
    type: 'movie' | 'tv'
    title: string
    genres: number[]
    rating: 'like' | 'dislike'
    createdAt: Timestamp
}

export interface GenrePreference {
    genreId: number
    genreName: string
    likes: number
    dislikes: number
    score: number // likes - dislikes, used for sorting
}

// ==================== RATING FUNCTIONS ====================

/**
 * Rate a piece of content (like or dislike)
 */
export async function rateContent(
    userId: string,
    content: {
        tmdbId: number
        type: 'movie' | 'tv'
        title: string
        genres: { id: number; name: string }[]
    },
    rating: 'like' | 'dislike'
): Promise<boolean> {
    if (!db) return false

    try {
        const ratingId = `${content.type}_${content.tmdbId}`

        await setDoc(doc(db, 'users', userId, 'ratings', ratingId), {
            contentId: ratingId,
            tmdbId: content.tmdbId,
            type: content.type,
            title: content.title,
            genres: content.genres.map(g => g.id),
            rating,
            createdAt: serverTimestamp()
        })

        // Update genre preferences
        await updateGenrePreferences(userId, content.genres, rating)

        return true
    } catch (error) {
        console.error('Error rating content:', error)
        return false
    }
}

/**
 * Remove rating from content
 */
export async function removeRating(
    userId: string,
    tmdbId: number,
    type: 'movie' | 'tv'
): Promise<boolean> {
    if (!db) return false

    try {
        const ratingId = `${type}_${tmdbId}`

        // Get existing rating to update genre prefs
        const ratingDoc = await getDoc(doc(db, 'users', userId, 'ratings', ratingId))
        if (ratingDoc.exists()) {
            const data = ratingDoc.data() as ContentRating
            // Reverse the genre preference update
            await reverseGenrePreferences(userId, data.genres, data.rating)
        }

        await deleteDoc(doc(db, 'users', userId, 'ratings', ratingId))
        return true
    } catch (error) {
        console.error('Error removing rating:', error)
        return false
    }
}

/**
 * Get user's rating for specific content
 */
export async function getContentRating(
    userId: string,
    tmdbId: number,
    type: 'movie' | 'tv'
): Promise<RatingType> {
    if (!db) return null

    try {
        const ratingId = `${type}_${tmdbId}`
        const ratingDoc = await getDoc(doc(db, 'users', userId, 'ratings', ratingId))

        if (ratingDoc.exists()) {
            return ratingDoc.data().rating as RatingType
        }
        return null
    } catch (error) {
        console.error('Error getting rating:', error)
        return null
    }
}

/**
 * Get all user ratings
 */
export async function getAllRatings(userId: string): Promise<ContentRating[]> {
    if (!db) return []

    try {
        const ratingsRef = collection(db, 'users', userId, 'ratings')
        const snapshot = await getDocs(ratingsRef)

        return snapshot.docs.map(doc => doc.data() as ContentRating)
    } catch (error) {
        console.error('Error getting all ratings:', error)
        return []
    }
}

/**
 * Get liked content IDs (for filtering recommendations)
 */
export async function getLikedContentIds(userId: string): Promise<Set<number>> {
    if (!db) return new Set()

    try {
        const q = query(
            collection(db, 'users', userId, 'ratings'),
            where('rating', '==', 'like')
        )
        const snapshot = await getDocs(q)

        const ids = new Set<number>()
        snapshot.docs.forEach(doc => {
            ids.add(doc.data().tmdbId)
        })
        return ids
    } catch (error) {
        console.error('Error getting liked content:', error)
        return new Set()
    }
}

/**
 * Get disliked content IDs (for excluding from recommendations)
 */
export async function getDislikedContentIds(userId: string): Promise<Set<number>> {
    if (!db) return new Set()

    try {
        const q = query(
            collection(db, 'users', userId, 'ratings'),
            where('rating', '==', 'dislike')
        )
        const snapshot = await getDocs(q)

        const ids = new Set<number>()
        snapshot.docs.forEach(doc => {
            ids.add(doc.data().tmdbId)
        })
        return ids
    } catch (error) {
        console.error('Error getting disliked content:', error)
        return new Set()
    }
}

// ==================== GENRE PREFERENCES ====================

/**
 * Update genre preferences based on rating
 */
async function updateGenrePreferences(
    userId: string,
    genres: { id: number; name: string }[],
    rating: 'like' | 'dislike'
): Promise<void> {
    if (!db) return

    try {
        for (const genre of genres) {
            const prefRef = doc(db, 'users', userId, 'genrePreferences', String(genre.id))
            const prefDoc = await getDoc(prefRef)

            if (prefDoc.exists()) {
                const data = prefDoc.data()
                const likes = data.likes + (rating === 'like' ? 1 : 0)
                const dislikes = data.dislikes + (rating === 'dislike' ? 1 : 0)

                await setDoc(prefRef, {
                    genreId: genre.id,
                    genreName: genre.name,
                    likes,
                    dislikes,
                    score: likes - dislikes
                })
            } else {
                await setDoc(prefRef, {
                    genreId: genre.id,
                    genreName: genre.name,
                    likes: rating === 'like' ? 1 : 0,
                    dislikes: rating === 'dislike' ? 1 : 0,
                    score: rating === 'like' ? 1 : -1
                })
            }
        }
    } catch (error) {
        console.error('Error updating genre preferences:', error)
    }
}

/**
 * Reverse genre preferences when rating is removed
 */
async function reverseGenrePreferences(
    userId: string,
    genreIds: number[],
    previousRating: 'like' | 'dislike'
): Promise<void> {
    if (!db) return

    try {
        for (const genreId of genreIds) {
            const prefRef = doc(db, 'users', userId, 'genrePreferences', String(genreId))
            const prefDoc = await getDoc(prefRef)

            if (prefDoc.exists()) {
                const data = prefDoc.data()
                const likes = Math.max(0, data.likes - (previousRating === 'like' ? 1 : 0))
                const dislikes = Math.max(0, data.dislikes - (previousRating === 'dislike' ? 1 : 0))

                await setDoc(prefRef, {
                    ...data,
                    likes,
                    dislikes,
                    score: likes - dislikes
                })
            }
        }
    } catch (error) {
        console.error('Error reversing genre preferences:', error)
    }
}

/**
 * Get user's genre preferences (sorted by score)
 */
export async function getGenrePreferences(userId: string): Promise<GenrePreference[]> {
    if (!db) return []

    try {
        const prefsRef = collection(db, 'users', userId, 'genrePreferences')
        const snapshot = await getDocs(prefsRef)

        const prefs = snapshot.docs.map(doc => doc.data() as GenrePreference)

        // Sort by score (highest to lowest)
        return prefs.sort((a, b) => b.score - a.score)
    } catch (error) {
        console.error('Error getting genre preferences:', error)
        return []
    }
}

/**
 * Get liked genres (positive score)
 */
export async function getLikedGenres(userId: string): Promise<number[]> {
    const prefs = await getGenrePreferences(userId)
    return prefs.filter(p => p.score > 0).map(p => p.genreId)
}

/**
 * Get disliked genres (negative score)
 */
export async function getDislikedGenres(userId: string): Promise<number[]> {
    const prefs = await getGenrePreferences(userId)
    return prefs.filter(p => p.score < 0).map(p => p.genreId)
}
