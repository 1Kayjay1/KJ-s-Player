'use client'

import { useState, useEffect, useRef } from 'react'

interface AutoplayOverlayProps {
    show: boolean
    nextEpisode?: {
        season: number
        episode: number
        title?: string
    }
    onPlay: () => void
    onCancel: () => void
    duration?: number // Countdown duration in seconds (default 15)
}

export default function AutoplayOverlay({
    show,
    nextEpisode,
    onPlay,
    onCancel,
    duration = 15
}: AutoplayOverlayProps) {
    const [progress, setProgress] = useState(0)
    const [isPaused, setIsPaused] = useState(false)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)
    const startTimeRef = useRef<number>(0)
    const pausedProgressRef = useRef<number>(0)

    useEffect(() => {
        if (!show) {
            setProgress(0)
            setIsPaused(false)
            if (intervalRef.current) clearInterval(intervalRef.current)
            return
        }

        startTimeRef.current = Date.now()
        pausedProgressRef.current = 0

        const tick = () => {
            if (isPaused) return

            const elapsed = (Date.now() - startTimeRef.current) / 1000 + pausedProgressRef.current
            const newProgress = Math.min((elapsed / duration) * 100, 100)
            setProgress(newProgress)

            if (newProgress >= 100) {
                if (intervalRef.current) clearInterval(intervalRef.current)
                onPlay()
            }
        }

        intervalRef.current = setInterval(tick, 50)

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current)
        }
    }, [show, duration, onPlay, isPaused])

    // Handle pause/resume
    useEffect(() => {
        if (isPaused) {
            pausedProgressRef.current = (progress / 100) * duration
            if (intervalRef.current) clearInterval(intervalRef.current)
        } else if (show) {
            startTimeRef.current = Date.now()
        }
    }, [isPaused])

    if (!show) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center pointer-events-none">
            {/* Background overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

            {/* Content */}
            <div className="relative mb-20 pointer-events-auto">
                <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl p-6 max-w-md mx-4 animate-in slide-in-from-bottom-4 fade-in duration-500">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-white font-semibold text-lg">Up Next</h3>
                            {nextEpisode && (
                                <p className="text-white/60 text-sm">
                                    S{nextEpisode.season} E{nextEpisode.episode}
                                    {nextEpisode.title && ` • ${nextEpisode.title}`}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative h-2 bg-white/10 rounded-full overflow-hidden mb-4">
                        <div
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-600 to-purple-400 rounded-full transition-all duration-100"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    {/* Countdown Text */}
                    <p className="text-center text-white/60 text-sm mb-4">
                        Playing in {Math.ceil(duration - (progress / 100) * duration)} seconds...
                    </p>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={onCancel}
                            className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onPlay}
                            className="flex-1 py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-medium transition flex items-center justify-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            </svg>
                            Play Now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
