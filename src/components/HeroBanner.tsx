'use client'

import Image from 'next/image'
import Link from 'next/link'

interface HeroBannerProps {
  id: number
  title: string
  overview: string
  backdropPath: string | null
  type: 'movie' | 'tv'
}

export default function HeroBanner({ id, title, overview, backdropPath, type }: HeroBannerProps) {
  const imageUrl = backdropPath
    ? `https://image.tmdb.org/t/p/original${backdropPath}`
    : '/placeholder.jpg'

  return (
    <div className="relative h-[70vh] md:h-[80vh] w-full">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-cover"
          priority
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-12 max-w-3xl">
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">{title}</h1>
        <p className="text-gray-200 text-sm md:text-base line-clamp-3 mb-6">{overview}</p>

        <div className="flex items-center gap-3">
          <Link
            href={type === 'movie' ? `/movie?id=${id}` : `/tv/view?id=${id}`}
            className="flex items-center gap-2 px-6 py-2 md:px-8 md:py-3 bg-white hover:bg-gray-200 text-black font-semibold rounded transition"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Play
          </Link>
          <Link
            href={type === 'movie' ? `/movie?id=${id}` : `/tv/view?id=${id}`}
            className="flex items-center gap-2 px-6 py-2 md:px-8 md:py-3 bg-gray-500/70 hover:bg-gray-500/50 text-white font-semibold rounded transition"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            More Info
          </Link>
        </div>
      </div>
    </div>
  )
}
