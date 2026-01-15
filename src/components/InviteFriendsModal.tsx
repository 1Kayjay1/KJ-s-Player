'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getFriendsList, inviteFriendToRoom, Friend } from '@/lib/friends'

interface InviteFriendsModalProps {
    isOpen: boolean
    onClose: () => void
    roomId: string
    roomName: string
    contentTitle?: string
    contentType?: 'movie' | 'tv'
}

export default function InviteFriendsModal({
    isOpen,
    onClose,
    roomId,
    roomName,
    contentTitle,
    contentType
}: InviteFriendsModalProps) {
    const { user, userProfile } = useAuth()
    const [friends, setFriends] = useState<Friend[]>([])
    const [loading, setLoading] = useState(true)
    const [invitedIds, setInvitedIds] = useState<Set<string>>(new Set())
    const [inviting, setInviting] = useState<string | null>(null)

    useEffect(() => {
        async function loadFriends() {
            if (!user) return
            setLoading(true)
            try {
                const friendsList = await getFriendsList(user.uid)
                setFriends(friendsList)
            } catch (error) {
                console.error('Failed to load friends:', error)
            } finally {
                setLoading(false)
            }
        }

        if (isOpen) {
            loadFriends()
            setInvitedIds(new Set()) // Reset when modal opens
        }
    }, [user, isOpen])

    const handleInvite = async (friendId: string) => {
        if (!user || !userProfile) return

        setInviting(friendId)
        try {
            const success = await inviteFriendToRoom(
                {
                    uid: user.uid,
                    displayName: userProfile.displayName || userProfile.username || 'User'
                },
                friendId,
                {
                    id: roomId,
                    name: roomName,
                    contentTitle,
                    contentType
                }
            )

            if (success) {
                setInvitedIds(prev => new Set(Array.from(prev).concat(friendId)))
            }
        } catch (error) {
            console.error('Failed to invite:', error)
        } finally {
            setInviting(null)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md mx-4 border border-white/10 max-h-[80vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            🎉 Invite Friends
                        </h2>
                        <p className="text-sm text-gray-400 mt-1">
                            Invite friends to join your party
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white transition"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Room Info */}
                <div className="bg-white/5 rounded-lg p-3 mb-4">
                    <div className="text-sm text-gray-400">Inviting to:</div>
                    <div className="text-white font-medium">{roomName}</div>
                    {contentTitle && (
                        <div className="text-sm text-purple-400 mt-1">
                            {contentType === 'tv' ? '📺' : '🎬'} {contentTitle}
                        </div>
                    )}
                </div>

                {/* Friends List */}
                <div className="flex-1 overflow-y-auto space-y-2">
                    {loading ? (
                        <div className="text-center py-8 text-gray-500">Loading friends...</div>
                    ) : friends.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-gray-400 mb-4">You haven't added any friends yet.</p>
                            <a
                                href="/friends"
                                className="text-purple-400 hover:text-purple-300 font-medium"
                            >
                                Find friends to add
                            </a>
                        </div>
                    ) : (
                        friends.map(friend => {
                            const isInvited = invitedIds.has(friend.odau)
                            const isCurrentlyInviting = inviting === friend.odau

                            return (
                                <div
                                    key={friend.odau}
                                    className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                            {(friend.displayName || 'U')[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="text-white font-medium text-sm">{friend.displayName}</div>
                                            <div className="text-gray-500 text-xs">@{friend.username}</div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleInvite(friend.odau)}
                                        disabled={isInvited || isCurrentlyInviting}
                                        className={`px-4 py-2 rounded-full text-sm font-medium transition ${isInvited
                                            ? 'bg-green-600/20 text-green-400 cursor-default'
                                            : isCurrentlyInviting
                                                ? 'bg-white/5 text-gray-400'
                                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                                            }`}
                                    >
                                        {isInvited ? '✓ Invited' : isCurrentlyInviting ? 'Sending...' : 'Invite'}
                                    </button>
                                </div>
                            )
                        })
                    )}
                </div>

                {/* Footer */}
                <div className="mt-4 pt-4 border-t border-white/10">
                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    )
}
