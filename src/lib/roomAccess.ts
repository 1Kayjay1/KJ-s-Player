/**
 * ROOM ACCESS UTILITIES
 * 
 * Handles private room access codes and encrypted join links
 */

/**
 * Generate a random 6-character access code
 */
export function generateAccessCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // Exclude confusing chars (0,O,1,I)
    let code = ''
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
}

/**
 * Encode room ID and access code into a shareable token
 * Uses base64 encoding (simple obfuscation, not encryption)
 */
export function encodeJoinToken(roomId: string, accessCode: string): string {
    const data = JSON.stringify({ r: roomId, c: accessCode, t: Date.now() })
    // Encode to base64 and make URL-safe
    return btoa(data)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '')
}

/**
 * Decode a join token back to room ID and access code
 */
export function decodeJoinToken(token: string): { roomId: string; accessCode: string } | null {
    try {
        // Restore base64 format
        let base64 = token.replace(/-/g, '+').replace(/_/g, '/')
        // Add back padding if needed
        while (base64.length % 4) {
            base64 += '='
        }
        const decoded = atob(base64)
        const data = JSON.parse(decoded)
        return {
            roomId: data.r,
            accessCode: data.c
        }
    } catch (error) {
        console.error('Failed to decode join token:', error)
        return null
    }
}

/**
 * Generate a full shareable join URL
 */
export function generateJoinUrl(roomId: string, accessCode: string, baseUrl?: string): string {
    const token = encodeJoinToken(roomId, accessCode)
    const base = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '')
    return `${base}/join?token=${token}`
}

/**
 * Validate an access code against a room's stored code
 */
export function validateAccessCode(input: string, storedCode: string): boolean {
    // Case-insensitive comparison
    return input.toUpperCase().trim() === storedCode.toUpperCase().trim()
}
