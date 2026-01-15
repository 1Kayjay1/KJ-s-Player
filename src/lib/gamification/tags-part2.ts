// ============================================
// TAG DEFINITIONS - PART 2: Social, Time & Milestone Tags (100 tags)
// ============================================

import { Tag } from './types'

// -------------------- SOCIAL TAGS (25) --------------------
const SOCIAL_TAGS: Tag[] = [
    { id: 'party_starter', name: 'Party Starter', description: 'Hosted first party', color: '#9B59B6', icon: '🎉', category: 'social', rarity: 'common', requirement: { type: 'partiesHosted', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'party_host', name: 'Party Host', description: 'Hosted 5+ parties', color: '#8E44AD', icon: '🎊', category: 'social', rarity: 'uncommon', requirement: { type: 'partiesHosted', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'party_master', name: 'Party Master', description: 'Hosted 25+ parties', color: '#6C3483', icon: '👑', category: 'social', rarity: 'rare', requirement: { type: 'partiesHosted', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'party_legend', name: 'Party Legend', description: 'Hosted 100+ parties', color: '#5B2C6F', icon: '🌟', category: 'social', rarity: 'legendary', requirement: { type: 'partiesHosted', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'social_joiner', name: 'Social Joiner', description: 'Joined first party', color: '#3498DB', icon: '👋', category: 'social', rarity: 'common', requirement: { type: 'partiesJoined', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'party_goer', name: 'Party Goer', description: 'Joined 10+ parties', color: '#2980B9', icon: '🎈', category: 'social', rarity: 'uncommon', requirement: { type: 'partiesJoined', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'party_animal', name: 'Party Animal', description: 'Joined 50+ parties', color: '#1F618D', icon: '🦁', category: 'social', rarity: 'rare', requirement: { type: 'partiesJoined', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'social_butterfly', name: 'Social Butterfly', description: 'Super active in parties', color: '#E91E63', icon: '🦋', category: 'social', rarity: 'rare', requirement: { type: 'partiesTotal', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'lone_wolf', name: 'Lone Wolf', description: 'Prefers solo watching', color: '#607D8B', icon: '🐺', category: 'social', rarity: 'common', requirement: { type: 'soloRatio', value: 0.9, comparison: 'gte' }, createdBy: 'system' },
    { id: 'chatterbox', name: 'Chatterbox', description: 'Sent 100+ messages', color: '#00BCD4', icon: '💬', category: 'social', rarity: 'uncommon', requirement: { type: 'messagesSent', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'conversationalist', name: 'Conversationalist', description: 'Sent 500+ messages', color: '#0097A7', icon: '🗣️', category: 'social', rarity: 'rare', requirement: { type: 'messagesSent', value: 500, comparison: 'gte' }, createdBy: 'system' },
    { id: 'silent_watcher', name: 'Silent Watcher', description: 'Watches but rarely chats', color: '#455A64', icon: '🤐', category: 'social', rarity: 'common', requirement: { type: 'chatRatio', value: 0.1, comparison: 'lte' }, createdBy: 'system' },
    { id: 'recruiter', name: 'Recruiter', description: 'Invited 5+ friends', color: '#4CAF50', icon: '📨', category: 'social', rarity: 'uncommon', requirement: { type: 'invitesSent', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'influencer', name: 'Influencer', description: 'Invited 25+ friends', color: '#388E3C', icon: '⭐', category: 'social', rarity: 'rare', requirement: { type: 'invitesSent', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'ambassador', name: 'Ambassador', description: 'Top recruiter', color: '#1B5E20', icon: '🏅', category: 'social', rarity: 'legendary', requirement: { type: 'invitesSent', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'watch_buddy', name: 'Watch Buddy', description: 'Watches with same person often', color: '#FF9800', icon: '👯', category: 'social', rarity: 'uncommon', requirement: { type: 'repeatWatchPartner', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'group_leader', name: 'Group Leader', description: 'Leads group watches', color: '#F57C00', icon: '👔', category: 'social', rarity: 'rare', requirement: { type: 'groupLeader', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'team_player', name: 'Team Player', description: 'Active in groups', color: '#2196F3', icon: '🤝', category: 'social', rarity: 'uncommon', requirement: { type: 'groupActivity', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'cheerleader', name: 'Cheerleader', description: 'Positive in chat', color: '#FFEB3B', icon: '📣', category: 'social', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'hype_man', name: 'Hype Man', description: 'Gets everyone excited', color: '#FF5722', icon: '🔥', category: 'social', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'movie_critic', name: 'Movie Critic', description: 'Shares opinions', color: '#9E9E9E', icon: '🎬', category: 'social', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'reaction_master', name: 'Reaction Master', description: 'Great reactions', color: '#E91E63', icon: '😲', category: 'social', rarity: 'uncommon', requirement: null, createdBy: 'system' },
    { id: 'sync_master', name: 'Sync Master', description: 'Always in sync', color: '#673AB7', icon: '⏱️', category: 'social', rarity: 'rare', requirement: null, createdBy: 'system' },
    { id: 'late_joiner', name: 'Late Joiner', description: 'Joins parties late', color: '#795548', icon: '⏰', category: 'social', rarity: 'common', requirement: { type: 'lateJoins', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'early_bird_party', name: 'Early Bird (Party)', description: 'First to join parties', color: '#FFC107', icon: '🐤', category: 'social', rarity: 'uncommon', requirement: { type: 'earlyJoins', value: 10, comparison: 'gte' }, createdBy: 'system' },
]

// -------------------- TIME-BASED TAGS (30) --------------------
const TIME_TAGS: Tag[] = [
    { id: 'midnight_marauder', name: 'Midnight Marauder', description: 'Active at midnight', color: '#1A237E', icon: '🌙', category: 'time_based', rarity: 'uncommon', requirement: { type: 'midnightWatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'three_am_club', name: '3AM Club', description: 'Watch at 3AM', color: '#0D47A1', icon: '👁️', category: 'time_based', rarity: 'rare', requirement: { type: 'threeAmWatches', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'dawn_patrol', name: 'Dawn Patrol', description: 'Watch at dawn', color: '#FF8F00', icon: '🌅', category: 'time_based', rarity: 'uncommon', requirement: { type: 'dawnWatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'lunch_break', name: 'Lunch Break', description: 'Watch during lunch', color: '#4CAF50', icon: '🍔', category: 'time_based', rarity: 'common', requirement: { type: 'lunchWatches', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'afternoon_delight', name: 'Afternoon Delight', description: 'Afternoon watcher', color: '#8BC34A', icon: '☀️', category: 'time_based', rarity: 'common', requirement: { type: 'afternoonWatches', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'prime_time', name: 'Prime Time', description: 'Evening watcher', color: '#FF5722', icon: '🌆', category: 'time_based', rarity: 'common', requirement: { type: 'eveningWatches', value: 30, comparison: 'gte' }, createdBy: 'system' },
    { id: 'all_nighter', name: 'All-Nighter', description: 'Watched through night', color: '#311B92', icon: '🌃', category: 'time_based', rarity: 'rare', requirement: { type: 'allNighters', value: 3, comparison: 'gte' }, createdBy: 'system' },
    { id: 'weekend_binger', name: 'Weekend Binger', description: 'Binges on weekends', color: '#7C4DFF', icon: '📅', category: 'time_based', rarity: 'common', requirement: { type: 'weekendBinges', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'monday_blues', name: 'Monday Blues', description: 'Watches on Mondays', color: '#2196F3', icon: '😩', category: 'time_based', rarity: 'common', requirement: { type: 'mondayWatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'friday_night', name: 'Friday Night', description: 'Friday night regular', color: '#E91E63', icon: '🎉', category: 'time_based', rarity: 'common', requirement: { type: 'fridayNightWatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'sunday_funday', name: 'Sunday Funday', description: 'Sunday watcher', color: '#FF9800', icon: '🌞', category: 'time_based', rarity: 'common', requirement: { type: 'sundayWatches', value: 15, comparison: 'gte' }, createdBy: 'system' },
    { id: 'holiday_watcher', name: 'Holiday Watcher', description: 'Watches on holidays', color: '#F44336', icon: '🎄', category: 'time_based', rarity: 'uncommon', requirement: { type: 'holidayWatches', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'nye_viewer', name: 'NYE Viewer', description: 'Watched on New Years', color: '#9C27B0', icon: '🎆', category: 'time_based', rarity: 'rare', requirement: { type: 'nyeWatches', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'valentine_watcher', name: 'Valentine Watcher', description: 'Watched on Feb 14', color: '#E91E63', icon: '💕', category: 'time_based', rarity: 'uncommon', requirement: { type: 'valentineWatches', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'spooky_october', name: 'Spooky October', description: 'Horror in October', color: '#FF6F00', icon: '🎃', category: 'time_based', rarity: 'uncommon', requirement: { type: 'octoberHorror', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'christmas_spirit', name: 'Christmas Spirit', description: 'Christmas movies', color: '#C62828', icon: '🎅', category: 'time_based', rarity: 'uncommon', requirement: { type: 'christmasWatches', value: 3, comparison: 'gte' }, createdBy: 'system' },
    { id: 'summer_marathoner', name: 'Summer Marathoner', description: 'Summer binges', color: '#FFEB3B', icon: '🏖️', category: 'time_based', rarity: 'uncommon', requirement: { type: 'summerWatches', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'winter_cozy', name: 'Winter Cozy', description: 'Winter watching', color: '#90CAF9', icon: '❄️', category: 'time_based', rarity: 'uncommon', requirement: { type: 'winterWatches', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'rainy_day', name: 'Rainy Day', description: 'Watches during rain', color: '#78909C', icon: '🌧️', category: 'time_based', rarity: 'common', requirement: null, createdBy: 'system' },
    { id: 'birthday_treat', name: 'Birthday Treat', description: 'Watched on birthday', color: '#E91E63', icon: '🎂', category: 'time_based', rarity: 'rare', requirement: { type: 'birthdayWatch', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'friday_13th', name: 'Friday the 13th', description: 'Horror on Friday 13th', color: '#B71C1C', icon: '👻', category: 'time_based', rarity: 'rare', requirement: { type: 'friday13thHorror', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'leap_day', name: 'Leap Day', description: 'Watched on Feb 29', color: '#00BCD4', icon: '🐸', category: 'time_based', rarity: 'legendary', requirement: { type: 'leapDayWatch', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'equinox_watcher', name: 'Equinox Watcher', description: 'Watched on equinox', color: '#9C27B0', icon: '🌗', category: 'time_based', rarity: 'rare', requirement: { type: 'equinoxWatch', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'full_moon', name: 'Full Moon', description: 'Watched during full moon', color: '#FFC107', icon: '🌕', category: 'time_based', rarity: 'uncommon', requirement: { type: 'fullMoonWatches', value: 3, comparison: 'gte' }, createdBy: 'system' },
    { id: 'awards_season', name: 'Awards Season', description: 'Oscar/Emmy watching', color: '#FFD700', icon: '🏆', category: 'time_based', rarity: 'uncommon', requirement: { type: 'awardSeasonWatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'release_day', name: 'Release Day', description: 'Watches on release', color: '#4CAF50', icon: '🆕', category: 'time_based', rarity: 'rare', requirement: { type: 'releaseDayWatches', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'back_to_school', name: 'Back to School', description: 'September watcher', color: '#FF9800', icon: '📚', category: 'time_based', rarity: 'common', requirement: { type: 'septemberWatches', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'spring_break', name: 'Spring Break', description: 'Spring binger', color: '#8BC34A', icon: '🌸', category: 'time_based', rarity: 'uncommon', requirement: { type: 'springBreakWatches', value: 20, comparison: 'gte' }, createdBy: 'system' },
    { id: 'thanksgiving', name: 'Thanksgiving', description: 'Thanksgiving watcher', color: '#795548', icon: '🦃', category: 'time_based', rarity: 'uncommon', requirement: { type: 'thanksgivingWatch', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'independence_day', name: 'Independence Day', description: 'July 4th watcher', color: '#1565C0', icon: '🇺🇸', category: 'time_based', rarity: 'uncommon', requirement: { type: 'july4thWatch', value: 1, comparison: 'gte' }, createdBy: 'system' },
]

// -------------------- MILESTONE TAGS (25) --------------------
const MILESTONE_TAGS: Tag[] = [
    { id: 'level_10', name: 'Level 10', description: 'Reached level 10', color: '#CD7F32', icon: '🔟', category: 'milestone', rarity: 'common', requirement: { type: 'level', value: 10, comparison: 'gte' }, createdBy: 'system' },
    { id: 'level_25', name: 'Level 25', description: 'Reached level 25', color: '#C0C0C0', icon: '2️⃣5️⃣', category: 'milestone', rarity: 'uncommon', requirement: { type: 'level', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'level_50', name: 'Level 50', description: 'Reached level 50', color: '#FFD700', icon: '5️⃣0️⃣', category: 'milestone', rarity: 'rare', requirement: { type: 'level', value: 50, comparison: 'gte' }, createdBy: 'system' },
    { id: 'level_75', name: 'Level 75', description: 'Reached level 75', color: '#E5E4E2', icon: '7️⃣5️⃣', category: 'milestone', rarity: 'epic', requirement: { type: 'level', value: 75, comparison: 'gte' }, createdBy: 'system' },
    { id: 'level_100', name: 'Level 100', description: 'Reached max level', color: '#FF00FF', icon: '💯', category: 'milestone', rarity: 'legendary', requirement: { type: 'level', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'bronze_rank', name: 'Bronze Rank', description: 'Bronze rank achieved', color: '#CD7F32', icon: '🥉', category: 'milestone', rarity: 'common', requirement: { type: 'rank', value: 'Bronze', comparison: 'eq' }, createdBy: 'system' },
    { id: 'silver_rank', name: 'Silver Rank', description: 'Silver rank achieved', color: '#C0C0C0', icon: '🥈', category: 'milestone', rarity: 'common', requirement: { type: 'rank', value: 'Silver', comparison: 'eq' }, createdBy: 'system' },
    { id: 'gold_rank', name: 'Gold Rank', description: 'Gold rank achieved', color: '#FFD700', icon: '🥇', category: 'milestone', rarity: 'uncommon', requirement: { type: 'rank', value: 'Gold', comparison: 'eq' }, createdBy: 'system' },
    { id: 'platinum_rank', name: 'Platinum Rank', description: 'Platinum achieved', color: '#E5E4E2', icon: '💎', category: 'milestone', rarity: 'uncommon', requirement: { type: 'rank', value: 'Platinum', comparison: 'eq' }, createdBy: 'system' },
    { id: 'diamond_rank', name: 'Diamond Rank', description: 'Diamond achieved', color: '#B9F2FF', icon: '💠', category: 'milestone', rarity: 'rare', requirement: { type: 'rank', value: 'Diamond', comparison: 'eq' }, createdBy: 'system' },
    { id: 'master_rank', name: 'Master Rank', description: 'Master achieved', color: '#9B59B6', icon: '🎯', category: 'milestone', rarity: 'rare', requirement: { type: 'rank', value: 'Master', comparison: 'eq' }, createdBy: 'system' },
    { id: 'grandmaster_rank', name: 'Grandmaster Rank', description: 'Grandmaster achieved', color: '#E74C3C', icon: '🔥', category: 'milestone', rarity: 'epic', requirement: { type: 'rank', value: 'Grandmaster', comparison: 'eq' }, createdBy: 'system' },
    { id: 'legend_rank', name: 'Legend Rank', description: 'Legend achieved', color: '#F39C12', icon: '⭐', category: 'milestone', rarity: 'epic', requirement: { type: 'rank', value: 'Legend', comparison: 'eq' }, createdBy: 'system' },
    { id: 'champion_rank', name: 'Champion Rank', description: 'Champion achieved', color: '#1ABC9C', icon: '🏆', category: 'milestone', rarity: 'legendary', requirement: { type: 'rank', value: 'Champion', comparison: 'eq' }, createdBy: 'system' },
    { id: 'mythic_rank', name: 'Mythic Rank', description: 'Mythic achieved', color: '#FF00FF', icon: '👑', category: 'milestone', rarity: 'legendary', requirement: { type: 'rank', value: 'Mythic', comparison: 'eq' }, createdBy: 'system' },
    { id: 'first_achievement', name: 'First Achievement', description: 'Unlocked first achievement', color: '#27AE60', icon: '🏅', category: 'milestone', rarity: 'common', requirement: { type: 'achievements', value: 1, comparison: 'gte' }, createdBy: 'system' },
    { id: 'achievement_hunter', name: 'Achievement Hunter', description: '25 achievements', color: '#2ECC71', icon: '🎯', category: 'milestone', rarity: 'uncommon', requirement: { type: 'achievements', value: 25, comparison: 'gte' }, createdBy: 'system' },
    { id: 'trophy_collector', name: 'Trophy Collector', description: '100 achievements', color: '#F1C40F', icon: '🏆', category: 'milestone', rarity: 'rare', requirement: { type: 'achievements', value: 100, comparison: 'gte' }, createdBy: 'system' },
    { id: 'completionist_tag', name: 'Completionist', description: '250 achievements', color: '#E74C3C', icon: '✨', category: 'milestone', rarity: 'epic', requirement: { type: 'achievements', value: 250, comparison: 'gte' }, createdBy: 'system' },
    { id: 'platinum_trophy', name: 'Platinum Trophy', description: 'All achievements', color: '#9B59B6', icon: '💜', category: 'milestone', rarity: 'legendary', requirement: { type: 'achievements', value: 500, comparison: 'gte' }, createdBy: 'system' },
    { id: 'secret_finder', name: 'Secret Finder', description: 'Found hidden content', color: '#34495E', icon: '🔮', category: 'milestone', rarity: 'rare', requirement: { type: 'secretsFound', value: 5, comparison: 'gte' }, createdBy: 'system' },
    { id: 'top_10', name: 'Top 10', description: 'Top 10 XP', color: '#FFD700', icon: '🔝', category: 'milestone', rarity: 'legendary', requirement: null, createdBy: 'system' },
    { id: 'top_100', name: 'Top 100', description: 'Top 100 XP', color: '#FFC107', icon: '💯', category: 'milestone', rarity: 'epic', requirement: null, createdBy: 'system' },
    { id: 'one_year', name: 'One Year', description: 'Active for 1 year', color: '#9C27B0', icon: '🎂', category: 'milestone', rarity: 'rare', requirement: { type: 'accountAge', value: 365, comparison: 'gte' }, createdBy: 'system' },
    { id: 'two_years', name: 'Two Years', description: 'Active for 2 years', color: '#673AB7', icon: '🎊', category: 'milestone', rarity: 'epic', requirement: { type: 'accountAge', value: 730, comparison: 'gte' }, createdBy: 'system' },
]

export const TAGS_PART_2: Tag[] = [
    ...SOCIAL_TAGS,
    ...TIME_TAGS,
    ...MILESTONE_TAGS,
]
