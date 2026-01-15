'use client'

import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'

export default function TestEventsPage() {
    const [server, setServer] = useState('vidsrc.cc')
    const [tmdbId, setTmdbId] = useState('385687') // Fast X
    const [logs, setLogs] = useState<string[]>([])
    const [urlParams, setUrlParams] = useState('')

    const addLog = (msg: string) => {
        setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50))
    }

    // Listen for postMessages from iframe
    useEffect(() => {
        const handler = (event: MessageEvent) => {
            // Filter out react-devtools and other noise
            if (typeof event.data === 'string' && event.data.includes('webpack')) return
            if (event.data?.source?.includes('react-devtools')) return

            addLog(`📩 Message from ${event.origin}: ${JSON.stringify(event.data)}`)
        }

        window.addEventListener('message', handler)
        return () => window.removeEventListener('message', handler)
    }, [])

    const getEmbedUrl = () => {
        const base = `https://${server}/v2/embed/movie/${tmdbId}`
        // Adjust for different providers if needed
        if (server === 'vidsrc.to') return `https://vidsrc.to/embed/movie/${tmdbId}${urlParams}`
        if (server === 'embed.su') return `https://embed.su/embed/movie/${tmdbId}${urlParams}`

        return `${base}${urlParams}`
    }

    return (
        <div className="min-h-screen bg-background text-white">
            <Navbar />
            <main className="pt-20 px-4 max-w-6xl mx-auto">
                <h1 className="text-2xl font-bold mb-4">📡 Iframe Event Tester</h1>
                <p className="text-gray-400 mb-6">Testing if we can get the timestamp from the player.</p>

                <div className="grid md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Server</label>
                        <select
                            value={server}
                            onChange={(e) => setServer(e.target.value)}
                            className="w-full bg-gray-800 rounded p-2"
                        >
                            <option value="vidsrc.cc">vidsrc.cc</option>
                            <option value="vidsrc.to">vidsrc.to</option>
                            <option value="embed.su">embed.su</option>
                            <option value="superembed">superembed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">URL Params (Try ?t=60)</label>
                        <input
                            type="text"
                            value={urlParams}
                            onChange={(e) => setUrlParams(e.target.value)}
                            placeholder="?t=120"
                            className="w-full bg-gray-800 rounded p-2"
                        />
                    </div>
                </div>

                <div className="aspect-video bg-black rounded-xl overflow-hidden mb-6 border border-gray-800">
                    <iframe
                        src={getEmbedUrl()}
                        className="w-full h-full"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                </div>

                <div className="bg-gray-900 rounded-xl p-4 h-64 overflow-y-auto font-mono text-xs">
                    <div className="flex justify-between mb-2">
                        <span className="font-bold text-gray-400">Event Logs</span>
                        <button onClick={() => setLogs([])} className="text-red-400 hover:text-white">Clear</button>
                    </div>
                    {logs.length === 0 ? (
                        <div className="text-gray-600 italic">Waiting for messages... (Play the video to test)</div>
                    ) : (
                        logs.map((log, i) => (
                            <div key={i} className="border-b border-gray-800 py-1">{log}</div>
                        ))
                    )}
                </div>
            </main>
        </div>
    )
}
