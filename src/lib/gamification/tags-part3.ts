// ============================================
// TAG DEFINITIONS - PART 3: Admin, Fun, Streak, Special & Secret Tags (135+ tags)
// ============================================

import { Tag } from './types'

// -------------------- ADMIN TAGS (15) --------------------
const ADMIN_TAGS: Tag[] = [
    { id: 'developer', name: 'Developer', description: 'Platform developer', color: '#E74C3C', icon: '👨‍💻', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'moderator', name: 'Moderator', description: 'Community moderator', color: '#3498DB', icon: '🛡️', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'admin', name: 'Admin', description: 'Administrator', color: '#9B59B6', icon: '⚙️', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'staff', name: 'Staff', description: 'Staff member', color: '#1ABC9C', icon: '🎭', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'vip', name: 'VIP', description: 'Very Important Person', color: '#F39C12', icon: '⭐', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'content_creator', name: 'Content Creator', description: 'Creates content', color: '#E91E63', icon: '📹', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'tester', name: 'Tester', description: 'Quality tester', color: '#607D8B', icon: '🔬', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'partner', name: 'Partner', description: 'Official partner', color: '#009688', icon: '🤝', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'sponsor', name: 'Sponsor', description: 'Platform sponsor', color: '#FF5722', icon: '💎', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'founder', name: 'Founder', description: 'Platform founder', color: '#FFD700', icon: '👑', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'helper', name: 'Helper', description: 'Community helper', color: '#4CAF50', icon: '💚', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'bug_hunter', name: 'Bug Hunter', description: 'Finds bugs', color: '#795548', icon: '🐛', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'feature_suggester', name: 'Feature Suggester', description: 'Suggested features', color: '#673AB7', icon: '💡', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'translator', name: 'Translator', description: 'Helped translate', color: '#00BCD4', icon: '🌐', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
    { id: 'event_winner', name: 'Event Winner', description: 'Won an event', color: '#FFEB3B', icon: '🏆', category: 'admin', rarity: 'admin', requirement: null, createdBy: 'system' },
]

// -------------------- COMMUNITY TAGS (15) --------------------
const COMMUNITY_TAGS: Tag[] = [
    { id: 'helpful', name: 'Helpful', description: 'Helps others', color: '#4CAF50', icon: '🤗', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'friendly', name: 'Friendly', description: 'Super friendly', color: '#FFEB3B', icon: '😊', category: 'community', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'respectful', name: 'Respectful', description: 'Always respectful', color: '#2196F3', icon: '🙏', category: 'community', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'mentor', name: 'Mentor', description: 'Guides newcomers', color: '#9C27B0', icon: '👨‍🏫', category: 'community', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'welcomer', name: 'Welcomer', description: 'Welcomes new members', color: '#00BCD4', icon: '👋', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'positive', name: 'Positive', description: 'Spreads positivity', color: '#FFC107', icon: '✨', category: 'community', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'creative', name: 'Creative', description: 'Creative person', color: '#E91E63', icon: '🎨', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'knowledgeable', name: 'Knowledgeable', description: 'Knows a lot', color: '#3F51B5', icon: '🧠', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'movie_expert', name: 'Movie Expert', description: 'Film knowledge', color: '#FF5722', icon: '🎬', category: 'community', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'tv_expert', name: 'TV Expert', description: 'TV knowledge', color: '#9B59B6', icon: '📺', category: 'community', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'recommender', name: 'Recommender', description: 'Great recommendations', color: '#009688', icon: '💬', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'discusser', name: 'Discusser', description: 'Great discussions', color: '#607D8B', icon: '🗨️', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'trivia_master', name: 'Trivia Master', description: 'Knows movie trivia', color: '#F39C12', icon: '❓', category: 'community', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'quote_king', name: 'Quote King', description: 'Knows all quotes', color: '#8E44AD', icon: '💬', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'score_master', name: 'Score Master', description: 'Loves soundtracks', color: '#795548', icon: '🎵', category: 'community', rarity: 'uncommon', requirement: null, createdBy: 'system' },
]

// -------------------- FUN/MEME TAGS (20) --------------------
const FUN_TAGS: Tag[] = [
    { id: 'touch_grass', name: 'Touch Grass', description: 'Maybe go outside?', color: '#4CAF50', icon: '🌿', category: 'fun', rarity: 'rare', requirement: { type: 'totalWatchTime', value: 60000, comparison: 'gte' }, createdBy: 'system' },
    { id: 'no_sleep', name: 'No Sleep', description: 'Sleep is optional', color: '#2C3E50', icon: '😵', category: 'fun', rarity: 'rare', requirement: { type: 'allNighters', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'addicted', name: 'Addicted', description: 'Send help', color: '#E74C3C', icon: '💉', category: 'fun', rarity: 'epic', requirement: { type: 'consecutiveDays', value: 60, comparison: 'gte' }, createdBy: 'system' },
    { id: 'nerd', name: 'Nerd', description: 'Embrace it', color: '#3498DB', icon: '🤓', category: 'fun', rarity: 'common', requirement: { type: 'scifiWatched', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'cry_baby', name: 'Cry Baby', description: 'Cries at movies', color: '#90CAF9', icon: '😭', category: 'fun', rarity: 'common', requirement: { type: 'sadMoviesWatched', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'scaredy_cat', name: 'Scaredy Cat', description: 'Still watches horror', color: '#FF9800', icon: '🙀', category: 'fun', rarity: 'uncommon', requirement: { type: 'genreHorror', value: 30, comparison: 'gte' }, createdBy: 'system' },
    { id: 'basic', name: 'Basic', description: 'Mainstream taste', color: '#9E9E9E', icon: '☕', category: 'fun', rarity: 'common', requirement: { type: 'mainstreamRatio', value: 0.8, comparison: 'gte' }, createdBy: 'system' },
    { id: 'hipster', name: 'Hipster', description: 'Indie everything', color: '#795548', icon: '🎸', category: 'fun', rarity: 'uncommon', requirement: { type: 'indieRatio', value: 0.5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'boomer', name: 'Boomer', description: 'Classic lover', color: '#607D8B', icon: '👴', category: 'fun', rarity: 'common', requirement: { type: 'classicsRatio', value: 0.5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'zoomer', name: 'Zoomer', description: 'New stuff only', color: '#E91E63', icon: '📱', category: 'fun', rarity: 'common', requirement: { type: 'newReleaseRatio', value: 0.8, comparison: 'gte' }, createdBy: 'system' },
    { id: 'guilty_pleasure', name: 'Guilty Pleasure', description: 'Watches trashy TV', color: '#F06292', icon: '🙈', category: 'fun', rarity: 'common', requirement: { type: 'lowRatedWatches', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'snob', name: 'Snob', description: 'Only high rated', color: '#9C27B0', icon: '🧐', category: 'fun', rarity: 'uncommon', requirement: { type: 'avgRatingWatched', value: 7.5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'procrastinator', name: 'Procrastinator', description: 'Should be working', color: '#FF5722', icon: '📝', category: 'fun', rarity: 'common', requirement: { type: 'workHourWatches', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'spoiler_proof', name: 'Spoiler Proof', description: 'Watches despite spoilers', color: '#00BCD4', icon: '🤫', category: 'fun', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'sequel_stan', name: 'Sequel Stan', description: 'Loves franchises', color: '#673AB7', icon: '2️⃣', category: 'fun', rarity: 'common', requirement: { type: 'franchiseWatches', value: 30, comparison: 'gte' }, createdBy: 'system' },
    { id: 'reboot_lover', name: 'Reboot Lover', description: 'Loves reboots', color: '#3F51B5', icon: '🔄', category: 'fun', rarity: 'uncommon', requirement: { type: 'rebootsWatched', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'ship_captain', name: 'Ship Captain', description: 'Loves romance subplots', color: '#E91E63', icon: '💑', category: 'fun', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'plot_armor', name: 'Plot Armor', description: 'Predicts everything', color: '#FFC107', icon: '🛡️', category: 'fun', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'background_noise', name: 'Background Noise', description: 'TV always on', color: '#9E9E9E', icon: '📺', category: 'fun', rarity: 'common', requirement: { type: 'avgDailyMinutes', value: 180, comparison: 'gte' }, createdBy: 'system' },
    { id: 'main_character', name: 'Main Character', description: 'Lives like a protagonist', color: '#FFD700', icon: '⭐', category: 'fun', rarity: 'rare', requirement: null, createdBy: 'system' },
]

// -------------------- STREAK TAGS (15) --------------------
const STREAK_TAGS: Tag[] = [
    { id: 'streak_3', name: '3 Day Streak', description: '3 day watch streak', color: '#81C784', icon: '3️⃣', category: 'streak', rarity: 'common', requirement: { type: 'currentStreak', value: 3, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_7', name: 'Week Streak', description: '7 day streak', color: '#66BB6A', icon: '7️⃣', category: 'streak', rarity: 'common', requirement: { type: 'currentStreak', value: 7, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_14', name: '2 Week Streak', description: '14 day streak', color: '#4CAF50', icon: '📆', category: 'streak', rarity: 'uncommon', requirement: { type: 'currentStreak', value: 14, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_30', name: 'Month Streak', description: '30 day streak', color: '#43A047', icon: '📅', category: 'streak', rarity: 'rare', requirement: { type: 'currentStreak', value: 30, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_60', name: '60 Day Streak', description: '60 day streak', color: '#388E3C', icon: '🔥', category: 'streak', rarity: 'epic', requirement: { type: 'currentStreak', value: 60, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_90', name: '90 Day Streak', description: '90 day streak', color: '#2E7D32', icon: '💪', category: 'streak', rarity: 'epic', requirement: { type: 'currentStreak', value: 90, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_180', name: '6 Month Streak', description: '180 day streak', color: '#1B5E20', icon: '⚡', category: 'streak', rarity: 'legendary', requirement: { type: 'currentStreak', value: 180, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_365', name: 'Year Streak', description: '365 day streak', color: '#FFD700', icon: '🏆', category: 'streak', rarity: 'legendary', requirement: { type: 'currentStreak', value: 365, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_lost', name: 'Streak Lost', description: 'Lost a big streak', color: '#F44336', icon: '💔', category: 'streak', rarity: 'common', requirement: { type: 'streaksLost', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'comeback_kid', name: 'Comeback Kid', description: 'Rebuilt streak', color: '#FF9800', icon: '💪', category: 'streak', rarity: 'uncommon', requirement: { type: 'comebacks', value: 3, comparison: 'gte' }, createdBy: 'system' },
    { id: 'streak_builder', name: 'Streak Builder', description: 'Multiple long streaks', color: '#8BC34A', icon: '📈', category: 'streak', rarity: 'rare', requirement: { type: 'streaksOver30', value: 3, comparison: 'gte' }, createdBy: 'system' },
    { id: 'consistent', name: 'Consistent', description: 'Watches regularly', color: '#009688', icon: '✓', category: 'streak', rarity: 'uncommon', requirement: { type: 'avgWeeklyDays', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'daily_devotee', name: 'Daily Devotee', description: 'Watches every day', color: '#00BCD4', icon: '📺', category: 'streak', rarity: 'rare', requirement: { type: 'perfectWeeks', value: 4, comparison: 'gte' }, createdBy: 'system' },
    { id: 'unstoppable_streak', name: 'Unstoppable', description: 'Longest streak ever', color: '#E91E63', icon: '🚀', category: 'streak', rarity: 'legendary', requirement: { type: 'longestStreak', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'immortal_streak', name: 'Immortal', description: 'Over 500 day streak', color: '#9C27B0', icon: '♾️', category: 'streak', rarity: 'legendary', requirement: { type: 'longestStreak', value: 500, comparison: 'gte' }, createdBy: 'system' },
]

// -------------------- EXCLUSIVE TAGS (10) --------------------
const EXCLUSIVE_TAGS: Tag[] = [
    { id: 'first_100', name: 'First 100', description: 'First 100 users', color: '#FFD700', icon: '💯', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'first_1000', name: 'First 1000', description: 'First 1000 users', color: '#FFC107', icon: '🎖️', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'launch_day', name: 'Launch Day', description: 'Joined on launch', color: '#E91E63', icon: '🚀', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'alpha_tester', name: 'Alpha Tester', description: 'Tested alpha version', color: '#9C27B0', icon: 'α', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'contest_winner', name: 'Contest Winner', description: 'Won a contest', color: '#FFD700', icon: '🏅', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'special_event', name: 'Special Event', description: 'Participated in event', color: '#FF5722', icon: '🎉', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'anniversary', name: 'Anniversary', description: 'Platform anniversary', color: '#9B59B6', icon: '🎂', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'hall_of_fame', name: 'Hall of Fame', description: 'Legendary status', color: '#D4AF37', icon: '🏛️', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'limited_edition', name: 'Limited Edition', description: 'Limited time tag', color: '#00BCD4', icon: '⏰', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
    { id: 'ultra_rare', name: 'Ultra Rare', description: 'Extremely rare tag', color: '#7C4DFF', icon: '💜', category: 'exclusive', rarity: 'exclusive', requirement: null, createdBy: 'system' },
]

// -------------------- SECRET TAGS (15) --------------------  
const SECRET_TAGS: Tag[] = [
    { id: 'secret_watcher', name: '???', description: 'Hidden requirement', color: '#2C3E50', icon: '❓', category: 'secret', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'easter_egg', name: 'Easter Egg', description: 'Found the secret', color: '#E91E63', icon: '🥚', category: 'secret', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'hidden_one', name: 'The Hidden One', description: 'Mysterious user', color: '#37474F', icon: '👤', category: 'secret', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'code_breaker', name: 'Code Breaker', description: 'Broke the code', color: '#4CAF50', icon: '🔓', category: 'secret', rarity: 'epic', requirement: null, createdBy: 'system' },
    { id: 'explorer_secret', name: 'Explorer', description: 'Found hidden page', color: '#FF9800', icon: '🗺️', category: 'secret', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'patient_one', name: 'Patient One', description: 'Waited for something', color: '#9C27B0', icon: '⏳', category: 'secret', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'night_crawler', name: 'Night Crawler', description: 'Active at 3AM', color: '#1A237E', icon: '🌙', category: 'secret', rarity: 'rare', requirement: { type: 'threeAmWatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'nostradamus', name: 'Nostradamus', description: 'Predicted something', color: '#673AB7', icon: '🔮', category: 'secret', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'glitch_finder', name: 'Glitch Finder', description: 'Found a glitch', color: '#F44336', icon: '🐛', category: 'secret', rarity: 'epic', requirement: null, createdBy: 'system' },
    { id: 'time_traveler', name: 'Time Traveler', description: 'Did something weird', color: '#00BCD4', icon: '⏰', category: 'secret', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'wizard', name: 'Wizard', description: 'Magic user', color: '#9B59B6', icon: '🧙', category: 'secret', rarity: 'epic', requirement: null, createdBy: 'system' },
    { id: 'phantom', name: 'Phantom', description: 'Ghost user', color: '#607D8B', icon: '👻', category: 'secret', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'chosen_one', name: 'Chosen One', description: 'Selected by fate', color: '#FFD700', icon: '✨', category: 'secret', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'matrix', name: 'Matrix', description: 'Sees the code', color: '#4CAF50', icon: '💊', category: 'secret', rarity: 'epic', requirement: null, createdBy: 'system' },
    { id: 'illuminati', name: 'Illuminati', description: 'Confirmed', color: '#FFC107', icon: '👁️', category: 'secret', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'tag_disciple', name: 'Disciple', description: 'Watched The Passion of the Christ', color: '#8B4513', icon: '✝️', category: 'secret', rarity: 'mythic', requirement: null, createdBy: 'system' },
]

// -------------------- SPECIAL EVENT TAGS (20) --------------------
const SPECIAL_EVENT_TAGS: Tag[] = [
    { id: 'new_year_2025', name: 'New Year 2025', description: 'Watched on NYE 2025', color: '#9C27B0', icon: '🎆', category: 'special_events', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'superbowl_watcher', name: 'Super Bowl', description: 'Watched during Super Bowl', color: '#2196F3', icon: '🏈', category: 'special_events', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'oscars_night', name: 'Oscars Night', description: 'Watched during Oscars', color: '#FFD700', icon: '🏆', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'halloween_horror', name: 'Halloween Horror', description: 'Horror on Halloween', color: '#FF6F00', icon: '🎃', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'christmas_marathon', name: 'Christmas Marathon', description: 'Christmas movie marathon', color: '#C62828', icon: '🎄', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'st_patricks', name: "St. Patrick's", description: 'Green movies', color: '#4CAF50', icon: '☘️', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'valentines_romance', name: "Valentine's Romance", description: 'Romance on Feb 14', color: '#E91E63', icon: '💝', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'star_wars_day', name: 'May the 4th', description: 'Star Wars on May 4', color: '#FFD700', icon: '⚔️', category: 'special_events', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'back_to_future', name: 'Back to Future', description: 'Oct 21 watcher', color: '#00BCD4', icon: '🚗', category: 'special_events', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'alien_day', name: 'Alien Day', description: 'April 26 (LV-426)', color: '#1B5E20', icon: '👽', category: 'special_events', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'pi_day', name: 'Pi Day', description: 'March 14 watcher', color: '#673AB7', icon: 'π', category: 'special_events', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'friday_13', name: 'Friday 13th', description: 'Horror on Friday 13', color: '#B71C1C', icon: '🔪', category: 'special_events', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'earth_day', name: 'Earth Day', description: 'Nature docs Apr 22', color: '#4CAF50', icon: '🌍', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'labor_day', name: 'Labor Day', description: 'Labor Day watcher', color: '#F44336', icon: '👷', category: 'special_events', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'mothers_day', name: "Mother's Day", description: 'Family movies', color: '#E91E63', icon: '👩', category: 'special_events', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'fathers_day', name: "Father's Day", description: 'Dad movies', color: '#2196F3', icon: '👨', category: 'special_events', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'black_friday', name: 'Black Friday', description: 'Watched all day', color: '#212121', icon: '🛒', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'cyber_monday', name: 'Cyber Monday', description: 'Tech movies', color: '#00BCD4', icon: '💻', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'pride_month', name: 'Pride Month', description: 'June watcher', color: '#E91E63', icon: '🌈', category: 'special_events', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'eclipse_viewer', name: 'Eclipse Viewer', description: 'Eclipse day watcher', color: '#37474F', icon: '🌑', category: 'special_events', rarity: 'legendary', requirement: null, createdBy: 'system' },
]

export const TAGS_PART_3: Tag[] = [
    ...ADMIN_TAGS,
    ...COMMUNITY_TAGS,
    ...FUN_TAGS,
    ...STREAK_TAGS,
    ...EXCLUSIVE_TAGS,
    ...SECRET_TAGS,
    ...SPECIAL_EVENT_TAGS,
]
