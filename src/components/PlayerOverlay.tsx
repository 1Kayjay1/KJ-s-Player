'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface PlayerOverlayProps {
    title: string
    subTitle?: string
    currentServer: string
    onServerChange: (server: string) => void
    onBack: () => void
    // TV Props
    episodeNav?: {
        current: number
        onNext: () => void
        onPrev: () => void
        hasNext: boolean
        hasPrev: boolean
    }
    // Host Props
    isHost?: boolean
    roomId?: string
    onClearContent?: () => void
    onCloseRoom?: () => void
    // Party Props
    onHostParty?: () => void
    isCreatingParty?: boolean
    // Autoplay Props (TV only)
    autoplayEnabled?: boolean
    onAutoplayChange?: (enabled: boolean) => void
}

const SERVERS = [
    { id: 'vidsrc.cc', name: 'VidSrc CC (Recommended)' },
    { id: 'vidsrc.to', name: 'VidSrc TO' },
    { id: 'vidsrc.xyz', name: 'VidSrc XYZ' },
    { id: 'embed.su', name: 'Embed.su' },
    { id: 'superembed', name: 'SuperEmbed' },
    { id: 'autoembed', name: 'AutoEmbed (Has Ads)' },
]

export default function PlayerOverlay({
    title,
    subTitle,
    currentServer,
    onServerChange,
    onBack,
    episodeNav,
    isHost,
    roomId,
    onClearContent,
    onCloseRoom,
    onHostParty,
    isCreatingParty,
    autoplayEnabled,
    onAutoplayChange
}: PlayerOverlayProps) {
    const [visible, setVisible] = useState(true)
    const [settingsOpen, setSettingsOpen] = useState(false)
    const timeoutRef = useRef<NodeJS.Timeout | null>(null)

    // Auto-hide controls
    useEffect(() => {
        const handleMouseMove = () => {
            setVisible(true)
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
            timeoutRef.current = setTimeout(() => {
                if (!settingsOpen) setVisible(false)
            }, 3000)
        }

        window.addEventListener('mousemove', handleMouseMove)
        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
        }
    }, [settingsOpen])

    return (
        <div className={`absolute inset-0 pointer-events-none z-50 transition-opacity duration-300 ${visible || settingsOpen ? 'opacity-100' : 'opacity-0'}`}>
            {/* Top Gradient */}
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/90 to-transparent" />

            {/* Header Content */}
            <div className="absolute top-0 left-0 right-0 p-6 flex items-start justify-between pointer-events-auto">
                <div className="flex items-center gap-6">
                    <button
                        onClick={onBack}
                        className="group flex items-center gap-2 text-white/80 hover:text-white transition"
                    >
                        <div className="p-2 rounded-full bg-white/10 group-hover:bg-white/20 backdrop-blur-sm transition">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </div>
                    </button>

                    <div>
                        <h1 className="text-2xl font-bold text-white drop-shadow-md flex items-center gap-3">
                            {title}
                            {isHost && (
                                <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-600 text-white animate-pulse shadow-lg shadow-red-600/20">
                                    LIVE
                                </span>
                            )}
                        </h1>
                        {subTitle && (
                            <p className="text-white/60 text-sm font-medium drop-shadow-sm">{subTitle}</p>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Host Party Button - Positioned first (leftmost) */}
                    {onHostParty && (
                        <button
                            onClick={onHostParty}
                            disabled={isCreatingParty}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white rounded-full font-medium transition shadow-lg shadow-purple-900/20"
                        >
                            {isCreatingParty ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            )}
                            {isCreatingParty ? 'Creating...' : 'Host Party'}
                        </button>
                    )}

                    {/* Episode Nav (TV Only) */}
                    {episodeNav && (
                        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md rounded-full p-1 border border-white/10">
                            <button
                                onClick={episodeNav.onPrev}
                                disabled={!episodeNav.hasPrev}
                                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full disabled:opacity-30 disabled:cursor-not-allowed transition"
                                title="Previous Episode"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <span className="text-sm font-medium text-white px-2">
                                Ep {episodeNav.current}
                            </span>
                            <button
                                onClick={episodeNav.onNext}
                                disabled={!episodeNav.hasNext}
                                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full disabled:opacity-30 disabled:cursor-not-allowed transition"
                                title="Next Episode"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    )}

                    {/* Settings Button */}
                    <div className="relative">
                        <button
                            onClick={() => setSettingsOpen(!settingsOpen)}
                            className={`p-3 rounded-full backdrop-blur-md border transition ${settingsOpen
                                ? 'bg-white text-black border-white'
                                : 'bg-black/40 text-white border-white/10 hover:bg-white/10'
                                }`}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>

                        {/* Settings Dropdown */}
                        {settingsOpen && (
                            <div className="absolute right-0 top-full mt-4 w-80 bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="p-4 border-b border-white/10">
                                    <h3 className="text-white font-semibold">Playback Settings</h3>
                                </div>

                                <div className="p-2">
                                    <div className="px-4 py-2">
                                        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block">
                                            Source Server
                                        </label>
                                        <div className="space-y-1">
                                            {SERVERS.map((server) => (
                                                <button
                                                    key={server.id}
                                                    onClick={() => {
                                                        onServerChange(server.id)
                                                        setSettingsOpen(false)
                                                    }}
                                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition ${currentServer === server.id
                                                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
                                                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                                                        }`}
                                                >
                                                    <span>{server.name}</span>
                                                    {currentServer === server.id && (
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    )}
                                                </button>
                                            ))}
                                        </div>
                                        {currentServer !== 'vidsrc.cc' && (
                                            <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-[10px] text-yellow-200/80 leading-tight">
                                                ⚠️ This server may contain popups. Use VidSrc CC for an ad-free experience.
                                            </div>
                                        )}
                                    </div>

                                    <div className="my-2 border-t border-white/5" />

                                    <div className="px-4 py-3">
                                        <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block">
                                            Audio & Subtitles
                                        </label>
                                        <p className="text-xs text-gray-500 leading-relaxed">
                                            Please use the internal player controls (CC icon) to change subtitles or audio tracks if available.
                                        </p>
                                    </div>

                                    {/* Autoplay Toggle (TV only) */}
                                    {onAutoplayChange !== undefined && (
                                        <>
                                            <div className="my-2 border-t border-white/5" />
                                            <div className="px-4 py-3">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <label className="text-sm font-medium text-white block">
                                                            Autoplay Next Episode
                                                        </label>
                                                        <p className="text-xs text-gray-500">
                                                            Automatically play next episode
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => onAutoplayChange(!autoplayEnabled)}
                                                        className={`relative w-11 h-6 rounded-full transition-colors ${autoplayEnabled ? 'bg-purple-600' : 'bg-white/20'
                                                            }`}
                                                    >
                                                        <div
                                                            className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${autoplayEnabled ? 'translate-x-6' : 'translate-x-1'
                                                                }`}
                                                        />
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {isHost && (
                                        <>
                                            <div className="my-2 border-t border-white/5" />
                                            <div className="px-4 py-3">
                                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block">
                                                    Host Controls
                                                </label>
                                                <button
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(window.location.origin + `/join?id=${roomId}`)
                                                        alert('Link copied!')
                                                    }}
                                                    className="w-full flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-white text-sm rounded-lg transition"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                    </svg>
                                                    Copy Invite Link
                                                </button>

                                                {onClearContent && (
                                                    <button
                                                        onClick={() => {
                                                            if (confirm('Are you sure you want to return to the lobby? This will stop playback for everyone.')) {
                                                                onClearContent()
                                                                setSettingsOpen(false)
                                                            }
                                                        }}
                                                        className="w-full flex items-center gap-2 px-3 py-2 mt-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 text-sm rounded-lg transition"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                        </svg>
                                                        Change Content (Lobby)
                                                    </button>
                                                )}

                                                {onCloseRoom && (
                                                    <button
                                                        onClick={() => {
                                                            if (confirm('Are you sure you want to close this room? This action cannot be undone.')) {
                                                                onCloseRoom()
                                                                setSettingsOpen(false)
                                                            }
                                                        }}
                                                        className="w-full flex items-center gap-2 px-3 py-2 mt-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-sm rounded-lg transition"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                        Close Room Permanently
                                                    </button>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
