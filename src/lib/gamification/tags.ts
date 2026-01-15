// ============================================
// ALL TAGS - COMBINED EXPORT
// ============================================

import { Tag } from './types'
import { TAGS_PART_1 } from './tags-part1'
import { TAGS_PART_2 } from './tags-part2'
import { TAGS_PART_3 } from './tags-part3'

// Combine all tags
export const ALL_TAGS: Tag[] = [
    ...TAGS_PART_1,
    ...TAGS_PART_2,
    ...TAGS_PART_3,
]

// Helper: Get tag by ID
export function getTagById(id: string): Tag | undefined {
    return ALL_TAGS.find(t => t.id === id)
}

// Helper: Get tags by category
export function getTagsByCategory(category: string): Tag[] {
    return ALL_TAGS.filter(t => t.category === category)
}

// Helper: Get tags by rarity
export function getTagsByRarity(rarity: string): Tag[] {
    return ALL_TAGS.filter(t => t.rarity === rarity)
}

// Tag counts for reference
export const TAG_COUNTS = {
    total: ALL_TAGS.length,
    byCategory: {
        status: ALL_TAGS.filter(t => t.category === 'status').length,
        viewing_habits: ALL_TAGS.filter(t => t.category === 'viewing_habits').length,
        genre_lover: ALL_TAGS.filter(t => t.category === 'genre_lover').length,
        social: ALL_TAGS.filter(t => t.category === 'social').length,
        time_based: ALL_TAGS.filter(t => t.category === 'time_based').length,
        milestone: ALL_TAGS.filter(t => t.category === 'milestone').length,
        admin: ALL_TAGS.filter(t => t.category === 'admin').length,
        community: ALL_TAGS.filter(t => t.category === 'community').length,
        fun: ALL_TAGS.filter(t => t.category === 'fun').length,
        streak: ALL_TAGS.filter(t => t.category === 'streak').length,
        exclusive: ALL_TAGS.filter(t => t.category === 'exclusive').length,
        secret: ALL_TAGS.filter(t => t.category === 'secret').length,
        special_events: ALL_TAGS.filter(t => t.category === 'special_events').length,
    },
    byRarity: {
        common: ALL_TAGS.filter(t => t.rarity === 'common').length,
        uncommon: ALL_TAGS.filter(t => t.rarity === 'uncommon').length,
        rare: ALL_TAGS.filter(t => t.rarity === 'rare').length,
        legendary: ALL_TAGS.filter(t => t.rarity === 'legendary').length,
        exclusive: ALL_TAGS.filter(t => t.rarity === 'exclusive').length,
        admin: ALL_TAGS.filter(t => t.rarity === 'admin').length,
    }
}

console.log(`Loaded ${TAG_COUNTS.total} tags`)
