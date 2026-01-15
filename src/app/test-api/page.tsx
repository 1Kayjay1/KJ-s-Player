'use client'

import { useState } from 'react'
import Navbar from '@/components/Navbar'

export default function TestAPIPage() {
    const [tmdbId, setTmdbId] = useState('')
    const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie')
    const [season, setSeason] = useState('1')
    const [episode, setEpisode] = useState('1')
    const [embedUrl, setEmbedUrl] = useState('')
    const [logs, setLogs] = useState<string[]>([])

    const addLog = (message: string) => {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`])
    }

    const generateEmbed = () => {
        if (!tmdbId.trim()) {
            addLog('Error: Please enter a TMDB ID')
            return
        }

        let url: string
        if (mediaType === 'movie') {
            url = `https://player.autoembed.cc/embed/movie/${tmdbId}`
        } else {
            url = `https://player.autoembed.cc/embed/tv/${tmdbId}/${season}/${episode}`
        }

        addLog(`Generated URL: ${url}`)
        setEmbedUrl(url)
    }

    const testExamples = [
        { title: 'Fast X', tmdbId: '385687', type: 'movie' as const },
        { title: 'Oppenheimer', tmdbId: '872585', type: 'movie' as const },
        { title: 'Barbie', tmdbId: '346698', type: 'movie' as const },
        { title: 'Squid Game', tmdbId: '93405', type: 'tv' as const, season: '2', episode: '1' },
        { title: 'Breaking Bad', tmdbId: '1396', type: 'tv' as const, season: '1', episode: '1' },
    ]

    return (
        <div className="min-h-screen bg-background text-white">
            <Navbar />

            <main className="pt-20 pb-12 px-4 max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold mb-2">🧪 Autoembed API Testing</h1>
                <p className="text-gray-400 mb-2">Test player.autoembed.cc streaming API with TMDB IDs</p>
                <p className="text-yellow-500/70 text-sm mb-8">⚠️ Note: This player has ad rolls at the beginning</p>

                {/* Input Section */}
                <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4">Generate Embed URL</h2>

                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Type</label>
                            <select
                                value={mediaType}
                                onChange={(e) => setMediaType(e.target.value as 'movie' | 'tv')}
                                className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                            >
                                <option value="movie">Movie</option>
                                <option value="tv">TV Show</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">TMDB ID</label>
                            <input
                                type="text"
                                value={tmdbId}
                                onChange={(e) => setTmdbId(e.target.value)}
                                placeholder="e.g. 385687"
                                className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                            />
                        </div>
                        {mediaType === 'tv' && (
                            <>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Season</label>
                                    <input
                                        type="number"
                                        value={season}
                                        onChange={(e) => setSeason(e.target.value)}
                                        min="1"
                                        className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Episode</label>
                                    <input
                                        type="number"
                                        value={episode}
                                        onChange={(e) => setEpisode(e.target.value)}
                                        min="1"
                                        className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    <button
                        onClick={generateEmbed}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition"
                    >
                        Generate & Preview
                    </button>
                </div>

                {/* Quick Examples */}
                <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4">Quick Examples</h2>
                    <div className="flex flex-wrap gap-2">
                        {testExamples.map((ex, i) => (
                            <button
                                key={i}
                                onClick={() => {
                                    setTmdbId(ex.tmdbId)
                                    setMediaType(ex.type)
                                    if (ex.type === 'tv') {
                                        setSeason(ex.season || '1')
                                        setEpisode(ex.episode || '1')
                                    }
                                    addLog(`Loaded: ${ex.title} (${ex.type}, ID: ${ex.tmdbId})`)
                                }}
                                className="px-4 py-2 rounded-lg bg-gray-700/50 hover:bg-gray-700 transition text-sm"
                            >
                                {ex.title} ({ex.type === 'tv' ? 'TV' : 'Movie'})
                            </button>
                        ))}
                    </div>
                </div>

                {/* Video Preview */}
                {embedUrl && (
                    <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Preview</h2>
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(embedUrl)
                                    addLog('Copied URL to clipboard!')
                                }}
                                className="text-sm text-gray-400 hover:text-white transition"
                            >
                                📋 Copy URL
                            </button>
                        </div>
                        <div className="bg-black rounded-lg overflow-hidden aspect-video">
                            <iframe
                                src={embedUrl}
                                className="w-full h-full"
                                allowFullScreen
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                style={{ border: 'none' }}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-2 break-all">{embedUrl}</p>
                    </div>
                )}

                {/* API Documentation */}
                <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4">API Documentation</h2>
                    <div className="space-y-4 text-sm">
                        <div>
                            <h3 className="text-white font-medium mb-1">Movies</h3>
                            <code className="block bg-gray-900 px-4 py-2 rounded text-green-400">
                                https://player.autoembed.cc/embed/movie/{'{tmdb_id}'}
                            </code>
                        </div>
                        <div>
                            <h3 className="text-white font-medium mb-1">TV Shows</h3>
                            <code className="block bg-gray-900 px-4 py-2 rounded text-green-400">
                                https://player.autoembed.cc/embed/tv/{'{tmdb_id}'}/{'{season}'}/{'{episode}'}
                            </code>
                        </div>
                        <div>
                            <h3 className="text-white font-medium mb-1">Finding TMDB IDs</h3>
                            <p className="text-gray-400">
                                Go to <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="text-red-400 hover:underline">themoviedb.org</a>,
                                search for your movie/show, and the ID is in the URL.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Console/Logs */}
                <div className="bg-gray-900 rounded-xl p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold font-mono">Console</h2>
                        <button
                            onClick={() => setLogs([])}
                            className="text-xs text-gray-400 hover:text-white transition"
                        >
                            Clear
                        </button>
                    </div>
                    <div className="bg-black rounded-lg p-4 max-h-48 overflow-y-auto font-mono text-sm">
                        {logs.length === 0 ? (
                            <span className="text-gray-500">Logs will appear here...</span>
                        ) : (
                            logs.map((log, i) => (
                                <div key={i} className="text-green-400">{log}</div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}
