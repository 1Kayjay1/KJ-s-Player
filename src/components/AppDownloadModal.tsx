
'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

export function AppDownloadModal() {
    const [isOpen, setIsOpen] = useState(false)
    const router = useRouter()

    useEffect(() => {
        // Check if we are in the browser (not Electron)
        const isElectron = /Electron/i.test(navigator.userAgent)

        // Check if we are on desktop
        const isDesktop = !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

        // Check if user has dismissed it before
        const hasDismissed = localStorage.getItem('dismiss_app_download_modal')

        if (!isElectron && isDesktop && !hasDismissed) {
            // Show after a short delay
            const timer = setTimeout(() => setIsOpen(true), 5000)
            return () => clearTimeout(timer)
        }
    }, [])

    const handleDismiss = (dontShowAgain: boolean) => {
        setIsOpen(false)
        if (dontShowAgain) {
            localStorage.setItem('dismiss_app_download_modal', 'true')
        }
    }

    const handleDownload = () => {
        setIsOpen(false)
        router.push('/download')
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 50, scale: 0.9 }}
                    className="fixed bottom-6 right-6 z-50 max-w-sm w-full"
                >
                    <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-5 shadow-2xl shadow-black/50 backdrop-blur-xl relative overflow-hidden">
                        {/* Glow effect */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-red-600/20 rounded-full blur-2xl" />

                        <div className="relative z-10">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center shadow-lg">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-lg leading-tight">Get the App</h3>
                                        <p className="text-xs text-gray-400">Better performance & features</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDismiss(false)}
                                    className="text-gray-500 hover:text-white transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                                Experience the best way to watch with our dedicated desktop application for Windows.
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleDownload}
                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-2.5 rounded-lg transition-colors shadow-lg shadow-red-600/20"
                                >
                                    Download Now
                                </button>
                                <button
                                    onClick={() => handleDismiss(true)}
                                    className="px-3 py-2.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-sm font-medium rounded-lg transition-colors"
                                >
                                    Don't ask again
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
