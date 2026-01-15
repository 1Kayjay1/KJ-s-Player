'use client'

import { useState, useRef, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import Script from 'next/script'

declare global {
    interface Window {
        Hls: any
    }
}

export default function TestSkipPage() {
    const [tmdbId, setTmdbId] = useState('385687') // Fast X default
    const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie')
    const [season, setSeason] = useState('1')
    const [episode, setEpisode] = useState('1')
    const [logs, setLogs] = useState<string[]>([])
    const [hlsUrl, setHlsUrl] = useState('')
    const [isPlaying, setIsPlaying] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [workerUrl, setWorkerUrl] = useState('')
    const videoRef = useRef<HTMLVideoElement>(null)
    const hlsRef = useRef<any>(null)

    // Load worker URL from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('cf_worker_url')
        if (saved) setWorkerUrl(saved)
    }, [])

    const addLog = (message: string) => {
        const timestamp = new Date().toLocaleTimeString()
        setLogs(prev => [...prev, `[${timestamp}] ${message}`])
    }

    // Try to play HLS directly
    const playHls = (m3u8Url: string) => {
        if (!videoRef.current || !m3u8Url) return

        // Clean up previous HLS instance
        if (hlsRef.current) {
            hlsRef.current.destroy()
        }

        addLog(`🎬 Playing: ${m3u8Url}`)
        setIsPlaying(true)

        if (window.Hls && window.Hls.isSupported()) {
            const hls = new window.Hls({
                debug: false,
                enableWorker: true,
            })
            hlsRef.current = hls

            hls.loadSource(m3u8Url)
            hls.attachMedia(videoRef.current)

            hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
                addLog('✅ Stream loaded successfully!')
                videoRef.current?.play()
            })

            hls.on(window.Hls.Events.ERROR, (event: any, data: any) => {
                addLog(`❌ Error: ${data.type} - ${data.details}`)
                if (data.fatal) {
                    setIsPlaying(false)
                }
            })
        } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
            videoRef.current.src = m3u8Url
            videoRef.current.play()
            addLog('✅ Native HLS playing (Safari)')
        }
    }

    // Try multiple methods to get the stream URL
    const tryAutoExtract = async () => {
        setIsLoading(true)
        addLog('🔍 Attempting auto-extraction...')

        // Method 1: Try Cloudflare Worker if configured
        if (workerUrl) {
            try {
                addLog('📡 Using Cloudflare Worker...')
                const apiUrl = `${workerUrl}?tmdb=${tmdbId}&type=${mediaType}&s=${season}&e=${episode}`

                const response = await fetch(apiUrl)
                const data = await response.json()

                if (data.success && data.streams && data.streams.length > 0) {
                    const streamUrl = data.streams[0]
                    addLog(`✅ Worker found stream: ${streamUrl}`)
                    setHlsUrl(streamUrl)
                    playHls(streamUrl)
                    setIsLoading(false)
                    return
                } else {
                    addLog(`Worker: ${data.note || 'No streams found'}`)
                }
            } catch (err: any) {
                addLog(`Worker failed: ${err.message}`)
            }
        } else {
            addLog('⚠️ No Cloudflare Worker configured - using fallback proxies')
        }

        // Method 2: CORS Proxies (fallback)
        const corsProxies = [
            'https://corsproxy.io/?',
            'https://api.allorigins.win/raw?url=',
        ]

        const embedUrl = mediaType === 'movie'
            ? `https://player.autoembed.cc/embed/movie/${tmdbId}`
            : `https://player.autoembed.cc/embed/tv/${tmdbId}/${season}/${episode}`

        addLog(`Target: ${embedUrl}`)

        for (const proxy of corsProxies) {
            try {
                addLog(`Trying proxy: ${proxy.split('?')[0]}...`)
                const proxyUrl = proxy + encodeURIComponent(embedUrl)

                const response = await fetch(proxyUrl, {
                    headers: { 'Accept': 'text/html' }
                })

                if (!response.ok) {
                    addLog(`Proxy returned ${response.status}`)
                    continue
                }

                const html = await response.text()
                addLog(`Got HTML (${html.length} chars)`)

                const m3u8Pattern = /https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*/gi
                const matches = html.match(m3u8Pattern)

                if (matches && matches.length > 0) {
                    const validUrl = matches.find(url => !url.includes('example'))
                    if (validUrl) {
                        addLog(`✅ Found m3u8: ${validUrl}`)
                        setHlsUrl(validUrl)
                        playHls(validUrl)
                        setIsLoading(false)
                        return
                    }
                }

                addLog('No m3u8 in static HTML (loaded dynamically)')

            } catch (err: any) {
                addLog(`Proxy failed: ${err.message}`)
            }
        }

        addLog('❌ Auto-extraction failed')
        addLog('💡 Deploy Cloudflare Worker for better results, or use manual method')
        setIsLoading(false)
    }

    // Save worker URL to localStorage
    const saveWorkerUrl = (url: string) => {
        setWorkerUrl(url)
        if (typeof window !== 'undefined') {
            localStorage.setItem('cf_worker_url', url)
        }
        addLog(`✅ Saved worker URL: ${url}`)
    }

    // Quick examples
    const examples = [
        { name: 'Fast X', id: '385687', type: 'movie' as const },
        { name: 'Oppenheimer', id: '872585', type: 'movie' as const },
        { name: 'Barbie', id: '346698', type: 'movie' as const },
        { name: 'Squid Game S2E1', id: '93405', type: 'tv' as const, s: '2', e: '1' },
    ]

    return (
        <div className="min-h-screen bg-background text-white">
            <Script
                src="https://cdn.jsdelivr.net/npm/hls.js@latest"
                onLoad={() => addLog('HLS.js loaded')}
            />
            <Navbar />

            <main className="pt-20 pb-12 px-4 max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold mb-2">🚀 Ad-Free Player</h1>
                <p className="text-gray-400 mb-2">Direct HLS playback - bypasses embed ads</p>
                <p className="text-green-500/70 text-sm mb-8">✓ Proven to work with m3u8 streams</p>

                {/* Cloudflare Worker Config */}
                <div className="bg-purple-900/20 border border-purple-500/30 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold text-purple-400 mb-2">☁️ Cloudflare Worker (Optional)</h2>
                    <p className="text-gray-400 text-sm mb-4">
                        Deploy the worker for better extraction. See <code className="bg-gray-700 px-1 rounded">cloudflare-worker.js</code> in project root.
                    </p>
                    <div className="flex gap-4">
                        <input
                            type="text"
                            value={workerUrl}
                            onChange={(e) => setWorkerUrl(e.target.value)}
                            placeholder="https://your-worker.YOUR_SUBDOMAIN.workers.dev"
                            className="flex-1 px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm font-mono"
                        />
                        <button
                            onClick={() => saveWorkerUrl(workerUrl)}
                            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold transition"
                        >
                            Save
                        </button>
                    </div>
                    {workerUrl && (
                        <p className="text-green-400 text-xs mt-2">✓ Worker configured</p>
                    )}
                </div>

                {/* Quick Examples */}
                <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4">Quick Select</h2>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {examples.map((ex, i) => (
                            <button
                                key={i}
                                onClick={() => {
                                    setTmdbId(ex.id)
                                    setMediaType(ex.type)
                                    if (ex.type === 'tv' && ex.s && ex.e) {
                                        setSeason(ex.s)
                                        setEpisode(ex.e)
                                    }
                                    addLog(`Selected: ${ex.name}`)
                                }}
                                className="px-4 py-2 rounded-lg bg-gray-700/50 hover:bg-gray-700 transition text-sm"
                            >
                                {ex.name}
                            </button>
                        ))}
                    </div>

                    <div className="grid md:grid-cols-5 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Type</label>
                            <select
                                value={mediaType}
                                onChange={(e) => setMediaType(e.target.value as 'movie' | 'tv')}
                                className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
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
                                className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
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
                                        className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Episode</label>
                                    <input
                                        type="number"
                                        value={episode}
                                        onChange={(e) => setEpisode(e.target.value)}
                                        min="1"
                                        className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                </div>
                            </>
                        )}
                        <div className="flex items-end">
                            <button
                                onClick={tryAutoExtract}
                                disabled={isLoading}
                                className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded-lg font-semibold transition flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Trying...
                                    </>
                                ) : (
                                    <>🎬 Auto Extract</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Video Player */}
                <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-4">
                        {isPlaying ? '▶️ Now Playing (Ad-Free!)' : '📺 Player'}
                    </h2>
                    <div className="bg-black rounded-lg overflow-hidden aspect-video">
                        <video
                            ref={videoRef}
                            controls
                            className="w-full h-full"
                            playsInline
                            poster={isPlaying ? undefined : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23111" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23555" font-family="sans-serif" font-size="8">Ready to play</text></svg>'}
                        />
                    </div>
                </div>

                {/* Manual Input */}
                <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-2">Manual M3U8 Input</h2>
                    <p className="text-gray-400 text-sm mb-4">
                        If auto-extract fails, paste the m3u8 URL from DevTools here
                    </p>

                    <div className="flex gap-4">
                        <input
                            type="text"
                            value={hlsUrl}
                            onChange={(e) => setHlsUrl(e.target.value)}
                            placeholder="https://...../index.m3u8"
                            className="flex-1 px-4 py-3 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-mono"
                        />
                        <button
                            onClick={() => playHls(hlsUrl)}
                            disabled={!hlsUrl}
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg font-semibold transition"
                        >
                            Play
                        </button>
                    </div>
                </div>

                {/* How to get m3u8 */}
                <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-6 mb-6">
                    <h2 className="text-lg font-semibold text-blue-400 mb-2">📋 How to Get M3U8 URL (Manual)</h2>
                    <ol className="text-sm text-gray-300 space-y-2 list-decimal ml-4">
                        <li>Open <a href={`https://player.autoembed.cc/embed/movie/${tmdbId}`} target="_blank" className="text-blue-400 hover:underline">this link</a> in a new tab</li>
                        <li>Press <kbd className="px-2 py-0.5 bg-gray-700 rounded">F12</kbd> to open DevTools</li>
                        <li>Go to <strong>Network</strong> tab</li>
                        <li>Type <code className="px-2 py-0.5 bg-gray-700 rounded">m3u8</code> in the filter</li>
                        <li>Wait for ad to finish, then the video will load</li>
                        <li>Right-click the m3u8 request → Copy → Copy URL</li>
                        <li>Paste above and click Play!</li>
                    </ol>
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
                            <span className="text-gray-500">Ready...</span>
                        ) : (
                            logs.map((log, i) => (
                                <div key={i} className={
                                    log.includes('✅') ? 'text-green-400' :
                                        log.includes('❌') ? 'text-red-400' :
                                            log.includes('🎬') ? 'text-blue-400' :
                                                log.includes('🔍') ? 'text-yellow-400' :
                                                    'text-gray-400'
                                }>
                                    {log}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}
