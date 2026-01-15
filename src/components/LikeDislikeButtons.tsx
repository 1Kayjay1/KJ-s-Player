'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { rateContent, getContentRating, removeRating, RatingType } from '@/lib/ratings'

interface LikeDislikeButtonsProps {
    tmdbId: number
    type: 'movie' | 'tv'
    title: string
    genres: { id: number; name: string }[]
    size?: 'small' | 'medium' | 'large'
    className?: string
}

export default function LikeDislikeButtons({
    tmdbId,
    type,
    title,
    genres,
    size = 'medium',
    className = ''
}: LikeDislikeButtonsProps) {
    const { user } = useAuth()
    const [currentRating, setCurrentRating] = useState<RatingType>(null)
    const [isLoading, setIsLoading] = useState(false)

    // Load current rating
    useEffect(() => {
        async function loadRating() {
            if (!user) return
            const rating = await getContentRating(user.uid, tmdbId, type)
            setCurrentRating(rating)
        }
        loadRating()
    }, [user, tmdbId, type])

    const handleRate = async (rating: 'like' | 'dislike') => {
        if (!user || isLoading) return

        setIsLoading(true)
        try {
            if (currentRating === rating) {
                // Toggle off - remove rating
                await removeRating(user.uid, tmdbId, type)
                setCurrentRating(null)
            } else {
                // Set new rating
                await rateContent(user.uid, { tmdbId, type, title, genres }, rating)
                setCurrentRating(rating)
            }
        } catch (error) {
            console.error('Rating error:', error)
        } finally {
            setIsLoading(false)
        }
    }

    if (!user) {
        // Don't show for logged out users
        return null
    }

    const sizeClasses = {
        small: 'w-7 h-7 p-1.5',
        medium: 'w-9 h-9 p-2',
        large: 'w-11 h-11 p-2.5'
    }

    const iconSizeClasses = {
        small: 'w-4 h-4',
        medium: 'w-5 h-5',
        large: 'w-6 h-6'
    }

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {/* Like Button */}
            <button
                onClick={() => handleRate('like')}
                disabled={isLoading}
                className={`${sizeClasses[size]} rounded-full transition-all duration-200 flex items-center justify-center ${currentRating === 'like'
                        ? 'bg-green-500 text-white scale-110 shadow-lg shadow-green-500/30'
                        : 'bg-white/10 text-white/70 hover:bg-green-500/20 hover:text-green-400'
                    } ${isLoading ? 'opacity-50 cursor-wait' : ''}`}
                title="Like"
            >
                <svg
                    className={iconSizeClasses[size]}
                    fill={currentRating === 'like' ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                    />
                </svg>
            </button>

            {/* Dislike Button */}
            <button
                onClick={() => handleRate('dislike')}
                disabled={isLoading}
                className={`${sizeClasses[size]} rounded-full transition-all duration-200 flex items-center justify-center ${currentRating === 'dislike'
                        ? 'bg-red-500 text-white scale-110 shadow-lg shadow-red-500/30'
                        : 'bg-white/10 text-white/70 hover:bg-red-500/20 hover:text-red-400'
                    } ${isLoading ? 'opacity-50 cursor-wait' : ''}`}
                title="Dislike"
            >
                <svg
                    className={iconSizeClasses[size]}
                    fill={currentRating === 'dislike' ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018c.163 0 .326.02.485.06L17 4m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"
                    />
                </svg>
            </button>
        </div>
    )
}
