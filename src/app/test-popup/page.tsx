'use client'

import { useState } from 'react'
import Navbar from '@/components/Navbar'

const METHODS = [
    {
        id: 'm1',
        name: 'Method 1 (Strict)',
        description: 'Blocks popups. No Referrer policy.',
        sandbox: 'allow-forms allow-scripts allow-same-origin',
        referrerPolicy: 'no-referrer'
    },
    {
        id: 'm2',
        name: 'Method 2 (Balanced)',
        description: 'Blocks popups + Allows Fullscreen.',
        sandbox: 'allow-forms allow-scripts allow-same-origin allow-presentation',
        referrerPolicy: 'no-referrer'
    },
    {
        id: 'm3',
        name: 'Method 3 (Permissive)',
        description: 'Allows popups. (Control Group)',
        sandbox: 'allow-forms allow-scripts allow-same-origin allow-presentation allow-popups',
        referrerPolicy: 'no-referrer'
    },
    {
        id: 'm5',
        name: 'Method 5 (Stealth)',
        description: 'Blocks popups BUT sends Referrer. This might trick the server into thinking it is not sandboxed.',
        sandbox: 'allow-forms allow-scripts allow-same-origin allow-presentation',
        referrerPolicy: 'origin'
    },
    {
        id: 'm6',
        name: 'Method 6 (Super Stealth)',
        description: 'Allows popups BUT sends Referrer. Does this fix the "Media Unavailable" error?',
        sandbox: 'allow-forms allow-scripts allow-same-origin allow-presentation allow-popups',
        referrerPolicy: 'origin'
    }
]

const SERVERS = [
    { id: 'vidsrc.cc', url: 'https://vidsrc.cc/v2/embed/movie/533535' }, // Deadpool & Wolverine
    { id: 'vidsrc.to', url: 'https://vidsrc.to/embed/movie/533535' },
    { id: 'vidsrc.xyz', url: 'https://vidsrc.xyz/embed/movie/533535' },
    { id: 'embed.su', url: 'https://embed.su/embed/movie/533535' },
]

export default function TestPopupPage() {
    const [method, setMethod] = useState(METHODS[0])
    const [server, setServer] = useState(SERVERS[0])
    const [key, setKey] = useState(0) // Force re-render iframe

    const handleMethodChange = (m: typeof METHODS[0]) => {
        setMethod(m)
        setKey(prev => prev + 1)
    }

    const handleServerChange = (s: typeof SERVERS[0]) => {
        setServer(s)
        setKey(prev => prev + 1)
    }

    return (
        <div className="min-h-screen bg-black text-white">
            <Navbar />

            <div className="pt-24 px-4 max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold mb-6">Popup Blocker Test Lab v2</h1>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Controls */}
                    <div className="space-y-8">
                        {/* Method Selection */}
                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <h2 className="text-xl font-semibold mb-4 text-purple-400">1. Select Blocking Method</h2>
                            <div className="space-y-3">
                                {METHODS.map((m) => (
                                    <button
                                        key={m.id}
                                        onClick={() => handleMethodChange(m)}
                                        className={`w-full text-left p-4 rounded-lg border transition ${method.id === m.id
                                                ? 'bg-purple-600/20 border-purple-500 text-white'
                                                : 'bg-black/40 border-gray-700 text-gray-400 hover:bg-gray-800'
                                            }`}
                                    >
                                        <div className="font-bold flex items-center justify-between">
                                            {m.name}
                                            {method.id === m.id && <span className="text-purple-400">Active</span>}
                                        </div>
                                        <div className="text-xs mt-1 opacity-80">{m.description}</div>
                                        <div className="text-[10px] font-mono mt-2 text-gray-500 break-all">
                                            sandbox="{m.sandbox}"
                                        </div>
                                        <div className="text-[10px] font-mono text-gray-500 break-all">
                                            referrerPolicy="{m.referrerPolicy}"
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Server Selection */}
                        <div className="bg-gray-900 p-6 rounded-xl border border-gray-800">
                            <h2 className="text-xl font-semibold mb-4 text-blue-400">2. Select Server</h2>
                            <div className="space-y-2">
                                {SERVERS.map((s) => (
                                    <button
                                        key={s.id}
                                        onClick={() => handleServerChange(s)}
                                        className={`w-full text-left px-4 py-3 rounded-lg border transition ${server.id === s.id
                                                ? 'bg-blue-600/20 border-blue-500 text-white'
                                                : 'bg-black/40 border-gray-700 text-gray-400 hover:bg-gray-800'
                                            }`}
                                    >
                                        {s.id}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Player Display */}
                    <div className="md:col-span-2">
                        <div className="sticky top-24">
                            <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-2xl">
                                <div className="aspect-video relative bg-black">
                                    <iframe
                                        key={key}
                                        src={server.url}
                                        className="w-full h-full"
                                        sandbox={method.sandbox}
                                        referrerPolicy={method.referrerPolicy as any}
                                        allowFullScreen
                                        style={{ border: 'none' }}
                                    />
                                </div>
                                <div className="p-4 bg-gray-900 border-t border-gray-800 flex justify-between items-center">
                                    <div>
                                        <div className="text-sm text-gray-400">Current Config:</div>
                                        <div className="font-mono text-xs text-purple-400 mt-1">
                                            {server.id} + {method.name}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setKey(prev => prev + 1)}
                                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded text-sm text-white transition"
                                    >
                                        Reload Player
                                    </button>
                                </div>
                            </div>

                            <div className="mt-6 p-6 bg-blue-900/20 border border-blue-500/30 rounded-xl">
                                <h3 className="text-blue-400 font-bold mb-2 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    New Hypothesis
                                </h3>
                                <p className="text-sm text-blue-200/80">
                                    The "Media Unavailable" error might be because the sandbox is hiding the <strong>Referrer</strong> (the website URL). Servers like VidSrc.to check this to prevent hotlinking.
                                    <br /><br />
                                    <strong>Try Method 5 (Stealth)</strong>: It blocks popups but sends the Referrer.
                                    <br />
                                    <strong>Try Method 6 (Super Stealth)</strong>: It allows popups but sends Referrer (to confirm if Referrer is the issue).
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
