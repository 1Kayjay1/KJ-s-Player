
'use client'

import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import { motion } from 'framer-motion'

export default function DownloadPage() {
    const [os, setOs] = useState<'windows' | 'mac' | 'linux' | 'unknown'>('unknown')

    useEffect(() => {
        const ua = navigator.userAgent.toLowerCase()
        if (ua.includes('win')) setOs('windows')
        else if (ua.includes('mac')) setOs('mac')
        else if (ua.includes('linux')) setOs('linux')
    }, [])

    return (
        <div className="min-h-screen bg-background text-white selection:bg-red-500/30">
            <Navbar />

            <main className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                    {/* Left Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="flex-1 space-y-8"
                    >
                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                </span>
                                New Desktop App Available
                            </div>
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400">
                                Experience <br />
                                <span className="text-red-600">Cinema</span> Unleashed.
                            </h1>
                            <p className="text-xl text-gray-400 max-w-xl leading-relaxed">
                                Get the ultimate viewing experience with our dedicated desktop application.
                                Smoother playback, system integrations, and exclusive features.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            {/* Upload the installer to GitHub Releases and it will auto-download */}
                            <a
                                href="https://github.com/1Kayjay1/KJ-s-Player/releases/latest/download/KJs.Player.Setup.0.1.0.exe"
                                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg shadow-red-600/20 flex items-center justify-center gap-3"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Download for Windows
                            </a>
                            <button className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-bold text-lg transition-all hover:border-white/20">
                                View Release Notes
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-6 pt-8">
                            {[
                                { title: 'Ad-Free Experience', desc: 'Zero interruptions, pure entertainment.' },
                                { title: 'Hardware Acceleration', desc: 'Silky smooth 4K playback.' },
                                { title: 'Discord RPC', desc: 'Show off what you are watching.' },
                                { title: 'Auto-Updates', desc: 'Always stay on the latest version.' }
                            ].map((feature, i) => (
                                <div key={i} className="flex gap-3">
                                    <div className="w-1 h-full bg-red-600/50 rounded-full" />
                                    <div>
                                        <h3 className="font-bold text-white">{feature.title}</h3>
                                        <p className="text-sm text-gray-400">{feature.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right Visual */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="flex-1 relative"
                    >
                        <div className="relative z-10 rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-red-900/20 bg-[#1a1a1a]">
                            {/* Mockup Header */}
                            <div className="h-8 bg-[#0f0f0f] border-b border-white/5 flex items-center px-4 gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500/20" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                                <div className="w-3 h-3 rounded-full bg-green-500/20" />
                            </div>
                            {/* Mockup Content */}
                            <div className="aspect-video bg-gradient-to-br from-gray-900 to-black flex items-center justify-center relative overflow-hidden group">
                                <div className="absolute inset-0 bg-[url('/posters/backdrop-sample.jpg')] bg-cover bg-center opacity-50 group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                                <div className="relative z-10 text-center">
                                    <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 mb-4 mx-auto group-hover:scale-110 transition-transform">
                                        <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-2xl font-bold">Ready to Watch?</h3>
                                </div>
                            </div>
                        </div>

                        {/* Decorative Elements */}
                        <div className="absolute -top-10 -right-10 w-64 h-64 bg-red-600/20 rounded-full blur-3xl -z-10" />
                        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -z-10" />
                    </motion.div>
                </div>
            </main>
        </div>
    )
}
