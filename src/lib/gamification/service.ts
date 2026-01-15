// ============================================
// GAMIFICATION SERVICE - Core Logic
// ============================================

import { db } from '../firebase'
import { doc, getDoc, setDoc, updateDoc, increment, arrayUnion, Timestamp, query, collection, orderBy, limit, getDocs, deleteField, collectionGroup } from 'firebase/firestore'
import {
    GamificationProfile,
    GamificationStats,
    GamificationEvent,
    GamificationEventType,
    RankName,
    GamificationNotification,
    NotificationType,
    LeaderboardEntry
} from './types'
import { ALL_ACHIEVEMENTS, getAchievementById } from './achievements'
import { ALL_TAGS, getTagById } from './tags'
import {
    getLevelFromTotalXP,
    getRankFromLevel,
    getXPForAction,
    XP_FOR_LEVEL_77
} from './levels'

// -------------------- INITIALIZATION --------------------

export async function initializeGamificationProfile(userId: string): Promise<GamificationProfile> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
    const statsRef = doc(db, 'users', userId, 'gamification', 'stats')

    const existingProfile = await getDoc(profileRef)

    if (existingProfile.exists()) {
        return existingProfile.data() as GamificationProfile
    }

    const newProfile: GamificationProfile = {
        level: 1,
        xp: 0,
        totalXp: 0,
        rank: 'Bronze',
        tags: [],
        featuredTag: null,
        unlockedAchievements: [],
        achievementProgress: {},
        secretsFound: 0,
        joinedAt: new Date(),
    }

    const initialStats: GamificationStats = {
        totalWatchTimeMinutes: 0,
        moviesWatched: 0,
        tvEpisodesWatched: 0,
        uniqueTitlesWatched: 0,
        showsCompleted: 0,
        seasonsCompleted: 0,
        partiesHosted: 0,
        partiesJoined: 0,
        partyMinutesWatched: 0,
        messagesSent: 0,
        invitesSent: 0,
        genresWatched: {},
        favoriteGenre: null,
        midnightSessions: 0,
        threeAmSessions: 0,
        morningBirdSessions: 0,
        weekendWatches: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastWatchDate: null,
        longestSessionMinutes: 0,
        sessionsOver3Hours: 0,
        sessionsOver5Hours: 0,
        sessionsOver8Hours: 0,
        sessionsOver12Hours: 0,
        decadesWatched: {},
        languagesWatched: {},
        rewatches: 0,
        firstDayWatches: 0,
        trendingWatches: 0,
        lowRatedGemsWatched: 0,
        holidayWatches: {},
    }

    await setDoc(profileRef, newProfile)
    await setDoc(statsRef, initialStats)

    return newProfile
}

// -------------------- XP & LEVEL MANAGEMENT --------------------

export async function addXP(
    userId: string,
    amount: number,
    source: string
): Promise<{ newLevel: number; newRank: RankName; leveledUp: boolean; rankedUp: boolean }> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
    const profileSnap = await getDoc(profileRef)

    if (!profileSnap.exists()) {
        await initializeGamificationProfile(userId)
        return addXP(userId, amount, source)
    }

    const profile = profileSnap.data() as GamificationProfile
    const oldLevel = profile.level
    const oldRank = profile.rank

    const newTotalXp = profile.totalXp + amount
    const newLevel = getLevelFromTotalXP(newTotalXp)
    const newRankData = getRankFromLevel(newLevel)

    await updateDoc(profileRef, {
        xp: increment(amount),
        totalXp: newTotalXp,
        level: newLevel,
        rank: newRankData.name,
    })

    const leveledUp = newLevel > oldLevel
    const rankedUp = newRankData.name !== oldRank

    // Create notifications if leveled/ranked up
    if (leveledUp) {
        await createNotification(userId, {
            id: `level_${newLevel}_${Date.now()}`,
            type: 'level_up',
            title: `Level ${newLevel}!`,
            description: `You've reached level ${newLevel}!`,
            icon: '⬆️',
            xpAmount: amount,
            timestamp: new Date(),
            seen: false,
        })
    }

    if (rankedUp) {
        await createNotification(userId, {
            id: `rank_${newRankData.name}_${Date.now()}`,
            type: 'rank_up',
            title: `${newRankData.name} Rank!`,
            description: `You've achieved ${newRankData.name} rank!`,
            icon: newRankData.icon,
            timestamp: new Date(),
            seen: false,
        })
    }

    return { newLevel, newRank: newRankData.name, leveledUp, rankedUp }
}

// -------------------- ACHIEVEMENT MANAGEMENT --------------------

export async function grantAchievement(
    userId: string,
    achievementId: string
): Promise<boolean> {
    const achievement = getAchievementById(achievementId)
    if (!achievement) return false
    if (!db) throw new Error('Firestore not initialized')

    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
    const profile = (await getDoc(profileRef)).data() as GamificationProfile

    // Already unlocked
    if (profile.unlockedAchievements.includes(achievementId)) {
        return false
    }

    // Grant the achievement
    await updateDoc(profileRef, {
        unlockedAchievements: arrayUnion(achievementId),
        [`achievementsUnlockedAt.${achievementId}`]: Timestamp.now(),
        secretsFound: achievement.isSecret ? increment(1) : profile.secretsFound,
    })

    // Add XP reward
    await addXP(userId, achievement.xpReward, `achievement_${achievementId}`)

    // Create notification
    await createNotification(userId, {
        id: `achievement_${achievementId}_${Date.now()}`,
        type: 'achievement',
        title: achievement.isSecret ? 'Secret Unlocked!' : 'Achievement Unlocked!',
        description: achievement.isSecret
            ? `${achievement.name} - ${achievement.revealedDescription || achievement.description}`
            : `${achievement.name} - ${achievement.description}`,
        icon: achievement.icon,
        rarity: achievement.rarity,
        xpAmount: achievement.xpReward,
        timestamp: new Date(),
        seen: false,
    })

    return true
}

export async function updateAchievementProgress(
    userId: string,
    achievementId: string,
    progress: number
): Promise<void> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')

    await updateDoc(profileRef, {
        [`achievementProgress.${achievementId}`]: progress,
    })
}

export async function checkAchievements(
    userId: string,
    stats: GamificationStats
): Promise<string[]> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
    const profile = (await getDoc(profileRef)).data() as GamificationProfile

    const unlockedNow: string[] = []

    for (const achievement of ALL_ACHIEVEMENTS) {
        // Skip if already unlocked
        if (profile.unlockedAchievements.includes(achievement.id)) {
            continue
        }

        // Check if requirement is met
        const isMet = checkRequirement(achievement.requirement, stats, profile)

        if (isMet) {
            const granted = await grantAchievement(userId, achievement.id)
            if (granted) {
                unlockedNow.push(achievement.id)
            }
        }
    }

    return unlockedNow
}

function checkRequirement(
    requirement: { type: string; value: number | string; comparison?: string },
    stats: GamificationStats,
    profile: GamificationProfile
): boolean {
    const { type, value, comparison = 'gte' } = requirement

    // Get the actual value from stats or profile
    let actual: number | string = 0

    // Stats-based requirements
    if (type in stats) {
        actual = (stats as any)[type]
    }

    // Profile-based requirements
    if (type === 'level') {
        actual = profile.level
    }

    // Special requirement types
    if (type.startsWith('genre')) {
        const genre = type.replace('genre', '')
        actual = stats.genresWatched[genre] || 0
    }

    if (type.startsWith('decade')) {
        const decade = type.replace('decade', '')
        actual = stats.decadesWatched[decade] || 0
    }

    // Compare
    const numValue = typeof value === 'number' ? value : parseFloat(value as string)
    const numActual = typeof actual === 'number' ? actual : parseFloat(actual as string)

    switch (comparison) {
        case 'eq': return numActual === numValue
        case 'gte': return numActual >= numValue
        case 'gt': return numActual > numValue
        case 'lte': return numActual <= numValue
        case 'lt': return numActual < numValue
        default: return numActual >= numValue
    }
}

// -------------------- TAG MANAGEMENT --------------------

export async function grantTag(userId: string, tagId: string): Promise<boolean> {
    const tag = getTagById(tagId)
    if (!tag) return false
    if (!db) throw new Error('Firestore not initialized')

    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
    const profile = (await getDoc(profileRef)).data() as GamificationProfile

    if (profile.tags.includes(tagId)) {
        return false
    }

    await updateDoc(profileRef, {
        tags: arrayUnion(tagId),
    })

    await createNotification(userId, {
        id: `tag_${tagId}_${Date.now()}`,
        type: 'tag_earned',
        title: 'New Tag!',
        description: `You earned the "${tag.name}" tag!`,
        icon: tag.icon,
        rarity: tag.rarity,
        timestamp: new Date(),
        seen: false,
    })

    return true
}

export async function removeTag(userId: string, tagId: string): Promise<boolean> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
    const profile = (await getDoc(profileRef)).data() as GamificationProfile

    const newTags = profile.tags.filter(t => t !== tagId)

    await updateDoc(profileRef, {
        tags: newTags,
        featuredTag: profile.featuredTag === tagId ? null : profile.featuredTag,
    })

    return true
}

export async function setFeaturedTag(userId: string, tagId: string | null): Promise<void> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')

    await updateDoc(profileRef, {
        featuredTag: tagId,
    })
}

// -------------------- EVENT TRACKING --------------------

export async function trackEvent(
    userId: string,
    event: GamificationEventType,
    metadata: Record<string, any> = {}
): Promise<void> {
    if (!db) throw new Error('Firestore not initialized')
    const statsRef = doc(db, 'users', userId, 'gamification', 'stats')
    const statsSnap = await getDoc(statsRef)

    if (!statsSnap.exists()) {
        await initializeGamificationProfile(userId)
    }

    const updates: Record<string, any> = {}

    switch (event) {
        case 'movie_completed':
            updates.moviesWatched = increment(1)
            updates.uniqueTitlesWatched = increment(1)
            if (metadata.duration) {
                updates.totalWatchTimeMinutes = increment(metadata.duration)
            }
            if (metadata.genres) {
                for (const genre of metadata.genres) {
                    updates[`genresWatched.${genre}`] = increment(1)
                }
            }
            if (metadata.year) {
                const decade = `${Math.floor(metadata.year / 10) * 10}s`
                updates[`decadesWatched.${decade}`] = increment(1)
            }
            // Add XP for movie
            await addXP(userId, getXPForAction('movie_completed'), 'movie_completed')
            break

        case 'tv_episode_completed':
            updates.tvEpisodesWatched = increment(1)
            if (metadata.duration) {
                updates.totalWatchTimeMinutes = increment(metadata.duration)
            }
            await addXP(userId, getXPForAction('tv_episode_completed'), 'tv_episode_completed')
            break

        case 'tv_season_completed':
            updates.seasonsCompleted = increment(1)
            await addXP(userId, getXPForAction('tv_season_completed'), 'tv_season_completed')
            break

        case 'tv_show_completed':
            updates.showsCompleted = increment(1)
            await addXP(userId, getXPForAction('tv_show_completed'), 'tv_show_completed')
            break

        case 'party_hosted':
            updates.partiesHosted = increment(1)
            await addXP(userId, getXPForAction('party_hosted'), 'party_hosted')
            break

        case 'party_joined':
            updates.partiesJoined = increment(1)
            await addXP(userId, getXPForAction('party_joined'), 'party_joined')
            break

        case 'message_sent':
            updates.messagesSent = increment(1)
            // Give XP every 10 messages
            const stats = statsSnap.data() as GamificationStats
            if ((stats.messagesSent + 1) % 10 === 0) {
                await addXP(userId, getXPForAction('messages_10'), 'messages_10')
            }
            break

        case 'login':
            // Handle streak logic
            const currentStats = statsSnap.data() as GamificationStats
            const today = new Date().toISOString().split('T')[0]
            const lastWatch = currentStats.lastWatchDate

            if (lastWatch !== today) {
                const yesterday = new Date()
                yesterday.setDate(yesterday.getDate() - 1)
                const yesterdayStr = yesterday.toISOString().split('T')[0]

                if (lastWatch === yesterdayStr) {
                    // Streak continues
                    updates.currentStreak = increment(1)
                    const newStreak = currentStats.currentStreak + 1
                    if (newStreak > currentStats.longestStreak) {
                        updates.longestStreak = newStreak
                    }
                    // Streak XP bonus
                    await addXP(userId, 10 * Math.min(newStreak, 30), 'daily_streak')
                } else if (lastWatch !== today) {
                    // Streak broken
                    updates.currentStreak = 1
                }

                updates.lastWatchDate = today
                await addXP(userId, getXPForAction('first_watch_today'), 'first_watch_today')
            }
            break

        case 'passion_of_christ_completed':
            // Grant "Disciple" tag
            await grantTag(userId, 'tag_disciple')

            // Grant "The Passion" achievement
            await grantAchievement(userId, 'ach_passion')

            // Boost to Level 77 XP if current XP is lower
            const currentXP = statsSnap.data()?.totalXp || 0
            if (currentXP < XP_FOR_LEVEL_77) {
                // Calculate difference needed to reach Level 77
                const xpNeeded = XP_FOR_LEVEL_77 - currentXP
                await addXP(userId, xpNeeded, 'easter_egg_disciple')
            }
            break

        case 'progress_update':
            // This event is fired frequently, so we don't want to spam DB writes or notifications
            // We'll handle this in a separate function updateWatchProgress
            break
    }

    // Apply updates
    if (Object.keys(updates).length > 0) {
        await updateDoc(statsRef, updates)
    }

    // Check for new achievements
    const updatedStats = (await getDoc(statsRef)).data() as GamificationStats
    await checkAchievements(userId, updatedStats)
}

// -------------------- NOTIFICATIONS --------------------

async function createNotification(
    userId: string,
    notification: GamificationNotification
): Promise<void> {
    if (!db) throw new Error('Firestore not initialized')
    const notifRef = doc(db, 'users', userId, 'gamification', 'profile', 'notifications', notification.id)
    await setDoc(notifRef, {
        ...notification,
        timestamp: Timestamp.fromDate(notification.timestamp),
    })
}

// -------------------- GETTERS --------------------

export async function getGamificationProfile(userId: string): Promise<GamificationProfile | null> {
    if (!db) return null
    const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
    const snap = await getDoc(profileRef)
    return snap.exists() ? snap.data() as GamificationProfile : null
}

export async function getGamificationStats(userId: string): Promise<GamificationStats | null> {
    if (!db) return null
    const statsRef = doc(db, 'users', userId, 'gamification', 'stats')
    const snap = await getDoc(statsRef)
    return snap.exists() ? snap.data() as GamificationStats : null
}

// -------------------- LEADERBOARD --------------------

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
    if (!db) return []

    try {
        // Get all users first, then fetch their gamification profiles
        const usersRef = collection(db, 'users')
        const usersSnapshot = await getDocs(usersRef)

        const leaderboard: LeaderboardEntry[] = []

        for (const userDoc of usersSnapshot.docs) {
            const userData = userDoc.data()
            const userId = userDoc.id

            // Fetch gamification profile
            const profileRef = doc(db, 'users', userId, 'gamification', 'profile')
            const profileSnap = await getDoc(profileRef)

            if (profileSnap.exists()) {
                const profileData = profileSnap.data() as GamificationProfile

                // Fetch stats for watch time
                const statsRef = doc(db, 'users', userId, 'gamification', 'stats')
                const statsSnap = await getDoc(statsRef)
                const statsData = statsSnap.exists() ? statsSnap.data() as GamificationStats : null
                const watchTimeMinutes = statsData?.totalWatchTimeMinutes || 0

                leaderboard.push({
                    uid: userId,
                    displayName: userData.displayName || userData.username || 'User',
                    level: profileData.level,
                    rank: profileData.rank,
                    totalXp: profileData.totalXp,
                    featuredTag: profileData.featuredTag,
                    accentColor: userData.accentColor || '#007bff',
                    watchTimeMinutes
                })
            }
        }

        // Sort by totalXp descending
        leaderboard.sort((a, b) => b.totalXp - a.totalXp)

        // Return top 50
        return leaderboard.slice(0, 50)
    } catch (error) {
        console.error('Error fetching leaderboard:', error)
        return []
    }
}

// -------------------- ADMIN FUNCTIONS --------------------

export async function adminGrantAchievement(
    adminId: string,
    targetUserId: string,
    achievementId: string
): Promise<boolean> {
    // In production, verify adminId has admin role
    return grantAchievement(targetUserId, achievementId)
}

export async function adminRevokeAchievement(
    adminId: string,
    targetUserId: string,
    achievementId: string
): Promise<boolean> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', targetUserId, 'gamification', 'profile')
    const profile = (await getDoc(profileRef)).data() as GamificationProfile

    const newAchievements = profile.unlockedAchievements.filter(a => a !== achievementId)

    await updateDoc(profileRef, {
        unlockedAchievements: newAchievements,
    })

    return true
}

export async function adminGrantTag(
    adminId: string,
    targetUserId: string,
    tagId: string
): Promise<boolean> {
    return grantTag(targetUserId, tagId)
}

export async function adminSetXP(
    adminId: string,
    targetUserId: string,
    xp: number
): Promise<void> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', targetUserId, 'gamification', 'profile')
    const level = getLevelFromTotalXP(xp)
    const rank = getRankFromLevel(level)

    await updateDoc(profileRef, {
        totalXp: xp,
        xp: xp,
        level: level,
        rank: rank.name,
    })
}

export async function adminSetLevel(
    adminId: string,
    targetUserId: string,
    level: number
): Promise<void> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', targetUserId, 'gamification', 'profile')
    const rank = getRankFromLevel(level)

    await updateDoc(profileRef, {
        level: level,
        rank: rank.name,
    })
}

export async function adminSetCustomRank(
    adminId: string,
    targetUserId: string,
    customRank: string | null
): Promise<void> {
    if (!db) throw new Error('Firestore not initialized')
    const profileRef = doc(db, 'users', targetUserId, 'gamification', 'profile')

    await updateDoc(profileRef, {
        customRank: customRank || deleteField()
    })
}

// -------------------- WATCH PROGRESS --------------------

export async function updateWatchProgress(
    userId: string,
    contentId: string,
    contentType: 'movie' | 'episode',
    duration: number,
    totalDuration: number,
    metadata: Record<string, any> = {}
): Promise<void> {
    if (!db) return
    const progressRef = doc(db, 'users', userId, 'progress', contentId)

    // Calculate percentage
    const percentage = duration / totalDuration

    // Check previous state
    const progressDoc = await getDoc(progressRef)
    const wasCompleted = progressDoc.exists() && progressDoc.data().completed

    // Mark as completed if > 90%
    if (percentage > 0.9) {
        await setDoc(progressRef, {
            ...metadata,
            duration,
            totalDuration,
            percentage,
            completed: true,
            lastUpdated: new Date()
        }, { merge: true })

        // Trigger completion event if not previously completed
        if (!wasCompleted) {
            if (contentType === 'movie') {
                await trackEvent(userId, 'movie_completed', {
                    duration: totalDuration, // Use total duration for XP calc
                    ...metadata
                })
            } else if (contentType === 'episode') {
                await trackEvent(userId, 'tv_episode_completed', {
                    duration: totalDuration,
                    ...metadata
                })
            }
        }
    } else {
        await setDoc(progressRef, {
            ...metadata,
            duration,
            totalDuration,
            percentage,
            completed: false,
            lastUpdated: new Date()
        }, { merge: true })

        // Track progress update event (for potential "minutes watched" stats without completion)
        // We'll throttle this in trackEvent or just rely on the stats update here?
        // Actually trackEvent('progress_update') was added but empty.
        // We might want to update 'totalWatchTimeMinutes' incrementally?
        // That's hard because we don't know the delta.
        // Better to just track total time in 'progress' doc and maybe update stats periodically?
        // For now, let's leave it.
    }
}
