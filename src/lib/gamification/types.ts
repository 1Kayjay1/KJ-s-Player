// ============================================
// GAMIFICATION SYSTEM - TYPE DEFINITIONS
// ============================================

// -------------------- ACHIEVEMENTS --------------------

export type AchievementRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'secret'

export type AchievementCategory =
    | 'getting_started'
    | 'movie_milestones'
    | 'tv_milestones'
    | 'series_completionist'
    | 'genre_explorer'
    | 'marathon_master'
    | 'party_animal'
    | 'social_butterfly'
    | 'time_traveler'
    | 'calendar_collector'
    | 'streak_keeper'
    | 'night_owl'
    | 'early_bird'
    | 'weekend_warrior'
    | 'movie_easter_eggs'
    | 'decade_diver'
    | 'language_learner'
    | 'studio_fan'
    | 'actor_director_fan'
    | 'hidden_gems'
    | 'trending_tracker'
    | 'nostalgic'
    | 'speed_demon'
    | 'secret'
    | 'admin_granted'

export interface AchievementRequirement {
    type: string // e.g., 'moviesWatched', 'partiesHosted', 'consecutiveDays', 'watchAtTime', etc.
    value: number | string
    comparison?: 'eq' | 'gte' | 'lte' | 'gt' | 'lt'
}

export interface Achievement {
    id: string
    name: string
    description: string
    icon: string
    category: AchievementCategory
    rarity: AchievementRarity
    xpReward: number
    requirement: AchievementRequirement
    isSecret: boolean
    revealedDescription?: string // Shown after unlock for secret achievements
    createdBy: 'system' | string
}

// -------------------- TAGS --------------------

export type TagRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'exclusive' | 'admin'

export type TagCategory =
    | 'status'
    | 'viewing_habits'
    | 'genre_lover'
    | 'social'
    | 'achievement'
    | 'time_based'
    | 'milestone'
    | 'special_events'
    | 'rare'
    | 'admin'
    | 'community'
    | 'fun'
    | 'streak'
    | 'exclusive'
    | 'secret'

export interface TagRequirement {
    type: string
    value: number | string
    comparison?: 'eq' | 'gte' | 'lte' | 'gt' | 'lt'
}

export interface Tag {
    id: string
    name: string
    description: string
    color: string
    icon: string
    category: TagCategory
    rarity: TagRarity
    requirement: TagRequirement | null // null = admin only
    createdBy: 'system' | string
}

// -------------------- RANKS & LEVELS --------------------

export type RankName = string

export interface Rank {
    name: RankName
    minLevel: number
    maxLevel: number
    color: string
    secondaryColor?: string
    glowColor?: string
    icon: string
    isAnimated?: boolean // For special ranks like Mythic
    effect?: 'nebula' | 'galaxy' | 'space' | 'flame' | 'arcane' | 'shadow' | 'beast' | 'cosmic' | 'divine' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'void' | 'aurora' // Visual effect identifier
    themeIndex?: number // Which theme group (0-6) for animations
}

export interface LevelThreshold {
    level: number
    xpRequired?: number
    totalXpRequired: number
    rank?: RankName
}

// -------------------- USER GAMIFICATION DATA --------------------

export interface GamificationProfile {
    level: number
    xp: number
    totalXp: number
    rank: RankName
    customRank?: string // Admin-assigned custom rank title
    tags: string[]
    featuredTag: string | null
    unlockedAchievements: string[]
    achievementsUnlockedAt?: Record<string, any> // Timestamp
    achievementProgress: Record<string, number>
    secretsFound: number
    joinedAt: Date
}

export interface GamificationStats {
    // Watch Stats
    totalWatchTimeMinutes: number
    moviesWatched: number
    tvEpisodesWatched: number
    uniqueTitlesWatched: number
    showsCompleted: number
    seasonsCompleted: number

    // Party Stats
    partiesHosted: number
    partiesJoined: number
    partyMinutesWatched: number

    // Social Stats
    messagesSent: number
    invitesSent: number

    // Genre Stats
    genresWatched: Record<string, number>
    favoriteGenre: string | null

    // Time Stats
    midnightSessions: number
    threeAmSessions: number
    morningBirdSessions: number
    weekendWatches: number

    // Streak Stats
    currentStreak: number
    longestStreak: number
    lastWatchDate: string | null

    // Session Stats
    longestSessionMinutes: number
    sessionsOver3Hours: number
    sessionsOver5Hours: number
    sessionsOver8Hours: number
    sessionsOver12Hours: number

    // Decade Stats
    decadesWatched: Record<string, number>

    // Language Stats
    languagesWatched: Record<string, number>

    // Special Stats
    rewatches: number
    firstDayWatches: number // Movies watched on release day
    trendingWatches: number
    lowRatedGemsWatched: number

    // Holiday Stats
    holidayWatches: Record<string, number>
}

// -------------------- EVENTS --------------------

export type GamificationEventType =
    | 'movie_started'
    | 'movie_completed'
    | 'tv_episode_started'
    | 'tv_episode_completed'
    | 'tv_season_completed'
    | 'tv_show_completed'
    | 'party_hosted'
    | 'party_joined'
    | 'message_sent'
    | 'invite_sent'
    | 'profile_updated'
    | 'login'
    | 'session_ended'
    | 'passion_of_christ_completed'
    | 'progress_update'

export interface GamificationEvent {
    type: GamificationEventType
    timestamp: Date
    metadata: Record<string, any>
}

// -------------------- XP SOURCES --------------------

export interface XPSource {
    action: string
    xp: number
    description: string
}

// -------------------- LEADERBOARD --------------------

export interface LeaderboardEntry {
    uid: string
    displayName: string
    level: number
    rank: RankName
    totalXp: number
    featuredTag: string | null
    accentColor: string
    watchTimeMinutes: number
}

// -------------------- NOTIFICATION --------------------

export type NotificationType = 'achievement' | 'level_up' | 'rank_up' | 'tag_earned' | 'xp_gained'

export interface GamificationNotification {
    id: string
    type: NotificationType
    title: string
    description: string
    icon: string
    rarity?: AchievementRarity | TagRarity
    xpAmount?: number
    timestamp: Date
    seen: boolean
}
