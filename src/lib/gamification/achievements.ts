// ============================================
// ALL ACHIEVEMENTS - COMBINED EXPORT
// ============================================

import { Achievement } from './types'
import { ACHIEVEMENTS_PART_1 } from './achievements-part1'
import { ACHIEVEMENTS_PART_2 } from './achievements-part2'
import { ACHIEVEMENTS_PART_3 } from './achievements-part3'
import { ACHIEVEMENTS_PART_4 } from './achievements-part4'
import { ACHIEVEMENTS_PART_5 } from './achievements-part5'
import { ACHIEVEMENTS_PART_6 } from './achievements-part6'

// Combine all achievements
export const ALL_ACHIEVEMENTS: Achievement[] = [
    ...ACHIEVEMENTS_PART_1,
    ...ACHIEVEMENTS_PART_2,
    ...ACHIEVEMENTS_PART_3,
    ...ACHIEVEMENTS_PART_4,
    ...ACHIEVEMENTS_PART_5,
    ...ACHIEVEMENTS_PART_6,
]

// Helper: Get achievement by ID
export function getAchievementById(id: string): Achievement | undefined {
    return ALL_ACHIEVEMENTS.find(a => a.id === id)
}

// Helper: Get achievements by category
export function getAchievementsByCategory(category: string): Achievement[] {
    return ALL_ACHIEVEMENTS.filter(a => a.category === category)
}

// Helper: Get achievements by rarity
export function getAchievementsByRarity(rarity: string): Achievement[] {
    return ALL_ACHIEVEMENTS.filter(a => a.rarity === rarity)
}

// Helper: Get secret achievements
export function getSecretAchievements(): Achievement[] {
    return ALL_ACHIEVEMENTS.filter(a => a.isSecret)
}

// Helper: Get non-secret achievements
export function getPublicAchievements(): Achievement[] {
    return ALL_ACHIEVEMENTS.filter(a => !a.isSecret)
}

// Achievement counts for reference
export const ACHIEVEMENT_COUNTS = {
    total: ALL_ACHIEVEMENTS.length,
    byCategory: {
        getting_started: ALL_ACHIEVEMENTS.filter(a => a.category === 'getting_started').length,
        movie_milestones: ALL_ACHIEVEMENTS.filter(a => a.category === 'movie_milestones').length,
        tv_milestones: ALL_ACHIEVEMENTS.filter(a => a.category === 'tv_milestones').length,
        series_completionist: ALL_ACHIEVEMENTS.filter(a => a.category === 'series_completionist').length,
        genre_explorer: ALL_ACHIEVEMENTS.filter(a => a.category === 'genre_explorer').length,
        marathon_master: ALL_ACHIEVEMENTS.filter(a => a.category === 'marathon_master').length,
        party_animal: ALL_ACHIEVEMENTS.filter(a => a.category === 'party_animal').length,
        social_butterfly: ALL_ACHIEVEMENTS.filter(a => a.category === 'social_butterfly').length,
        time_traveler: ALL_ACHIEVEMENTS.filter(a => a.category === 'time_traveler').length,
        calendar_collector: ALL_ACHIEVEMENTS.filter(a => a.category === 'calendar_collector').length,
        streak_keeper: ALL_ACHIEVEMENTS.filter(a => a.category === 'streak_keeper').length,
        decade_diver: ALL_ACHIEVEMENTS.filter(a => a.category === 'decade_diver').length,
        movie_easter_eggs: ALL_ACHIEVEMENTS.filter(a => a.category === 'movie_easter_eggs').length,
        speed_demon: ALL_ACHIEVEMENTS.filter(a => a.category === 'speed_demon').length,
        trending_tracker: ALL_ACHIEVEMENTS.filter(a => a.category === 'trending_tracker').length,
        secret: ALL_ACHIEVEMENTS.filter(a => a.category === 'secret').length,
        hidden_gems: ALL_ACHIEVEMENTS.filter(a => a.category === 'hidden_gems').length,
        nostalgic: ALL_ACHIEVEMENTS.filter(a => a.category === 'nostalgic').length,
        admin_granted: ALL_ACHIEVEMENTS.filter(a => a.category === 'admin_granted').length,
    },
    byRarity: {
        common: ALL_ACHIEVEMENTS.filter(a => a.rarity === 'common').length,
        uncommon: ALL_ACHIEVEMENTS.filter(a => a.rarity === 'uncommon').length,
        rare: ALL_ACHIEVEMENTS.filter(a => a.rarity === 'rare').length,
        epic: ALL_ACHIEVEMENTS.filter(a => a.rarity === 'epic').length,
        legendary: ALL_ACHIEVEMENTS.filter(a => a.rarity === 'legendary').length,
        mythic: ALL_ACHIEVEMENTS.filter(a => a.rarity === 'mythic').length,
        secret: ALL_ACHIEVEMENTS.filter(a => a.rarity === 'secret').length,
    },
    secrets: ALL_ACHIEVEMENTS.filter(a => a.isSecret).length,
}

console.log(`Loaded ${ACHIEVEMENT_COUNTS.total} achievements (${ACHIEVEMENT_COUNTS.secrets} secret)`)
