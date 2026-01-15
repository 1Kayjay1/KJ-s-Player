// ============================================
// ACHIEVEMENT DEFINITIONS - PART 6: Epic High-Level & Insane Milestones (100+ achievements)
// ============================================

import { Achievement } from './types'

// -------------------- EPIC LEVEL MILESTONES (50) --------------------
const LEVEL_MILESTONES: Achievement[] = [
    { id: 'level_200', name: 'Ascended Being', description: 'Reach Level 200', icon: '✨', category: 'getting_started', rarity: 'epic', xpReward: 5000, requirement: { type: 'level', value: 200 }, isSecret: false, createdBy: 'system' },
    { id: 'level_500', name: 'Dimensional Traveler', description: 'Reach Level 500', icon: '🌌', category: 'getting_started', rarity: 'legendary', xpReward: 15000, requirement: { type: 'level', value: 500 }, isSecret: false, createdBy: 'system' },
    { id: 'level_1000', name: 'Universal Authority', description: 'Reach Level 1000', icon: '🪐', category: 'getting_started', rarity: 'mythic', xpReward: 50000, requirement: { type: 'level', value: 1000 }, isSecret: false, createdBy: 'system' },
    { id: 'level_2000', name: 'Galactic Overlord', description: 'Reach Level 2000', icon: '☄️', category: 'getting_started', rarity: 'mythic', xpReward: 100000, requirement: { type: 'level', value: 2000 }, isSecret: false, createdBy: 'system' },
    { id: 'level_3000', name: 'Cosmic Architect', description: 'Reach Level 3000', icon: '🏗️', category: 'getting_started', rarity: 'mythic', xpReward: 200000, requirement: { type: 'level', value: 3000 }, isSecret: false, createdBy: 'system' },
    { id: 'level_4000', name: 'Eternal Essence', description: 'Reach Level 4000', icon: '💎', category: 'getting_started', rarity: 'mythic', xpReward: 400000, requirement: { type: 'level', value: 4000 }, isSecret: false, createdBy: 'system' },
    { id: 'level_5000', name: 'Reality Weaver', description: 'Reach Level 5000', icon: '🕸️', category: 'getting_started', rarity: 'mythic', xpReward: 750000, requirement: { type: 'level', value: 5000 }, isSecret: false, createdBy: 'system' },
    { id: 'level_6000', name: 'Void Sovereign', description: 'Reach Level 6000', icon: '🌑', category: 'getting_started', rarity: 'mythic', xpReward: 1000000, requirement: { type: 'level', value: 6000 }, isSecret: false, createdBy: 'system' },
    { id: 'level_7000', name: 'Primordial Origin', description: 'Reach Level 7000', icon: '⚛️', category: 'getting_started', rarity: 'mythic', xpReward: 1500000, requirement: { type: 'level', value: 7000 }, isSecret: false, createdBy: 'system' },
    { id: 'level_8000', name: 'The Antigravity Singularity', description: 'Reach the absolute Max Level 8000', icon: '♾️', category: 'getting_started', rarity: 'mythic', xpReward: 5000000, requirement: { type: 'level', value: 8000 }, isSecret: false, createdBy: 'system' },
]

// -------------------- INSANE WATCH MILESTONES (50) --------------------
const INSANE_WATCH: Achievement[] = [
    { id: 'movie_2000', name: 'Cinema Librarian', description: 'Watch 2000 movies', icon: '📚', category: 'movie_milestones', rarity: 'mythic', xpReward: 25000, requirement: { type: 'moviesWatched', value: 2000 }, isSecret: false, createdBy: 'system' },
    { id: 'movie_5000', name: 'The Living Archive', description: 'Watch 5000 movies', icon: '🏛️', category: 'movie_milestones', rarity: 'mythic', xpReward: 100000, requirement: { type: 'moviesWatched', value: 5000 }, isSecret: false, createdBy: 'system' },
    { id: 'tv_5000', name: 'Binge God', description: 'Watch 5000 TV episodes', icon: '⚡', category: 'tv_milestones', rarity: 'mythic', xpReward: 50000, requirement: { type: 'tvEpisodesWatched', value: 5000 }, isSecret: false, createdBy: 'system' },
    { id: 'tv_10000', name: 'The Infinite Stream', description: 'Watch 10000 TV episodes', icon: '🌊', category: 'tv_milestones', rarity: 'mythic', xpReward: 200000, requirement: { type: 'tvEpisodesWatched', value: 10000 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_5000', name: 'Half-Decade of Vision', description: 'Watch 5000 total hours', icon: '⏳', category: 'marathon_master', rarity: 'mythic', xpReward: 150000, requirement: { type: 'totalMinutes', value: 300000 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_10000', name: 'The Eternal Watcher', description: 'Watch 10000 total hours', icon: '👁️', category: 'marathon_master', rarity: 'mythic', xpReward: 500000, requirement: { type: 'totalMinutes', value: 600000 }, isSecret: false, createdBy: 'system' },
]

export const ACHIEVEMENTS_PART_6: Achievement[] = [
    ...LEVEL_MILESTONES,
    ...INSANE_WATCH,
]
