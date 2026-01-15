'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import Navbar from '@/components/Navbar'
import { ProfileBadge } from '@/components/gamification/ProfileBadge'
import { getRankFromLevel } from '@/lib/gamification/levels'
import {
    getFriendsList,
    getPendingFriendRequests,
    getRoomInvitations,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    searchUsers,
    sendFriendRequest,
    getSentRequests,
    respondToRoomInvitation,
    subscribeFriendRequests,
    subscribeRoomInvitations,
    Friend,
    FriendRequest,
    RoomInvitation
} from '@/lib/friends'
import { getLeaderboard } from '@/lib/gamification/service'

export default function FriendsPage() {
    const { user, userProfile, loading } = useAuth()
    const router = useRouter()

    const [friends, setFriends] = useState<Friend[]>([])
    const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([])
    const [sentRequests, setSentRequests] = useState<FriendRequest[]>([])
    const [roomInvitations, setRoomInvitations] = useState<RoomInvitation[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState<any[]>([])
    const [suggestedUsers, setSuggestedUsers] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [showAddFriend, setShowAddFriend] = useState(false)

    const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'invites'>('friends')

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login')
        }
    }, [user, loading, router])

    useEffect(() => {
        async function loadData() {
            if (!user) return
            try {
                const [friendsData, requestsData, sentData, invitesData, leaderboardData] = await Promise.all([
                    getFriendsList(user.uid),
                    getPendingFriendRequests(user.uid),
                    getSentRequests(user.uid),
                    getRoomInvitations(user.uid),
                    getLeaderboard()
                ])
                setFriends(friendsData)
                setPendingRequests(requestsData)
                setSentRequests(sentData)
                setRoomInvitations(invitesData)

                const suggestions = leaderboardData
                    .filter(u => u.uid !== user.uid && !friendsData.some(f => f.odau === u.uid))
                    .slice(0, 5)
                setSuggestedUsers(suggestions)
            } catch (error) {
                console.error('Failed to load friends data:', error)
            } finally {
                setIsLoading(false)
            }
        }
        loadData()
    }, [user])

    useEffect(() => {
        if (!user) return

        const unsubRequests = subscribeFriendRequests(user.uid, setPendingRequests)
        const unsubInvites = subscribeRoomInvitations(user.uid, setRoomInvitations)

        return () => {
            unsubRequests()
            unsubInvites()
        }
    }, [user])

    useEffect(() => {
        const timeout = setTimeout(async () => {
            if (searchQuery.length >= 1 && user) {
                setIsSearching(true)
                const results = await searchUsers(searchQuery, user.uid)
                setSearchResults(results)
                setIsSearching(false)
            } else {
                setSearchResults([])
            }
        }, 200)

        return () => clearTimeout(timeout)
    }, [searchQuery, user])

    const handleSendRequest = async (toUserId: string) => {
        if (!user || !userProfile) return

        const result = await sendFriendRequest({
            uid: user.uid,
            displayName: userProfile.displayName || userProfile.username || 'User',
            photoURL: userProfile.photoURL
        }, toUserId)

        if (result.success) {
            setSearchQuery('')
            setSearchResults([])
            const updatedSent = await getSentRequests(user.uid)
            setSentRequests(updatedSent)
        }
    }

    const handleAcceptRequest = async (request: FriendRequest) => {
        if (!user) return
        const success = await acceptFriendRequest(user.uid, request.id, request.from, request.fromName)
        if (success) {
            const updatedFriends = await getFriendsList(user.uid)
            setFriends(updatedFriends)
        }
    }

    const handleDeclineRequest = async (requestId: string) => {
        if (!user) return
        await declineFriendRequest(user.uid, requestId)
    }

    const handleRemoveFriend = async (friendId: string) => {
        if (!user) return
        if (confirm('Are you sure you want to remove this friend?')) {
            const success = await removeFriend(user.uid, friendId)
            if (success) {
                setFriends(friends.filter(f => f.odau !== friendId))
            }
        }
    }

    const handleRespondToInvite = async (invitation: RoomInvitation, accept: boolean) => {
        if (!user) return
        const success = await respondToRoomInvitation(user.uid, invitation.id, accept)
        if (success && accept) {
            router.push(`/join?id=${invitation.roomId}`)
        }
    }

    if (loading || !user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-white/10 border-t-red-500 rounded-full animate-spin"></div>
                    <span className="text-gray-400">Loading...</span>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f]">
            <Navbar />

            <main className="pt-20 max-w-4xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            👥 Friends
                        </h1>
                        <p className="text-gray-400 mt-1">Manage your friends and invitations</p>
                    </div>
                    <button
                        onClick={() => setShowAddFriend(true)}
                        className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full font-medium transition-all hover:scale-105 flex items-center gap-2 shadow-lg shadow-red-600/20"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        Add Friend
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-6 border-b border-white/10 pb-4">
                    <button
                        onClick={() => setActiveTab('friends')}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'friends'
                            ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                            : 'bg-white/5 text-white hover:bg-white/10'
                            }`}
                    >
                        Friends ({friends.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('requests')}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'requests'
                            ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                            : 'bg-white/5 text-white hover:bg-white/10'
                            }`}
                    >
                        Requests
                        {pendingRequests.length > 0 && (
                            <span className="w-5 h-5 bg-white text-red-600 text-xs rounded-full flex items-center justify-center font-bold">
                                {pendingRequests.length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('invites')}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'invites'
                            ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                            : 'bg-white/5 text-white hover:bg-white/10'
                            }`}
                    >
                        Party Invites
                        {roomInvitations.length > 0 && (
                            <span className="w-5 h-5 bg-white text-red-600 text-xs rounded-full flex items-center justify-center font-bold">
                                {roomInvitations.length}
                            </span>
                        )}
                    </button>
                </div>

                {/* Content */}
                {isLoading ? (
                    <div className="text-center py-12 text-gray-500">Loading...</div>
                ) : (
                    <>
                        {/* Friends List */}
                        {activeTab === 'friends' && (
                            <div className="space-y-3">
                                {friends.length === 0 ? (
                                    <div className="text-center py-16 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 border-dashed">
                                        <div className="text-5xl mb-4">👥</div>
                                        <p className="text-gray-400 mb-4">You haven't added any friends yet.</p>
                                        <button
                                            onClick={() => setShowAddFriend(true)}
                                            className="text-red-400 hover:text-red-300 font-medium"
                                        >
                                            Find friends to add
                                        </button>
                                    </div>
                                ) : (
                                    friends.map(friend => (
                                        <div
                                            key={friend.odau}
                                            className="flex items-center justify-between p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-white/10 transition-all group"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                                    {(friend.displayName || 'U')[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-white font-medium">{friend.displayName}</div>
                                                    <div className="text-gray-500 text-sm">@{friend.username}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleRemoveFriend(friend.odau)}
                                                    className="p-2 text-gray-400 hover:text-red-400 transition opacity-0 group-hover:opacity-100"
                                                    title="Remove friend"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* Friend Requests */}
                        {activeTab === 'requests' && (
                            <div className="space-y-3">
                                {pendingRequests.length === 0 ? (
                                    <div className="text-center py-16 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 border-dashed">
                                        <div className="text-5xl mb-4">📬</div>
                                        <p className="text-gray-400">No pending friend requests</p>
                                    </div>
                                ) : (
                                    pendingRequests.map(request => (
                                        <div
                                            key={request.id}
                                            className="flex items-center justify-between p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                                    {(request.fromName || 'U')[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="text-white font-medium">{request.fromName}</div>
                                                    <div className="text-gray-500 text-sm">Wants to be friends</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleAcceptRequest(request)}
                                                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-full font-medium transition-all hover:scale-105"
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    onClick={() => handleDeclineRequest(request.id)}
                                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-full font-medium transition-all"
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* Party Invitations */}
                        {activeTab === 'invites' && (
                            <div className="space-y-3">
                                {roomInvitations.length === 0 ? (
                                    <div className="text-center py-16 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 border-dashed">
                                        <div className="text-5xl mb-4">🎉</div>
                                        <p className="text-gray-400">No party invitations</p>
                                    </div>
                                ) : (
                                    roomInvitations.map(invite => (
                                        <div
                                            key={invite.id}
                                            className="flex items-center justify-between p-4 bg-gradient-to-r from-red-600/10 to-transparent backdrop-blur-sm rounded-xl border border-red-500/20"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-white text-2xl shadow-lg">
                                                    🎬
                                                </div>
                                                <div>
                                                    <div className="text-white font-medium">
                                                        {invite.fromName} invited you
                                                    </div>
                                                    <div className="text-gray-400 text-sm">
                                                        {invite.roomName}
                                                        {invite.contentTitle && ` • ${invite.contentTitle}`}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleRespondToInvite(invite, true)}
                                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-full font-medium transition-all hover:scale-105 shadow-lg shadow-red-600/20"
                                                >
                                                    Join Party
                                                </button>
                                                <button
                                                    onClick={() => handleRespondToInvite(invite, false)}
                                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-full font-medium transition-all"
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </>
                )}
            </main>

            {/* Add Friend Modal */}
            {showAddFriend && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                    <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl p-6 w-full max-w-md mx-4 border border-white/10 shadow-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Add Friend</h2>
                            <button
                                onClick={() => {
                                    setShowAddFriend(false)
                                    setSearchQuery('')
                                    setSearchResults([])
                                }}
                                className="p-2 text-gray-400 hover:text-white transition rounded-full hover:bg-white/10"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="relative mb-4">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by username or display name..."
                                className="w-full bg-white/5 text-white rounded-xl px-4 py-3 pl-11 focus:outline-none focus:ring-2 focus:ring-red-500 border border-white/10"
                                autoFocus
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>

                        <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar">
                            {isSearching ? (
                                <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                                    <div className="w-8 h-8 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin mb-2"></div>
                                    <p className="text-sm">Searching users...</p>
                                </div>
                            ) : searchResults.length > 0 ? (
                                <div className="grid gap-2">
                                    {searchResults.map(result => {
                                        const isFriend = friends.some(f => f.odau === result.uid)
                                        const isPending = sentRequests.some(r => r.to === result.uid)
                                        const hasRequestedMe = pendingRequests.some(r => r.from === result.uid)

                                        return (
                                            <div
                                                key={result.uid}
                                                className="flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-colors group"
                                            >
                                                <div className="flex items-center gap-3">
                                                    {result.level !== undefined ? (
                                                        <ProfileBadge
                                                            level={result.level}
                                                            totalXp={result.totalXp || 0}
                                                            rank={result.rank || 'Beginner'}
                                                            size="small"
                                                            showProgress={false}
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg">
                                                            {(result.displayName || 'U')[0].toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="text-white font-medium text-sm">{result.displayName}</div>
                                                        <div className="text-gray-500 text-xs">@{result.username}</div>
                                                    </div>
                                                </div>

                                                {isFriend ? (
                                                    <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full font-bold">
                                                        Friends
                                                    </span>
                                                ) : isPending ? (
                                                    <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full font-bold">
                                                        Pending
                                                    </span>
                                                ) : hasRequestedMe ? (
                                                    <button
                                                        onClick={() => { setShowAddFriend(false); setActiveTab('requests') }}
                                                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-full font-bold transition-all"
                                                    >
                                                        Accept?
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handleSendRequest(result.uid)}
                                                        className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded-full font-bold shadow-lg transition-all active:scale-95"
                                                    >
                                                        Add
                                                    </button>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : searchQuery.length > 0 ? (
                                <div className="text-center py-12 bg-white/5 rounded-xl border border-white/10 border-dashed">
                                    <div className="text-3xl mb-2">🔍</div>
                                    <p className="text-gray-400 text-sm">No users found matching "{searchQuery}"</p>
                                </div>
                            ) : suggestedUsers.length > 0 ? (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between px-1">
                                        <h3 className="text-sm font-bold text-red-400 uppercase tracking-wider">Suggested Friends</h3>
                                        <span className="text-[10px] text-gray-500">Based on activity</span>
                                    </div>
                                    <div className="grid gap-2">
                                        {suggestedUsers.map(result => {
                                            const isFriend = friends.some(f => f.odau === result.uid)
                                            const isPending = sentRequests.some(r => r.to === result.uid)
                                            const hasRequestedMe = pendingRequests.some(r => r.from === result.uid)

                                            return (
                                                <div
                                                    key={result.uid}
                                                    className="flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-colors group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        {result.level !== undefined ? (
                                                            <ProfileBadge
                                                                level={result.level}
                                                                totalXp={result.totalXp || 0}
                                                                rank={result.rank || 'Beginner'}
                                                                size="small"
                                                                showProgress={false}
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-lg">
                                                                {(result.displayName || 'U')[0].toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <div className="text-white font-medium text-sm">{result.displayName}</div>
                                                            <div className="text-gray-500 text-xs">@{result.username || 'user'}</div>
                                                        </div>
                                                    </div>

                                                    {isFriend ? (
                                                        <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs rounded-full font-bold">
                                                            Friends
                                                        </span>
                                                    ) : isPending ? (
                                                        <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full font-bold">
                                                            Pending
                                                        </span>
                                                    ) : hasRequestedMe ? (
                                                        <button
                                                            onClick={() => { setShowAddFriend(false); setActiveTab('requests') }}
                                                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-full font-bold transition-all"
                                                        >
                                                            Accept?
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleSendRequest(result.uid)}
                                                            className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded-full font-bold shadow-lg transition-all active:scale-95"
                                                        >
                                                            Add
                                                        </button>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-12 text-gray-500">
                                    <div className="text-3xl mb-2">👋</div>
                                    <p className="text-sm">Type a name to find friends</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Scrollbar Styles */}
            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255,255,255,0.1);
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(255,255,255,0.2);
                }
            `}</style>
        </div>
    )
}
