'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import Link from 'next/link'
import { generateAccessCode, generateJoinUrl } from '@/lib/roomAccess'

export default function CreatePartyPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [name, setName] = useState('')
    const [isPersistent, setIsPersistent] = useState(false)
    const [isPrivate, setIsPrivate] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [createdRoom, setCreatedRoom] = useState<{ id: string; code: string; url: string } | null>(null)

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user || !db || !name.trim()) return

        setIsCreating(true)
        try {
            // Generate access code if private
            const accessCode = isPrivate ? generateAccessCode() : null

            const roomRef = await addDoc(collection(db, 'rooms'), {
                name: name.trim(),
                hostId: user.uid,
                createdAt: serverTimestamp(),
                lastActive: serverTimestamp(),
                status: 'waiting',
                isPersistent,
                isPrivate,
                accessCode,
                members: [user.uid],
                // No initial content
                movieId: null,
                movieTitle: null,
                type: null
            })

            if (isPrivate && accessCode) {
                // Show the share info before redirecting
                const joinUrl = generateJoinUrl(roomRef.id, accessCode)
                setCreatedRoom({ id: roomRef.id, code: accessCode, url: joinUrl })
            } else {
                router.push(`/host?id=${roomRef.id}`)
            }
        } catch (error) {
            console.error('Error creating room:', error)
            alert('Failed to create room. Please try again.')
        } finally {
            setIsCreating(false)
        }
    }

    const copyToClipboard = (text: string, message: string) => {
        navigator.clipboard.writeText(text)
        alert(message)
    }

    // Show share info for private room
    if (createdRoom) {
        return (
            <div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8">
                    <div className="text-center mb-6">
                        <div className="text-4xl mb-4">🔒</div>
                        <h1 className="text-2xl font-bold mb-2">Private Room Created!</h1>
                        <p className="text-gray-400">Share the code or link with your friends.</p>
                    </div>

                    {/* Access Code */}
                    <div className="bg-black/50 border border-white/10 rounded-xl p-4 mb-4">
                        <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Access Code</div>
                        <div className="flex items-center justify-between">
                            <span className="text-3xl font-mono font-bold tracking-[0.3em] text-purple-400">
                                {createdRoom.code}
                            </span>
                            <button
                                onClick={() => copyToClipboard(createdRoom.code, 'Access code copied!')}
                                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                                title="Copy Code"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Join Link */}
                    <div className="bg-black/50 border border-white/10 rounded-xl p-4 mb-6">
                        <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Share Link (includes code)</div>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={createdRoom.url}
                                readOnly
                                className="flex-1 bg-transparent border-none text-sm text-gray-300 truncate outline-none"
                            />
                            <button
                                onClick={() => copyToClipboard(createdRoom.url, 'Join link copied!')}
                                className="p-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition"
                                title="Copy Link"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={() => router.push(`/host?id=${createdRoom.id}`)}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-bold transition"
                    >
                        Enter My Room →
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8">
                <Link href="/parties" className="text-gray-400 hover:text-white text-sm mb-6 inline-block">
                    ← Back to Parties
                </Link>

                <h1 className="text-2xl font-bold mb-2">Create a Party Room</h1>
                <p className="text-gray-400 mb-6">Host a watch party with friends.</p>

                <form onSubmit={handleCreate} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Room Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Movie Night 🍿"
                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition"
                            required
                        />
                    </div>

                    {/* Privacy Toggle */}
                    <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="private"
                                checked={isPrivate}
                                onChange={(e) => setIsPrivate(e.target.checked)}
                                className="w-5 h-5 rounded border-gray-600 text-purple-600 focus:ring-purple-500 bg-black/50"
                            />
                            <div>
                                <label htmlFor="private" className="text-sm font-medium text-white select-none cursor-pointer">
                                    🔒 Make Private
                                </label>
                                <p className="text-xs text-gray-400 mt-0.5">
                                    Only people with the access code or link can join
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Persistent Toggle */}
                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="persistent"
                            checked={isPersistent}
                            onChange={(e) => setIsPersistent(e.target.checked)}
                            className="w-5 h-5 rounded border-gray-600 text-purple-600 focus:ring-purple-500 bg-black/50"
                        />
                        <label htmlFor="persistent" className="text-sm text-gray-300 select-none">
                            Make this room permanent (won't auto-delete)
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={isCreating || !name.trim()}
                        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white py-3 rounded-lg font-bold transition shadow-lg shadow-purple-900/20 flex items-center justify-center gap-2"
                    >
                        {isCreating ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Creating...
                            </>
                        ) : (
                            'Create Room'
                        )}
                    </button>
                </form>
            </div>
        </div>
    )
}
