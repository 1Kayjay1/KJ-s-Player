/**
 * ROOM MANAGEMENT SERVICE
 * 
 * Handles room lifecycle:
 * - Auto-close after 30 minutes of inactivity
 * - Host can close their rooms
 * - Admin can close any room
 */

import { db } from './firebase'
import {
    doc,
    getDoc,
    getDocs,
    deleteDoc,
    updateDoc,
    collection,
    query,
    where,
    Timestamp,
    serverTimestamp
} from 'firebase/firestore'

// ==================== TYPES ====================

export interface Room {
    id: string
    name?: string
    hostId: string
    movieId?: string
    movieTitle?: string
    type?: 'movie' | 'tv'
    season?: number
    episode?: number
    status: 'playing' | 'paused' | 'waiting' | 'closed'
    isPersistent?: boolean
    createdAt: Timestamp
    lastActive: Timestamp
    viewerCount?: number
    // Sync state for synchronized embed playback
    syncMode?: 'stream' | 'embed' // 'stream' = WebRTC, 'embed' = synced embeds
    currentServer?: string
    syncTimestamp?: number // Current playback position in seconds
    syncUpdatedAt?: Timestamp // When sync was last updated
    isPlaying?: boolean // Whether video is playing or paused
    controllerId?: string // UID of the user currently controlling playback
}

// ==================== ROOM CLOSURE ====================

/**
 * Close a room (mark as closed and optionally delete)
 */
export async function closeRoom(
    roomId: string,
    userId: string,
    isAdmin: boolean = false
): Promise<{ success: boolean; error?: string }> {
    if (!db) return { success: false, error: 'Database not initialized' }

    try {
        const roomRef = doc(db, 'rooms', roomId)
        const roomDoc = await getDoc(roomRef)

        if (!roomDoc.exists()) {
            return { success: false, error: 'Room not found' }
        }

        const roomData = roomDoc.data() as Room

        // Check permissions
        const isHost = roomData.hostId === userId || roomData.hostId === 'anonymous'

        if (!isHost && !isAdmin) {
            return { success: false, error: 'You do not have permission to close this room' }
        }

        // Delete the room and its subcollections
        await deleteRoomWithSubcollections(roomId)

        return { success: true }
    } catch (error) {
        console.error('Error closing room:', error)
        return { success: false, error: 'Failed to close room' }
    }
}

/**
 * Delete room and all its subcollections (messages, etc.)
 */
async function deleteRoomWithSubcollections(roomId: string): Promise<void> {
    if (!db) return

    try {
        // Delete messages subcollection
        const messagesRef = collection(db, 'rooms', roomId, 'messages')
        const messagesSnapshot = await getDocs(messagesRef)
        const deletePromises = messagesSnapshot.docs.map(doc => deleteDoc(doc.ref))
        await Promise.all(deletePromises)

        // Delete the room document
        await deleteDoc(doc(db, 'rooms', roomId))
    } catch (error) {
        console.error('Error deleting room subcollections:', error)
        throw error
    }
}

/**
 * Transfer host to another user (when host leaves)
 */
export async function transferHost(
    roomId: string,
    newHostId: string
): Promise<boolean> {
    if (!db) return false

    try {
        await updateDoc(doc(db, 'rooms', roomId), {
            hostId: newHostId,
            lastActive: serverTimestamp()
        })
        return true
    } catch (error) {
        console.error('Error transferring host:', error)
        return false
    }
}

/**
 * Update room activity timestamp (heartbeat)
 */
export async function updateRoomActivity(roomId: string): Promise<boolean> {
    if (!db) return false

    try {
        await updateDoc(doc(db, 'rooms', roomId), {
            lastActive: serverTimestamp()
        })
        return true
    } catch (error) {
        console.error('Error updating room activity:', error)
        return false
    }
}

// ==================== CLEANUP ====================

/**
 * Get stale rooms (inactive for more than specified minutes)
 */
export async function getStaleRooms(inactiveMinutes: number = 30): Promise<Room[]> {
    if (!db) return []

    try {
        const cutoffTime = new Date(Date.now() - inactiveMinutes * 60 * 1000)
        const cutoffTimestamp = Timestamp.fromDate(cutoffTime)

        const q = query(
            collection(db, 'rooms'),
            where('lastActive', '<', cutoffTimestamp)
        )

        const snapshot = await getDocs(q)
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Room))
    } catch (error) {
        console.error('Error fetching stale rooms:', error)
        return []
    }
}

/**
 * Clean up stale rooms (auto-close)
 * Call this periodically from admin page or a background process
 */
export async function cleanupStaleRooms(inactiveMinutes: number = 30): Promise<number> {
    if (!db) return 0

    try {
        const staleRooms = await getStaleRooms(inactiveMinutes)

        // Don't delete persistent rooms
        const roomsToDelete = staleRooms.filter(room => !room.isPersistent)

        let deletedCount = 0
        for (const room of roomsToDelete) {
            try {
                await deleteRoomWithSubcollections(room.id)
                deletedCount++
                console.log(`Cleaned up stale room: ${room.id}`)
            } catch (error) {
                console.error(`Failed to delete room ${room.id}:`, error)
            }
        }

        return deletedCount
    } catch (error) {
        console.error('Error during cleanup:', error)
        return 0
    }
}

/**
 * Get all rooms (for admin)
 */
export async function getAllRooms(): Promise<Room[]> {
    if (!db) return []

    try {
        const snapshot = await getDocs(collection(db, 'rooms'))
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Room))
    } catch (error) {
        console.error('Error fetching all rooms:', error)
        return []
    }
}

/**
 * Check if user is admin/dev
 */
export async function isUserAdmin(userId: string): Promise<boolean> {
    if (!db) return false

    try {
        const userDoc = await getDoc(doc(db, 'users', userId))
        if (userDoc.exists()) {
            const data = userDoc.data()
            return data.role === 'admin' || data.role === 'dev' || data.isAdmin === true
        }
        return false
    } catch (error) {
        console.error('Error checking admin status:', error)
        return false
    }
}
