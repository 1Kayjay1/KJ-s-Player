// ============================================
// TAG DEFINITIONS - PART 1: Core Tags (100 tags)
// ============================================

import { Tag } from './types'

// -------------------- STATUS TAGS (15) --------------------
const STATUS_TAGS: Tag[] = [
    { id: 'beta_tester', name: 'Beta Tester', description: 'Early adopter of the platform', color: '#9B59B6', icon: '🧪', category: 'status', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'newcomer', name: 'Newcomer', description: 'New to the platform', color: '#3498DB', icon: '🌱', category: 'status', rarity: 'common', requirement: { type: 'level', value: 5, comparison: 'lt' }, createdBy: 'system' },
    { id: 'regular', name: 'Regular', description: 'Active member', color: '#27AE60', icon: '✨', category: 'status', rarity: 'common', requirement: { type: 'level', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'veteran', name: 'Veteran', description: 'Long-time member', color: '#E74C3C', icon: '🎖️', category: 'status', rarity: 'rare', requirement: { type: 'level', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'og', name: 'OG Player', description: 'Original member from launch', color: '#F39C12', icon: '👴', category: 'status', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'elite', name: 'Elite', description: 'Top tier member', color: '#8E44AD', icon: '💫', category: 'status', rarity: 'legendary', requirement: { type: 'level', value: 75, comparison: 'gte' }, createdBy: 'system' },
    { id: 'legendary_member', name: 'Legendary', description: 'Achieved legendary status', color: '#FFD700', icon: '🌟', category: 'status', rarity: 'legendary', requirement: { type: 'level', value: 90, comparison: 'gte' }, createdBy: 'system' },
    { id: 'mythic_member', name: 'Mythic', description: 'Reached the pinnacle', color: '#FF00FF', icon: '👑', category: 'status', rarity: 'legendary', requirement: { type: 'level', value: 100, comparison: 'eq' }, createdBy: 'system' },
    { id: 'active', name: 'Active', description: 'Currently active user', color: '#2ECC71', icon: '🟢', category: 'status', rarity: 'common', requirement: { type: 'lastActive', value: 7, comparison: 'lte' }, createdBy: 'system' },
    { id: 'returning', name: 'Returning', description: 'Came back after break', color: '#3498DB', icon: '🔄', category: 'status', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'supporter', name: 'Supporter', description: 'Supports the platform', color: '#E91E63', icon: '❤️', category: 'status', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'contributor', name: 'Contributor', description: 'Contributed to platform', color: '#9C27B0', icon: '🤝', category: 'status', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'verified', name: 'Verified', description: 'Verified account', color: '#2196F3', icon: '✓', category: 'status', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'trusted', name: 'Trusted', description: 'Trusted community member', color: '#4CAF50', icon: '🛡️', category: 'status', rarity: 'rare', requirement: { type: 'level', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'pioneer', name: 'Pioneer', description: 'First 100 users', color: '#FF5722', icon: '🚀', category: 'status', rarity: 'exclusive', requirement: null, createdBy: 'system' },
]

// -------------------- VIEWING HABITS TAGS (40) --------------------
const VIEWING_HABITS_TAGS: Tag[] = [
    { id: 'casual_viewer', name: 'Casual Viewer', description: 'Watches occasionally', color: '#7F8C8D', icon: '📺', category: 'viewing_habits', rarity: 'common', requirement: { type: 'moviesWatched', value: 10, comparison: 'lt' }, createdBy: 'system' },
    { id: 'avid_watcher', name: 'Avid Watcher', description: 'Watches regularly', color: '#27AE60', icon: '👀', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'moviesWatched', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'binge_watcher', name: 'Binge Watcher', description: 'Watches 5+ episodes in a day', color: '#E74C3C', icon: '🔥', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'maxEpisodesInDay', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'extreme_binger', name: 'Extreme Binger', description: 'Watches 10+ episodes in a day', color: '#8E44AD', icon: '⚡', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'maxEpisodesInDay', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'ultra_binger', name: 'Ultra Binger', description: 'Watches 15+ episodes in a day', color: '#9B59B6', icon: '💜', category: 'viewing_habits', rarity: 'epic', requirement: { type: 'maxEpisodesInDay', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'marathon_runner', name: 'Marathon Runner', description: 'Watched 5+ hours straight', color: '#E67E22', icon: '🏃', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'longestSession', value: 300, comparison: 'gte' }, createdBy: 'system' },
    { id: 'iron_viewer', name: 'Iron Viewer', description: 'Watched 8+ hours straight', color: '#95A5A6', icon: '🦾', category: 'viewing_habits', rarity: 'epic', requirement: { type: 'longestSession', value: 480, comparison: 'gte' }, createdBy: 'system' },
    { id: 'no_life', name: 'No Life', description: 'Watched 12+ hours straight', color: '#2C3E50', icon: '💀', category: 'viewing_habits', rarity: 'legendary', requirement: { type: 'longestSession', value: 720, comparison: 'gte' }, createdBy: 'system' },
    { id: 'movie_buff', name: 'Movie Buff', description: 'Prefers movies over TV', color: '#3498DB', icon: '🎬', category: 'viewing_habits', rarity: 'common', requirement: { type: 'movieRatio', value: 0.7, comparison: 'gte' }, createdBy: 'system' },
    { id: 'tv_addict', name: 'TV Addict', description: 'Prefers TV over movies', color: '#9B59B6', icon: '📺', category: 'viewing_habits', rarity: 'common', requirement: { type: 'tvRatio', value: 0.7, comparison: 'gte' }, createdBy: 'system' },
    { id: 'night_owl', name: 'Night Owl', description: 'Watches late at night', color: '#2C3E50', icon: '🦉', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'nightWatches', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'early_bird', name: 'Early Bird', description: 'Watches early morning', color: '#F1C40F', icon: '🐦', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'morningWatches', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'weekend_warrior', name: 'Weekend Warrior', description: 'Mainly watches on weekends', color: '#1ABC9C', icon: '📅', category: 'viewing_habits', rarity: 'common', requirement: { type: 'weekendRatio', value: 0.6, comparison: 'gte' }, createdBy: 'system' },
    { id: 'completionist', name: 'Completionist', description: 'Completed 10+ shows', color: '#27AE60', icon: '✅', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'showsCompleted', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'series_slayer', name: 'Series Slayer', description: 'Completed 25+ shows', color: '#E74C3C', icon: '⚔️', category: 'viewing_habits', rarity: 'epic', requirement: { type: 'showsCompleted', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'show_destroyer', name: 'Show Destroyer', description: 'Completed 50+ shows', color: '#8E44AD', icon: '💥', category: 'viewing_habits', rarity: 'legendary', requirement: { type: 'showsCompleted', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'rewatcher', name: 'Rewatcher', description: 'Watches same things again', color: '#3498DB', icon: '🔁', category: 'viewing_habits', rarity: 'common', requirement: { type: 'rewatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'explorer', name: 'Explorer', description: 'Tries new genres', color: '#1ABC9C', icon: '🧭', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'genresExplored', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'diverse_taste', name: 'Diverse Taste', description: 'Watches all genres equally', color: '#9B59B6', icon: '🌈', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'genresExplored', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'dedicated', name: 'Dedicated', description: 'High watch time', color: '#E67E22', icon: '💪', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'totalWatchTime', value: 6000, comparison: 'gte' }, createdBy: 'system' },
    // 20 more viewing habit tags
    { id: 'speedster', name: 'Speedster', description: 'Quick to finish shows', color: '#E74C3C', icon: '⚡', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'avgCompletionDays', value: 3, comparison: 'lte' }, createdBy: 'system' },
    { id: 'slow_burner', name: 'Slow Burner', description: 'Takes time with shows', color: '#3498DB', icon: '🐢', category: 'viewing_habits', rarity: 'common', requirement: { type: 'avgCompletionDays', value: 30, comparison: 'gte' }, createdBy: 'system' },
    { id: 'multitasker', name: 'Multitasker', description: 'Watches multiple shows', color: '#9B59B6', icon: '🎭', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'concurrentShows', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'focused', name: 'Focused', description: 'One show at a time', color: '#27AE60', icon: '🎯', category: 'viewing_habits', rarity: 'common', requirement: { type: 'concurrentShows', value: 1, comparison: 'eq' }, createdBy: 'system' },
    { id: 'critic', name: 'Critic', description: 'Watches lots of content', color: '#7F8C8D', icon: '📝', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'uniqueTitles', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'movie_marathon', name: 'Movie Marathon', description: '5 movies in a day', color: '#E67E22', icon: '🏃‍♂️', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'maxMoviesInDay', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'couch_potato', name: 'Couch Potato', description: '100+ hours watched', color: '#95A5A6', icon: '🥔', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'totalWatchTime', value: 6000, comparison: 'gte' }, createdBy: 'system' },
    { id: 'screen_time_king', name: 'Screen Time King', description: '500+ hours watched', color: '#F39C12', icon: '👑', category: 'viewing_habits', rarity: 'epic', requirement: { type: 'totalWatchTime', value: 30000, comparison: 'gte' }, createdBy: 'system' },
    { id: 'unstoppable', name: 'Unstoppable', description: '1000+ hours watched', color: '#8E44AD', icon: '🔥', category: 'viewing_habits', rarity: 'legendary', requirement: { type: 'totalWatchTime', value: 60000, comparison: 'gte' }, createdBy: 'system' },
    { id: 'trendsetter', name: 'Trendsetter', description: 'First to watch trending', color: '#E91E63', icon: '📈', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'trendingFirst', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'hidden_gem_finder', name: 'Hidden Gem Finder', description: 'Finds underrated content', color: '#00BCD4', icon: '💎', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'hiddenGems', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'classic_lover', name: 'Classic Lover', description: 'Watches older films', color: '#795548', icon: '🎞️', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'classicsWatched', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'modern_fan', name: 'Modern Fan', description: 'Only recent releases', color: '#673AB7', icon: '🆕', category: 'viewing_habits', rarity: 'common', requirement: { type: 'recentRatio', value: 0.8, comparison: 'gte' }, createdBy: 'system' },
    { id: 'international', name: 'International', description: 'Watches foreign content', color: '#009688', icon: '🌍', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'foreignWatched', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'polyglot', name: 'Polyglot', description: 'Watches in 5+ languages', color: '#4CAF50', icon: '🗣️', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'languagesWatched', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'anime_fan', name: 'Anime Fan', description: 'Watches anime', color: '#E91E63', icon: '🎌', category: 'viewing_habits', rarity: 'common', requirement: { type: 'animeWatched', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'anime_otaku', name: 'Anime Otaku', description: 'Hardcore anime watcher', color: '#9C27B0', icon: '⛩️', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'animeWatched', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'documentary_buff', name: 'Documentary Buff', description: 'Loves documentaries', color: '#607D8B', icon: '📚', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'documentariesWatched', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'miniseries_fan', name: 'Miniseries Fan', description: 'Completes short series', color: '#FF5722', icon: '📖', category: 'viewing_habits', rarity: 'uncommon', requirement: { type: 'miniseriesCompleted', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'long_runner', name: 'Long Runner', description: 'Watches 10+ season shows', color: '#795548', icon: '🏃‍♀️', category: 'viewing_habits', rarity: 'rare', requirement: { type: 'longShowsWatched', value: 5, comparison: 'gte' }, createdBy: 'system' },
]

// -------------------- GENRE LOVER TAGS (30) --------------------  
const GENRE_TAGS: Tag[] = [
    { id: 'action_junkie', name: 'Action Junkie', description: 'Loves action content', color: '#E74C3C', icon: '💥', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreAction', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'comedy_king', name: 'Comedy King', description: 'Loves comedy', color: '#F1C40F', icon: '😂', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreComedy', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'drama_queen', name: 'Drama Queen', description: 'Loves drama', color: '#9B59B6', icon: '🎭', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreDrama', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'horror_fanatic', name: 'Horror Fanatic', description: 'Loves horror', color: '#2C3E50', icon: '👻', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreHorror', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'scifi_nerd', name: 'Sci-Fi Nerd', description: 'Loves science fiction', color: '#3498DB', icon: '🚀', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreSciFi', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'romance_lover', name: 'Romance Lover', description: 'Loves romance', color: '#E91E63', icon: '❤️', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreRomance', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'thriller_seeker', name: 'Thriller Seeker', description: 'Loves thrillers', color: '#34495E', icon: '🔪', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreThriller', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'fantasy_dreamer', name: 'Fantasy Dreamer', description: 'Loves fantasy', color: '#9C27B0', icon: '🧙', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreFantasy', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'animation_lover', name: 'Animation Lover', description: 'Loves animation', color: '#FF9800', icon: '🎨', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreAnimation', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'mystery_solver', name: 'Mystery Solver', description: 'Loves mysteries', color: '#607D8B', icon: '🔍', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreMystery', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'adventure_seeker', name: 'Adventure Seeker', description: 'Loves adventure', color: '#4CAF50', icon: '🗺️', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreAdventure', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'crime_watcher', name: 'Crime Watcher', description: 'Loves crime shows', color: '#795548', icon: '🔫', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreCrime', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'war_historian', name: 'War Historian', description: 'Loves war films', color: '#455A64', icon: '⚔️', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'genreWar', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'western_fan', name: 'Western Fan', description: 'Loves westerns', color: '#8D6E63', icon: '🤠', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'genreWestern', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'musical_enthusiast', name: 'Musical Enthusiast', description: 'Loves musicals', color: '#E91E63', icon: '🎵', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'genreMusical', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'family_friendly', name: 'Family Friendly', description: 'Watches family content', color: '#4FC3F7', icon: '👨‍👩‍👧', category: 'genre_lover', rarity: 'common', requirement: { type: 'genreFamily', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'history_buff', name: 'History Buff', description: 'Loves historical content', color: '#A1887F', icon: '📜', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'genreHistory', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'biography_fan', name: 'Biography Fan', description: 'Watches biographies', color: '#78909C', icon: '📖', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'genreBiography', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'sports_fan', name: 'Sports Fan', description: 'Watches sports content', color: '#4CAF50', icon: '⚽', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'genreSport', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'romcom_addict', name: 'RomCom Addict', description: 'Loves romantic comedies', color: '#F48FB1', icon: '💕', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'genreRomCom', value: 15, comparison: 'gte' }, createdBy: 'system' },
    // 10 more genre tags...
    { id: 'superhero_fan', name: 'Superhero Fan', description: 'Marvel/DC enthusiast', color: '#1976D2', icon: '🦸', category: 'genre_lover', rarity: 'common', requirement: { type: 'superheroWatched', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'true_crime', name: 'True Crime', description: 'True crime docs', color: '#424242', icon: '🕵️', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'trueCrimeWatched', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'slasher_survivor', name: 'Slasher Survivor', description: 'Survived 50 horror', color: '#B71C1C', icon: '🔪', category: 'genre_lover', rarity: 'rare', requirement: { type: 'genreHorror', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'tearjerker', name: 'Tearjerker', description: 'Loves sad movies', color: '#90CAF9', icon: '😢', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'sadMoviesWatched', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'standup_fan', name: 'Stand-Up Fan', description: 'Comedy specials', color: '#FFC107', icon: '🎤', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'standupWatched', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'kaiju_fan', name: 'Kaiju Fan', description: 'Giant monster movies', color: '#4CAF50', icon: '🦖', category: 'genre_lover', rarity: 'rare', requirement: { type: 'kaijuWatched', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'zombie_survivor', name: 'Zombie Survivor', description: 'Zombie content', color: '#388E3C', icon: '🧟', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'zombieWatched', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'space_lover', name: 'Space Lover', description: 'Space themed content', color: '#1A237E', icon: '🌌', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'spaceWatched', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'dystopia_fan', name: 'Dystopia Fan', description: 'Dystopian futures', color: '#37474F', icon: '🏚️', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'dystopiaWatched', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'heist_master', name: 'Heist Master', description: 'Heist movies lover', color: '#FFD700', icon: '💰', category: 'genre_lover', rarity: 'uncommon', requirement: { type: 'heistWatched', value: 10, comparison: 'gte' }, createdBy: 'system' },
]

// Export Part 1
export const TAGS_PART_1: Tag[] = [
    ...STATUS_TAGS,
    ...VIEWING_HABITS_TAGS,
    ...GENRE_TAGS,
]
