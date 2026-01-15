/**
 * FRIENDS SERVICE
 * 
 * Privacy-focused friends system:
 * - Add/remove friends
 * - Send/accept friend requests
 * - Invite friends to rooms
 * - Optional activity sharing (opt-in only)
 */

import { db } from './firebase'
import {
    doc,
    setDoc,
    getDoc,
    getDocs,
    deleteDoc,
    collection,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp,
    Timestamp,
    onSnapshot,
    addDoc,
    collectionGroup
} from 'firebase/firestore'

// ==================== TYPES ====================

export interface Friend {
    odau: string
    displayName: string
    username: string
    photoURL?: string
    addedAt: Timestamp
}

export interface FriendRequest {
    id: string
    from: string
    fromName: string
    fromPhoto?: string
    to: string
    status: 'pending' | 'accepted' | 'declined'
    createdAt: Timestamp
}

export interface RoomInvitation {
    id: string
    from: string
    fromName: string
    roomId: string
    roomName: string
    contentTitle?: string
    contentType?: 'movie' | 'tv'
    createdAt: Timestamp
    status: 'pending' | 'accepted' | 'declined' | 'expired'
}

export interface PrivacySettings {
    showOnlineStatus: boolean
    showCurrentlyWatching: boolean
    allowFriendRequests: boolean
}

// ==================== FRIEND REQUESTS ====================

/**
 * Send a friend request to another user
 */
export async function sendFriendRequest(
    fromUser: { uid: string; displayName: string; photoURL?: string },
    toUserId: string
): Promise<{ success: boolean; error?: string }> {
    if (!db) return { success: false, error: 'Database not initialized' }

    try {
        // Check if already friends
        const existingFriend = await getDoc(doc(db, 'users', fromUser.uid, 'friends', toUserId))
        if (existingFriend.exists()) {
            return { success: false, error: 'Already friends with this user' }
        }

        // Check for existing pending request
        const requestsRef = collection(db, 'users', toUserId, 'friendRequests')
        const existingQuery = query(requestsRef, where('from', '==', fromUser.uid), where('status', '==', 'pending'))
        const existingRequests = await getDocs(existingQuery)
        if (!existingRequests.empty) {
            return { success: false, error: 'Friend request already sent' }
        }

        // Check if the other user has sent us a request (auto-accept)
        const reverseQuery = query(
            collection(db, 'users', fromUser.uid, 'friendRequests'),
            where('from', '==', toUserId),
            where('status', '==', 'pending')
        )
        const reverseRequests = await getDocs(reverseQuery)
        if (!reverseRequests.empty) {
            // Both want to be friends - auto accept
            const requestId = reverseRequests.docs[0].id
            await acceptFriendRequest(fromUser.uid, requestId, toUserId, 'User')
            return { success: true }
        }

        // Create friend request
        await addDoc(collection(db, 'users', toUserId, 'friendRequests'), {
            from: fromUser.uid,
            fromName: fromUser.displayName || 'User',
            fromPhoto: fromUser.photoURL || null,
            to: toUserId,
            status: 'pending',
            createdAt: serverTimestamp()
        })

        return { success: true }
    } catch (error) {
        console.error('Error sending friend request:', error)
        return { success: false, error: 'Failed to send friend request' }
    }
}

/**
 * Accept a friend request
 */
export async function acceptFriendRequest(
    userId: string,
    requestId: string,
    fromUserId: string,
    fromName: string
): Promise<boolean> {
    if (!db) return false

    try {
        // Update request status
        await setDoc(doc(db, 'users', userId, 'friendRequests', requestId), {
            status: 'accepted'
        }, { merge: true })

        // Get the current user's profile
        const userDoc = await getDoc(doc(db, 'users', userId))
        const userData = userDoc.data() || {}

        // Add to both users' friends lists
        await setDoc(doc(db, 'users', userId, 'friends', fromUserId), {
            odau: fromUserId,
            displayName: fromName,
            username: fromName.toLowerCase(),
            addedAt: serverTimestamp()
        })

        await setDoc(doc(db, 'users', fromUserId, 'friends', userId), {
            odau: userId,
            displayName: userData.displayName || userData.username || 'User',
            username: userData.username || 'user',
            addedAt: serverTimestamp()
        })

        return true
    } catch (error) {
        console.error('Error accepting friend request:', error)
        return false
    }
}

/**
 * Decline a friend request
 */
export async function declineFriendRequest(userId: string, requestId: string): Promise<boolean> {
    if (!db) return false

    try {
        await setDoc(doc(db, 'users', userId, 'friendRequests', requestId), {
            status: 'declined'
        }, { merge: true })
        return true
    } catch (error) {
        console.error('Error declining friend request:', error)
        return false
    }
}

/**
 * Get all pending friend requests for a user
 */
export async function getPendingFriendRequests(userId: string): Promise<FriendRequest[]> {
    if (!db) return []

    try {
        const q = query(
            collection(db, 'users', userId, 'friendRequests'),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'desc')
        )
        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as FriendRequest))
    } catch (error) {
        console.error('Error fetching friend requests:', error)
        return []
    }
}

/**
 * Get all pending friend requests sent by a user
 */
export async function getSentRequests(userId: string): Promise<FriendRequest[]> {
    if (!db) return []

    try {
        const q = query(
            collectionGroup(db, 'friendRequests'),
            where('from', '==', userId),
            where('status', '==', 'pending')
        )
        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...(doc.data() as any)
        } as FriendRequest))
    } catch (error) {
        console.error('Error fetching sent requests:', error)
        return []
    }
}

// ==================== FRIENDS LIST ====================

/**
 * Get user's friends list
 */
export async function getFriendsList(userId: string): Promise<Friend[]> {
    if (!db) return []

    try {
        const q = query(
            collection(db, 'users', userId, 'friends'),
            orderBy('displayName', 'asc')
        )
        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({
            odau: doc.id,
            ...doc.data()
        } as Friend))
    } catch (error) {
        console.error('Error fetching friends:', error)
        return []
    }
}

/**
 * Remove a friend
 */
export async function removeFriend(userId: string, friendId: string): Promise<boolean> {
    if (!db) return false

    try {
        // Remove from both users
        await deleteDoc(doc(db, 'users', userId, 'friends', friendId))
        await deleteDoc(doc(db, 'users', friendId, 'friends', userId))
        return true
    } catch (error) {
        console.error('Error removing friend:', error)
        return false
    }
}

// ==================== USER SEARCH ====================

/**
 * Search for users by username or display name
 */
export async function searchUsers(
    searchQuery: string,
    currentUserId: string,
    maxResults: number = 10
): Promise<{ uid: string; displayName: string; username: string; photoURL?: string }[]> {
    if (!db || searchQuery.length < 2) return []

    try {
        const usersRef = collection(db, 'users')
        const lowerQuery = searchQuery.toLowerCase()

        // We'll perform multiple queries and merge them because Firestore doesn't support OR across fields
        // 1. Search by username prefix (lowercase)
        const q1 = query(
            usersRef,
            where('username', '>=', lowerQuery),
            where('username', '<=', lowerQuery + '\uf8ff'),
            limit(maxResults)
        )

        // 2. Search by username prefix (as typed)
        const q2 = query(
            usersRef,
            where('username', '>=', searchQuery),
            where('username', '<=', searchQuery + '\uf8ff'),
            limit(maxResults)
        )

        // 3. Search by displayName prefix (as typed)
        const q3 = query(
            usersRef,
            where('displayName', '>=', searchQuery),
            where('displayName', '<=', searchQuery + '\uf8ff'),
            limit(maxResults)
        )

        const [snap1, snap2, snap3] = await Promise.all([
            getDocs(q1),
            getDocs(q2),
            getDocs(q3)
        ])

        const resultsMap = new Map<string, any>()

        const processSnap = (snap: any) => {
            snap.forEach((doc: any) => {
                if (doc.id !== currentUserId) {
                    const data = doc.data()
                    resultsMap.set(doc.id, {
                        uid: doc.id,
                        displayName: data.displayName || data.username || 'User',
                        username: data.username || 'user',
                        photoURL: data.photoURL
                    })
                }
            })
        }

        processSnap(snap1)
        processSnap(snap2)
        processSnap(snap3)

        return Array.from(resultsMap.values()).slice(0, maxResults)
    } catch (error) {
        console.error('Error searching users:', error)
        return []
    }
}

// ==================== ROOM INVITATIONS ====================

/**
 * Invite a friend to a room
 */
export async function inviteFriendToRoom(
    from: { uid: string; displayName: string },
    toUserId: string,
    room: { id: string; name: string; contentTitle?: string; contentType?: 'movie' | 'tv' }
): Promise<boolean> {
    if (!db) return false

    try {
        await addDoc(collection(db, 'users', toUserId, 'roomInvitations'), {
            from: from.uid,
            fromName: from.displayName,
            roomId: room.id,
            roomName: room.name,
            contentTitle: room.contentTitle || null,
            contentType: room.contentType || null,
            createdAt: serverTimestamp(),
            status: 'pending'
        })
        return true
    } catch (error) {
        console.error('Error inviting friend to room:', error)
        return false
    }
}

/**
 * Get pending room invitations
 */
export async function getRoomInvitations(userId: string): Promise<RoomInvitation[]> {
    if (!db) return []

    try {
        const q = query(
            collection(db, 'users', userId, 'roomInvitations'),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'desc'),
            limit(20)
        )
        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as RoomInvitation))
    } catch (error) {
        console.error('Error fetching room invitations:', error)
        return []
    }
}

/**
 * Respond to room invitation
 */
export async function respondToRoomInvitation(
    userId: string,
    invitationId: string,
    accept: boolean
): Promise<boolean> {
    if (!db) return false

    try {
        await setDoc(doc(db, 'users', userId, 'roomInvitations', invitationId), {
            status: accept ? 'accepted' : 'declined'
        }, { merge: true })
        return true
    } catch (error) {
        console.error('Error responding to invitation:', error)
        return false
    }
}

// ==================== PRIVACY SETTINGS ====================

/**
 * Get user's privacy settings
 */
export async function getPrivacySettings(userId: string): Promise<PrivacySettings> {
    if (!db) return {
        showOnlineStatus: false,
        showCurrentlyWatching: false,
        allowFriendRequests: true
    }

    try {
        const settingsDoc = await getDoc(doc(db, 'users', userId, 'settings', 'privacy'))
        if (settingsDoc.exists()) {
            return settingsDoc.data() as PrivacySettings
        }
        return {
            showOnlineStatus: false,
            showCurrentlyWatching: false,
            allowFriendRequests: true
        }
    } catch (error) {
        console.error('Error fetching privacy settings:', error)
        return {
            showOnlineStatus: false,
            showCurrentlyWatching: false,
            allowFriendRequests: true
        }
    }
}

/**
 * Update privacy settings
 */
export async function updatePrivacySettings(
    userId: string,
    settings: Partial<PrivacySettings>
): Promise<boolean> {
    if (!db) return false

    try {
        await setDoc(doc(db, 'users', userId, 'settings', 'privacy'), settings, { merge: true })
        return true
    } catch (error) {
        console.error('Error updating privacy settings:', error)
        return false
    }
}

// ==================== REALTIME LISTENERS ====================

/**
 * Subscribe to friend requests (realtime)
 */
export function subscribeFriendRequests(
    userId: string,
    callback: (requests: FriendRequest[]) => void
) {
    if (!db) return () => { }

    const q = query(
        collection(db, 'users', userId, 'friendRequests'),
        where('status', '==', 'pending'),
        orderBy('createdAt', 'desc')
    )

    return onSnapshot(q, (snapshot) => {
        const requests = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as FriendRequest))
        callback(requests)
    })
}

/**
 * Subscribe to room invitations (realtime)
 */
export function subscribeRoomInvitations(
    userId: string,
    callback: (invitations: RoomInvitation[]) => void
) {
    if (!db) return () => { }

    const q = query(
        collection(db, 'users', userId, 'roomInvitations'),
        where('status', '==', 'pending'),
        orderBy('createdAt', 'desc'),
        limit(10)
    )

    return onSnapshot(q, (snapshot) => {
        const invitations = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as RoomInvitation))
        callback(invitations)
    })
}
