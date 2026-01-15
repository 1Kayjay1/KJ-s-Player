// ============================================
// ACHIEVEMENT DEFINITIONS - PART 2: Genre, Marathon, Party, Social (100 achievements)
// ============================================

import { Achievement } from './types'

// -------------------- GENRE EXPLORER (40) --------------------
const GENRE_EXPLORER: Achievement[] = [
    // Action
    { id: 'action_5', name: 'Action Starter', description: 'Watch 5 action titles', icon: '💥', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreAction', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'action_25', name: 'Action Fan', description: 'Watch 25 action titles', icon: '💥', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreAction', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'action_50', name: 'Action Junkie', description: 'Watch 50 action titles', icon: '💥', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreAction', value: 50 }, isSecret: false, createdBy: 'system' },
    // Comedy
    { id: 'comedy_5', name: 'Comedy Starter', description: 'Watch 5 comedies', icon: '😂', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreComedy', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'comedy_25', name: 'Comedy Fan', description: 'Watch 25 comedies', icon: '😂', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreComedy', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'comedy_50', name: 'Comedy King', description: 'Watch 50 comedies', icon: '😂', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreComedy', value: 50 }, isSecret: false, createdBy: 'system' },
    // Drama
    { id: 'drama_5', name: 'Drama Starter', description: 'Watch 5 dramas', icon: '🎭', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreDrama', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'drama_25', name: 'Drama Fan', description: 'Watch 25 dramas', icon: '🎭', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreDrama', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'drama_50', name: 'Drama Queen', description: 'Watch 50 dramas', icon: '🎭', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreDrama', value: 50 }, isSecret: false, createdBy: 'system' },
    // Horror
    { id: 'horror_5', name: 'Horror Starter', description: 'Watch 5 horror titles', icon: '👻', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreHorror', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'horror_25', name: 'Horror Fan', description: 'Watch 25 horror titles', icon: '👻', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreHorror', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'horror_50', name: 'Horror Fanatic', description: 'Watch 50 horror titles', icon: '💀', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreHorror', value: 50 }, isSecret: false, createdBy: 'system' },
    // Sci-Fi
    { id: 'scifi_5', name: 'Sci-Fi Starter', description: 'Watch 5 sci-fi titles', icon: '🚀', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreSciFi', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'scifi_25', name: 'Sci-Fi Fan', description: 'Watch 25 sci-fi titles', icon: '🚀', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreSciFi', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'scifi_50', name: 'Sci-Fi Nerd', description: 'Watch 50 sci-fi titles', icon: '🛸', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreSciFi', value: 50 }, isSecret: false, createdBy: 'system' },
    // Romance
    { id: 'romance_5', name: 'Romance Starter', description: 'Watch 5 romance titles', icon: '❤️', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreRomance', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'romance_25', name: 'Romance Fan', description: 'Watch 25 romance titles', icon: '❤️', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreRomance', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'romance_50', name: 'Romance Expert', description: 'Watch 50 romance titles', icon: '💕', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreRomance', value: 50 }, isSecret: false, createdBy: 'system' },
    // Thriller
    { id: 'thriller_5', name: 'Thriller Starter', description: 'Watch 5 thrillers', icon: '🔪', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreThriller', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'thriller_25', name: 'Thriller Fan', description: 'Watch 25 thrillers', icon: '🔪', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreThriller', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'thriller_50', name: 'Thriller Seeker', description: 'Watch 50 thrillers', icon: '🗡️', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreThriller', value: 50 }, isSecret: false, createdBy: 'system' },
    // Fantasy
    { id: 'fantasy_5', name: 'Fantasy Starter', description: 'Watch 5 fantasy titles', icon: '🧙', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreFantasy', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'fantasy_25', name: 'Fantasy Fan', description: 'Watch 25 fantasy titles', icon: '🧙', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreFantasy', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'fantasy_50', name: 'Fantasy Dreamer', description: 'Watch 50 fantasy titles', icon: '🐉', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreFantasy', value: 50 }, isSecret: false, createdBy: 'system' },
    // Animation
    { id: 'animation_5', name: 'Animation Starter', description: 'Watch 5 animated titles', icon: '🎨', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreAnimation', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'animation_25', name: 'Animation Fan', description: 'Watch 25 animated titles', icon: '🎨', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreAnimation', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'animation_50', name: 'Animation Lover', description: 'Watch 50 animated titles', icon: '✨', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreAnimation', value: 50 }, isSecret: false, createdBy: 'system' },
    // Documentary
    { id: 'documentary_5', name: 'Doc Starter', description: 'Watch 5 documentaries', icon: '📚', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreDocumentary', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'documentary_25', name: 'Doc Fan', description: 'Watch 25 documentaries', icon: '📚', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreDocumentary', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'documentary_50', name: 'Doc Expert', description: 'Watch 50 documentaries', icon: '🎓', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreDocumentary', value: 50 }, isSecret: false, createdBy: 'system' },
    // Crime
    { id: 'crime_5', name: 'Crime Starter', description: 'Watch 5 crime titles', icon: '🔫', category: 'genre_explorer', rarity: 'common', xpReward: 50, requirement: { type: 'genreCrime', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'crime_25', name: 'Crime Fan', description: 'Watch 25 crime titles', icon: '🔫', category: 'genre_explorer', rarity: 'uncommon', xpReward: 150, requirement: { type: 'genreCrime', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'crime_50', name: 'Crime Watcher', description: 'Watch 50 crime titles', icon: '🕵️', category: 'genre_explorer', rarity: 'rare', xpReward: 350, requirement: { type: 'genreCrime', value: 50 }, isSecret: false, createdBy: 'system' },
    // Genre diversity
    { id: 'genre_explorer_5', name: 'Genre Taster', description: 'Watch 5 different genres', icon: '🌈', category: 'genre_explorer', rarity: 'common', xpReward: 75, requirement: { type: 'genresExplored', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'genre_explorer_10', name: 'Genre Explorer', description: 'Watch 10 different genres', icon: '🌈', category: 'genre_explorer', rarity: 'uncommon', xpReward: 200, requirement: { type: 'genresExplored', value: 10 }, isSecret: false, createdBy: 'system' },
    { id: 'genre_explorer_15', name: 'Genre Master', description: 'Watch 15 different genres', icon: '🎭', category: 'genre_explorer', rarity: 'rare', xpReward: 400, requirement: { type: 'genresExplored', value: 15 }, isSecret: false, createdBy: 'system' },
    { id: 'genre_explorer_all', name: 'Genre God', description: 'Watch all genres', icon: '👑', category: 'genre_explorer', rarity: 'legendary', xpReward: 750, requirement: { type: 'genresExplored', value: 20 }, isSecret: false, createdBy: 'system' },
]

// -------------------- MARATHON MASTER (20) --------------------
const MARATHON_MASTER: Achievement[] = [
    { id: 'marathon_1h', name: 'Warming Up', description: 'Watch for 1 hour straight', icon: '⏱️', category: 'marathon_master', rarity: 'common', xpReward: 25, requirement: { type: 'sessionMinutes', value: 60 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_2h', name: 'Getting Comfy', description: 'Watch for 2 hours straight', icon: '⏱️', category: 'marathon_master', rarity: 'common', xpReward: 50, requirement: { type: 'sessionMinutes', value: 120 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_3h', name: 'Marathon Starter', description: 'Watch for 3 hours straight', icon: '🏃', category: 'marathon_master', rarity: 'uncommon', xpReward: 100, requirement: { type: 'sessionMinutes', value: 180 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_5h', name: 'Endurance Test', description: 'Watch for 5 hours straight', icon: '🏃', category: 'marathon_master', rarity: 'rare', xpReward: 200, requirement: { type: 'sessionMinutes', value: 300 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_8h', name: 'Iron Viewer', description: 'Watch for 8 hours straight', icon: '🦾', category: 'marathon_master', rarity: 'epic', xpReward: 400, requirement: { type: 'sessionMinutes', value: 480 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_10h', name: 'Hardcore', description: 'Watch for 10 hours straight', icon: '💪', category: 'marathon_master', rarity: 'epic', xpReward: 600, requirement: { type: 'sessionMinutes', value: 600 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_12h', name: 'Sleep is Optional', description: 'Watch for 12 hours straight', icon: '😴', category: 'marathon_master', rarity: 'legendary', xpReward: 800, requirement: { type: 'sessionMinutes', value: 720 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_16h', name: 'Insomniac', description: 'Watch for 16 hours straight', icon: '👁️', category: 'marathon_master', rarity: 'legendary', xpReward: 1200, requirement: { type: 'sessionMinutes', value: 960 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_24h', name: 'No Life', description: 'Watch for 24 hours straight', icon: '💀', category: 'marathon_master', rarity: 'mythic', xpReward: 2000, requirement: { type: 'sessionMinutes', value: 1440 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_10', name: '10 Hour Club', description: 'Watch 10 total hours', icon: '⏰', category: 'marathon_master', rarity: 'common', xpReward: 75, requirement: { type: 'totalMinutes', value: 600 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_50', name: '50 Hour Club', description: 'Watch 50 total hours', icon: '⏰', category: 'marathon_master', rarity: 'uncommon', xpReward: 200, requirement: { type: 'totalMinutes', value: 3000 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_100', name: '100 Hour Club', description: 'Watch 100 total hours', icon: '⏰', category: 'marathon_master', rarity: 'rare', xpReward: 400, requirement: { type: 'totalMinutes', value: 6000 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_250', name: '250 Hour Club', description: 'Watch 250 total hours', icon: '📺', category: 'marathon_master', rarity: 'epic', xpReward: 750, requirement: { type: 'totalMinutes', value: 15000 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_500', name: '500 Hour Club', description: 'Watch 500 total hours', icon: '📺', category: 'marathon_master', rarity: 'legendary', xpReward: 1500, requirement: { type: 'totalMinutes', value: 30000 }, isSecret: false, createdBy: 'system' },
    { id: 'total_hours_1000', name: '1000 Hour Club', description: 'Watch 1000 total hours', icon: '🏆', category: 'marathon_master', rarity: 'mythic', xpReward: 3000, requirement: { type: 'totalMinutes', value: 60000 }, isSecret: false, createdBy: 'system' },
    { id: 'daily_hours_3', name: 'Daily Dedication', description: 'Watch 3+ hours in a day 10 times', icon: '📅', category: 'marathon_master', rarity: 'uncommon', xpReward: 150, requirement: { type: 'daysOver3Hours', value: 10 }, isSecret: false, createdBy: 'system' },
    { id: 'daily_hours_5', name: 'Daily Warrior', description: 'Watch 5+ hours in a day 5 times', icon: '📅', category: 'marathon_master', rarity: 'rare', xpReward: 300, requirement: { type: 'daysOver5Hours', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'all_day_viewer', name: 'All Day Viewer', description: 'Watch from morning to night', icon: '🌅', category: 'marathon_master', rarity: 'rare', xpReward: 350, requirement: { type: 'morningToNightSession', value: 1 }, isSecret: false, createdBy: 'system' },
    { id: 'weekend_marathon', name: 'Weekend Marathon', description: 'Watch 20+ hours in a weekend', icon: '📅', category: 'marathon_master', rarity: 'epic', xpReward: 500, requirement: { type: 'weekendHours', value: 20 }, isSecret: false, createdBy: 'system' },
    { id: 'ultimate_marathon', name: 'Ultimate Marathon', description: 'Watch 40+ hours in a weekend', icon: '🏆', category: 'marathon_master', rarity: 'mythic', xpReward: 1000, requirement: { type: 'weekendHours', value: 40 }, isSecret: false, createdBy: 'system' },
]

// -------------------- PARTY ANIMAL (30) --------------------
const PARTY_ANIMAL: Achievement[] = [
    { id: 'host_1', name: 'First Host', description: 'Host 1 party', icon: '🎉', category: 'party_animal', rarity: 'common', xpReward: 50, requirement: { type: 'partiesHosted', value: 1 }, isSecret: false, createdBy: 'system' },
    { id: 'host_5', name: 'Party Thrower', description: 'Host 5 parties', icon: '🎉', category: 'party_animal', rarity: 'uncommon', xpReward: 100, requirement: { type: 'partiesHosted', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'host_10', name: 'Party Host', description: 'Host 10 parties', icon: '🎊', category: 'party_animal', rarity: 'uncommon', xpReward: 200, requirement: { type: 'partiesHosted', value: 10 }, isSecret: false, createdBy: 'system' },
    { id: 'host_25', name: 'Party Master', description: 'Host 25 parties', icon: '🎊', category: 'party_animal', rarity: 'rare', xpReward: 400, requirement: { type: 'partiesHosted', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'host_50', name: 'Party Expert', description: 'Host 50 parties', icon: '👑', category: 'party_animal', rarity: 'epic', xpReward: 750, requirement: { type: 'partiesHosted', value: 50 }, isSecret: false, createdBy: 'system' },
    { id: 'host_100', name: 'Party Legend', description: 'Host 100 parties', icon: '🏆', category: 'party_animal', rarity: 'legendary', xpReward: 1500, requirement: { type: 'partiesHosted', value: 100 }, isSecret: false, createdBy: 'system' },
    { id: 'join_1', name: 'First Join', description: 'Join 1 party', icon: '👋', category: 'party_animal', rarity: 'common', xpReward: 30, requirement: { type: 'partiesJoined', value: 1 }, isSecret: false, createdBy: 'system' },
    { id: 'join_5', name: 'Party Goer', description: 'Join 5 parties', icon: '👋', category: 'party_animal', rarity: 'common', xpReward: 75, requirement: { type: 'partiesJoined', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'join_10', name: 'Regular Guest', description: 'Join 10 parties', icon: '🎈', category: 'party_animal', rarity: 'uncommon', xpReward: 150, requirement: { type: 'partiesJoined', value: 10 }, isSecret: false, createdBy: 'system' },
    { id: 'join_25', name: 'Social Butterfly', description: 'Join 25 parties', icon: '🦋', category: 'party_animal', rarity: 'rare', xpReward: 300, requirement: { type: 'partiesJoined', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'join_50', name: 'Party Animal', description: 'Join 50 parties', icon: '🦁', category: 'party_animal', rarity: 'epic', xpReward: 600, requirement: { type: 'partiesJoined', value: 50 }, isSecret: false, createdBy: 'system' },
    { id: 'join_100', name: 'Life of Party', description: 'Join 100 parties', icon: '⭐', category: 'party_animal', rarity: 'legendary', xpReward: 1200, requirement: { type: 'partiesJoined', value: 100 }, isSecret: false, createdBy: 'system' },
    { id: 'party_hours_10', name: 'Party Timer', description: 'Spend 10 hours in parties', icon: '⏰', category: 'party_animal', rarity: 'uncommon', xpReward: 150, requirement: { type: 'partyMinutes', value: 600 }, isSecret: false, createdBy: 'system' },
    { id: 'party_hours_50', name: 'Party Veteran', description: 'Spend 50 hours in parties', icon: '⏰', category: 'party_animal', rarity: 'rare', xpReward: 400, requirement: { type: 'partyMinutes', value: 3000 }, isSecret: false, createdBy: 'system' },
    { id: 'party_hours_100', name: 'Party Pro', description: 'Spend 100 hours in parties', icon: '🏆', category: 'party_animal', rarity: 'epic', xpReward: 800, requirement: { type: 'partyMinutes', value: 6000 }, isSecret: false, createdBy: 'system' },
    { id: 'long_party', name: 'Long Party', description: 'Host party over 3 hours', icon: '🎉', category: 'party_animal', rarity: 'rare', xpReward: 200, requirement: { type: 'longestParty', value: 180 }, isSecret: false, createdBy: 'system' },
    { id: 'mega_party', name: 'Mega Party', description: 'Host party over 5 hours', icon: '🔥', category: 'party_animal', rarity: 'epic', xpReward: 400, requirement: { type: 'longestParty', value: 300 }, isSecret: false, createdBy: 'system' },
    { id: 'party_streak_3', name: 'Party Streak', description: 'Host parties 3 days in a row', icon: '📅', category: 'party_animal', rarity: 'uncommon', xpReward: 150, requirement: { type: 'partyStreak', value: 3 }, isSecret: false, createdBy: 'system' },
    { id: 'party_streak_7', name: 'Party Week', description: 'Host parties 7 days in a row', icon: '🔥', category: 'party_animal', rarity: 'rare', xpReward: 400, requirement: { type: 'partyStreak', value: 7 }, isSecret: false, createdBy: 'system' },
    { id: 'midnight_party', name: 'Midnight Party', description: 'Host party past midnight', icon: '🌙', category: 'party_animal', rarity: 'uncommon', xpReward: 100, requirement: { type: 'midnightParty', value: 1 }, isSecret: false, createdBy: 'system' },
    { id: 'weekend_party', name: 'Weekend Party', description: 'Host 5 weekend parties', icon: '📅', category: 'party_animal', rarity: 'uncommon', xpReward: 150, requirement: { type: 'weekendParties', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'multi_viewer', name: 'Multi Viewer', description: 'Have 3+ viewers in a party', icon: '👥', category: 'party_animal', rarity: 'uncommon', xpReward: 100, requirement: { type: 'maxViewers', value: 3 }, isSecret: false, createdBy: 'system' },
    { id: 'big_party', name: 'Big Party', description: 'Have 5+ viewers in a party', icon: '👥', category: 'party_animal', rarity: 'rare', xpReward: 250, requirement: { type: 'maxViewers', value: 5 }, isSecret: false, createdBy: 'system' },
    { id: 'movie_party', name: 'Movie Party', description: 'Host 10 movie parties', icon: '🎬', category: 'party_animal', rarity: 'uncommon', xpReward: 150, requirement: { type: 'movieParties', value: 10 }, isSecret: false, createdBy: 'system' },
    { id: 'tv_party', name: 'TV Party', description: 'Host 10 TV parties', icon: '📺', category: 'party_animal', rarity: 'uncommon', xpReward: 150, requirement: { type: 'tvParties', value: 10 }, isSecret: false, createdBy: 'system' },
    { id: 'marathon_party', name: 'Marathon Party', description: 'Watch 3+ movies in one party', icon: '🏃', category: 'party_animal', rarity: 'rare', xpReward: 300, requirement: { type: 'moviesInParty', value: 3 }, isSecret: false, createdBy: 'system' },
    { id: 'binge_party', name: 'Binge Party', description: 'Watch 10+ episodes in one party', icon: '🔥', category: 'party_animal', rarity: 'rare', xpReward: 300, requirement: { type: 'episodesInParty', value: 10 }, isSecret: false, createdBy: 'system' },
    { id: 'reliable_host', name: 'Reliable Host', description: 'Complete 25 parties without issues', icon: '✅', category: 'party_animal', rarity: 'rare', xpReward: 350, requirement: { type: 'completedParties', value: 25 }, isSecret: false, createdBy: 'system' },
    { id: 'perfect_host', name: 'Perfect Host', description: 'Complete 100 parties without issues', icon: '💯', category: 'party_animal', rarity: 'legendary', xpReward: 1000, requirement: { type: 'completedParties', value: 100 }, isSecret: false, createdBy: 'system' },
    { id: 'party_total_100', name: 'Party Century', description: 'Participate in 100+ parties', icon: '💯', category: 'party_animal', rarity: 'epic', xpReward: 750, requirement: { type: 'totalParties', value: 100 }, isSecret: false, createdBy: 'system' },
]

export const ACHIEVEMENTS_PART_2: Achievement[] = [
    ...GENRE_EXPLORER,
    ...MARATHON_MASTER,
    ...PARTY_ANIMAL,
]
