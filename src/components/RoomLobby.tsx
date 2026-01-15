'use client'

import { useState } from 'react'
import { searchMulti, MediaItem } from '@/lib/tmdb'
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import Image from 'next/image'

interface RoomLobbyProps {
    roomId: string
    isHost: boolean
    roomName?: string
}

export default function RoomLobby({ roomId, isHost, roomName }: RoomLobbyProps) {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<MediaItem[]>([])
    const [searching, setSearching] = useState(false)
    const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null)

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!query.trim()) return

        setSearching(true)
        try {
            const data = await searchMulti(query)
            // Filter out people and items without posters
            const filtered = data.results.filter(
                item => item.media_type !== 'person' && item.poster_path
            )
            setResults(filtered)
        } catch (error) {
            console.error('Search failed:', error)
        } finally {
            setSearching(false)
        }
    }

    const handleSelectContent = async (item: MediaItem) => {
        if (!isHost || !db) return

        try {
            await updateDoc(doc(db, 'rooms', roomId), {
                movieId: item.id.toString(),
                movieTitle: item.title || item.name,
                type: item.media_type || 'movie',
                posterPath: item.poster_path,
                // Reset season/episode for TV shows
                season: item.media_type === 'tv' ? 1 : null,
                episode: item.media_type === 'tv' ? 1 : null,
                lastActive: serverTimestamp(),
                status: 'playing'
            })
        } catch (error) {
            console.error('Failed to update room content:', error)
            alert('Failed to select content. Please try again.')
        }
    }

    return (
        <div className="flex-1 bg-[#0a0a0f] text-white p-6 flex flex-col items-center">
            <div className="max-w-4xl w-full">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">{roomName || 'Party Room'}</h1>
                    <p className="text-gray-400">
                        {isHost
                            ? 'Search for a movie or TV show to start watching.'
                            : 'Waiting for the host to select content...'}
                    </p>
                </div>

                {isHost && (
                    <div className="mb-12">
                        <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search movies & TV shows..."
                                className="w-full bg-white/10 border border-white/10 rounded-full px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition pl-14"
                            />
                            <svg
                                className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <button
                                type="submit"
                                disabled={searching || !query.trim()}
                                className="absolute right-2 top-2 bottom-2 px-6 bg-purple-600 hover:bg-purple-700 rounded-full font-medium transition disabled:opacity-50"
                            >
                                {searching ? 'Searching...' : 'Search'}
                            </button>
                        </form>
                    </div>
                )}

                {results.length > 0 && isHost && (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {results.map(item => (
                            <button
                                key={item.id}
                                onClick={() => handleSelectContent(item)}
                                className="group relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800 hover:ring-4 ring-purple-500 transition text-left"
                            >
                                {item.poster_path ? (
                                    <Image
                                        src={`https://image.tmdb.org/t/p/w342${item.poster_path}`}
                                        alt={item.title || item.name || 'Poster'}
                                        fill
                                        className="object-cover group-hover:scale-105 transition duration-300"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                                        No Image
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                    <span className="text-xs font-bold text-purple-400 uppercase mb-1">
                                        {item.media_type === 'tv' ? 'TV Show' : 'Movie'}
                                    </span>
                                    <h3 className="font-bold text-sm line-clamp-2">
                                        {item.title || item.name}
                                    </h3>
                                    <span className="text-xs text-gray-400">
                                        {(item.release_date || item.first_air_date)?.split('-')[0]}
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {!isHost && (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                            <span className="text-4xl">🍿</span>
                        </div>
                        <h2 className="text-xl font-semibold mb-2">Lobby is Open</h2>
                        <p className="text-gray-400">Chat with friends while you wait!</p>
                    </div>
                )}
            </div>
        </div>
    )
}
