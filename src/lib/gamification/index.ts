// ============================================
// GAMIFICATION - MAIN INDEX
// ============================================

// Types
export * from './types'

// Levels & Ranks
export * from './levels'

// Achievements
export {
    ALL_ACHIEVEMENTS,
    getAchievementById,
    getAchievementsByCategory,
    getAchievementsByRarity,
    getSecretAchievements,
    getPublicAchievements,
    ACHIEVEMENT_COUNTS
} from './achievements'

// Tags
export {
    ALL_TAGS,
    getTagById,
    getTagsByCategory,
    getTagsByRarity,
    TAG_COUNTS
} from './tags'

// Service
export {
    initializeGamificationProfile,
    addXP,
    grantAchievement,
    updateAchievementProgress,
    checkAchievements,
    grantTag,
    removeTag,
    setFeaturedTag,
    trackEvent,
    getGamificationProfile,
    getGamificationStats,
    adminGrantAchievement,
    adminRevokeAchievement,
    adminGrantTag,
    adminSetXP,
    adminSetLevel,
    adminSetCustomRank,
    getLeaderboard,
    updateWatchProgress,
} from './service'
