'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useProgress } from '@/lib/progress-context'

interface ContentCardProps {
  id: number
  title: string
  posterPath: string | null
  type: 'movie' | 'tv'
  rating?: number
  year?: string
}

export default function ContentCard({ id, title, posterPath, type, rating, year }: ContentCardProps) {
  const [imageError, setImageError] = useState(false)
  const imageUrl = posterPath
    ? `https://image.tmdb.org/t/p/w342${posterPath}`
    : '/placeholder.jpg'

  const { progress } = useProgress()
  // Use prefixed keys to avoid collisions
  const progressKey = type === 'movie' ? `movie_${id}` : `tv_${id}`
  const itemProgress = progress[progressKey]
  const percentage = itemProgress ? itemProgress.percentage * 100 : 0

  return (
    <Link
      href={type === 'movie' ? `/movie?id=${id}` : `/tv/view?id=${id}`}
      className="group relative flex-shrink-0 w-32 md:w-40 transition-transform duration-300 hover:scale-105 hover:z-10"
    >
      <div className="relative aspect-[2/3] rounded-md overflow-hidden bg-gray-800">
        <Image
          src={imageError ? '/placeholder.jpg' : imageUrl}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 128px, 160px"
          onError={() => setImageError(true)}
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />

        {/* Hover overlay */}
        <div className="absolute inset-0 flex flex-col justify-end p-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 rounded-full bg-white flex items-center justify-center hover:bg-gray-200 transition">
              <svg className="w-4 h-4 text-black ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
            <button className="w-8 h-8 rounded-full bg-gray-800/80 border border-gray-500 flex items-center justify-center hover:border-white transition">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>

            </button>
          </div>

          {/* Progress Bar */}
          {percentage > 0 && percentage < 90 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-700">
              <div
                className="h-full bg-red-600"
                style={{ width: `${percentage}%` }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-2">
        <h3 className="text-white text-sm font-medium truncate">{title}</h3>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {rating && <span className="text-green-500">{Math.round(rating * 10)}%</span>}
          {year && <span>{year}</span>}
        </div>
      </div>
    </Link >
  )
}
