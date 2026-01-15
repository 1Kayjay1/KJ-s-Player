// ============================================
// RANKS & LEVELS - DEFINITIONS
// ============================================

import { Rank, RankName, LevelThreshold, XPSource } from './types'

// -------------------- DYNAMIC RANKS (1 - 8000) --------------------

const THEMES = [
    ["Novice", "Apprentice", "Squire", "Page", "Initiate", "Student", "Seeker", "Wanderer", "Scout", "Recruit"],
    ["Warrior", "Knight", "Soldier", "Veteran", "Elite", "Commander", "General", "Warlord", "Conqueror", "Emperor"],
    ["Mage", "Wizard", "Sorcerer", "Archmage", "Warlock", "Necromancer", "Alchemist", "Sage", "Oracle", "Prophet"],
    ["Rogue", "Assassin", "Shadow", "Ghost", "Specter", "Wraith", "Phantom", "Stalker", "Hunter", "Slayer"],
    ["Dragon", "Phoenix", "Griffin", "Chimera", "Hydra", "Kraken", "Leviathan", "Behemoth", "Titan", "Colossus"],
    ["Star", "Nebula", "Galaxy", "Cosmos", "Universe", "Dimension", "Reality", "Existence", "Void", "Infinity"],
    ["Divine", "Celestial", "Angelic", "Seraphim", "Godly", "Eternal", "Primordial", "Ancient", "Timeless", "Absolute"]
];

const ADJECTIVES = [
    "Iron", "Steel", "Silver", "Gold", "Platinum", "Diamond", "Emerald", "Ruby", "Sapphire", "Obsidian",
    "Burning", "Frozen", "Stormy", "Radiant", "Dark", "Light", "Mystic", "Arcane", "Holy", "Unordered",
    "Swift", "Mighty", "Silent", "Hidden", "Ancient", "Future", "Cosmic", "Galactic", "Universal", "Infinite",
    "Eternal", "Divine", "Mythic", "Legendary", "Epic", "Grand", "Master", "Supreme", "Ultimate", "Absolute"
];

// Theme effect mapping: each theme index maps to a unique visual effect
const THEME_EFFECTS: (Rank['effect'] | undefined)[] = [
    undefined,  // 0: Beginner theme (Novice, Apprentice...) - no special effect
    'flame',    // 1: Warrior theme (Warrior, Knight...) - fiery battle effect
    'arcane',   // 2: Mage theme (Mage, Wizard...) - magical sparkles
    'shadow',   // 3: Rogue theme (Rogue, Assassin...) - dark shadow effect
    'beast',    // 4: Beast theme (Dragon, Phoenix...) - primal creature effect
    'cosmic',   // 5: Cosmic theme (Star, Nebula...) - space/cosmic effect
    'divine',   // 6: Divine theme (Divine, Celestial...) - holy light effect
];

// Theme color palettes
const THEME_COLORS: { primary: string; secondary: string; glow: string }[] = [
    { primary: '#C0C0C0', secondary: '#A8A8A8', glow: 'rgba(192,192,192,0.4)' },    // Beginner - Silver
    { primary: '#FF4500', secondary: '#FF6B35', glow: 'rgba(255,69,0,0.5)' },       // Warrior - Orange/Red
    { primary: '#9B59B6', secondary: '#8E44AD', glow: 'rgba(155,89,182,0.5)' },     // Mage - Purple
    { primary: '#2C3E50', secondary: '#1A252F', glow: 'rgba(44,62,80,0.6)' },       // Rogue - Dark Blue
    { primary: '#E74C3C', secondary: '#C0392B', glow: 'rgba(231,76,60,0.5)' },      // Beast - Crimson
    { primary: '#00CED1', secondary: '#008B8B', glow: 'rgba(0,206,209,0.5)' },      // Cosmic - Cyan
    { primary: '#FFD700', secondary: '#FFA500', glow: 'rgba(255,215,0,0.5)' },      // Divine - Gold
];

export function getRankFromLevel(level: number): Rank {
    level = Math.min(Math.max(1, level), 8000);

    let isAnimated = false;
    let effect: Rank['effect'] | undefined = undefined;
    let name = "";
    let color = "#C0C0C0";
    let secondaryColor = "#A8A8A8";
    let glowColor = "rgba(192,192,192,0.4)";
    let icon = "🎖️";
    let minLevel = 1;
    let maxLevel = 10;
    let themeIdx = 0;

    if (level <= 1000) {
        // Every 10 levels
        const step = Math.floor((level - 1) / 10);
        minLevel = step * 10 + 1;
        maxLevel = minLevel + 9;

        themeIdx = Math.floor(step / 15) % THEMES.length;
        const adjIdx = Math.floor(step / 2.5) % ADJECTIVES.length;
        const theme = THEMES[themeIdx][step % 10];
        const adj = ADJECTIVES[adjIdx];

        const isLegendary = minLevel % 100 === 1 && minLevel > 1;
        name = `${adj} ${theme}`;
        icon = isLegendary ? '🌟' : '🎖️';
    } else if (level <= 2000) {
        // Every 20 levels
        const step = Math.floor((level - 1001) / 20);
        minLevel = 1001 + step * 20;
        maxLevel = minLevel + 19;

        themeIdx = Math.floor(step / 10) % THEMES.length;
        const adjIdx = Math.floor(step / 2.5) % ADJECTIVES.length;
        const theme = THEMES[themeIdx][step % 10];
        const adj = ADJECTIVES[adjIdx];

        name = `Exalted ${adj} ${theme}`;
        icon = '💠';
    } else {
        // Every 50 levels
        const step = Math.floor((level - 2001) / 50);
        minLevel = 2001 + step * 50;
        maxLevel = Math.min(minLevel + 49, 8000);

        themeIdx = Math.floor(step / 20) % THEMES.length;
        const adjIdx = Math.floor(step / 4) % ADJECTIVES.length;
        const theme = THEMES[themeIdx][step % 10];
        const adj = ADJECTIVES[adjIdx];

        const isMythic = minLevel % 500 === 1;
        name = isMythic ? `Transcendent ${adj} ${theme}` : `${adj} ${theme} of the Void`;
        icon = isMythic ? '👑' : '🎯';
        isAnimated = isMythic;
    }

    // Apply theme-based colors
    const themeColor = THEME_COLORS[themeIdx] || THEME_COLORS[0] || { primary: '#C0C0C0', secondary: '#A8A8A8', glow: 'rgba(192,192,192,0.4)' };
    color = themeColor.primary;
    secondaryColor = themeColor.secondary;
    glowColor = themeColor.glow;

    // Determine visual effect based on milestones (higher milestones override theme effects)
    if (level >= 8000) {
        // SINGULARITY - The ultimate rank
        effect = 'space';
        isAnimated = true;
        color = '#FF00FF';
        secondaryColor = '#00FFFF';
        glowColor = 'rgba(255,0,255,0.6)';
    } else if (level === 7000) {
        // AURORA - Northern lights
        effect = 'aurora';
        isAnimated = true;
        color = '#00FF88';
        secondaryColor = '#FF00FF';
        glowColor = 'rgba(0,255,136,0.6)';
    } else if (level === 6000) {
        // VOID - Dark matter
        effect = 'void';
        isAnimated = true;
        color = '#1a0033';
        secondaryColor = '#4B0082';
        glowColor = 'rgba(75,0,130,0.7)';
    } else if (level === 5000) {
        // DIAMOND - Prismatic brilliance
        effect = 'diamond';
        isAnimated = true;
        color = '#B9F2FF';
        secondaryColor = '#E0FFFF';
        glowColor = 'rgba(185,242,255,0.6)';
    } else if (level === 4000) {
        // PLATINUM - Frozen elegance
        effect = 'platinum';
        isAnimated = true;
        color = '#E5E4E2';
        secondaryColor = '#A9A9A9';
        glowColor = 'rgba(229,228,226,0.5)';
    } else if (level === 3000) {
        // GOLD - Blazing glory
        effect = 'gold';
        isAnimated = true;
        color = '#FFD700';
        secondaryColor = '#FFA500';
        glowColor = 'rgba(255,215,0,0.6)';
    } else if (level === 2000) {
        // SILVER - Electric storm
        effect = 'silver';
        isAnimated = true;
        color = '#C0C0C0';
        secondaryColor = '#87CEEB';
        glowColor = 'rgba(192,192,192,0.5)';
    } else if (level === 1000) {
        // BRONZE - Rising power
        effect = 'bronze';
        isAnimated = true;
        color = '#CD7F32';
        secondaryColor = '#B8860B';
        glowColor = 'rgba(205,127,50,0.5)';
    } else if (level >= 500 && level % 500 === 0) {
        // Every 500 levels: nebula effect (intensified theme)
        effect = 'nebula';
        isAnimated = true;
    } else if (level >= 100 && level % 100 === 0) {
        // Every 100 levels: theme-based effect with animation
        effect = THEME_EFFECTS[themeIdx];
        isAnimated = true;
    } else if (level >= 50 && level % 50 === 0) {
        // Every 50 levels: subtle theme effect
        effect = THEME_EFFECTS[themeIdx];
    }

    return {
        name,
        minLevel,
        maxLevel,
        color,
        secondaryColor,
        glowColor,
        icon,
        isAnimated,
        effect,
        themeIndex: themeIdx,
    };
}

function deriveSecondaryColor(color: string): string {
    if (color.startsWith('#')) {
        if (color === '#FFD700') return '#DAA520';
        if (color === '#C0C0C0') return '#A8A8A8';
        if (color === '#FF4500') return '#CC3700';
        if (color === '#E5E4E2') return '#B0B0B0';
        if (color === '#FF00FF') return '#CC00CC';
        if (color === '#9B59B6') return '#8E44AD';
    }
    return color;
}

function deriveGlowColor(color: string): string {
    if (color.startsWith('#')) {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, 0.5)`;
    }
    return 'rgba(255, 255, 255, 0.3)';
}

// -------------------- XP CURVE (Polynomial) --------------------

export function getXPForLevel(level: number): number {
    if (level <= 1) return 0;
    return 100 + Math.floor(Math.pow(level, 1.2) * 2);
}

export function getTotalXPForLevel(level: number): number {
    if (level <= 1) return 0;
    return Math.floor(100 * level + (2 / 2.2) * Math.pow(level, 2.2));
}

export function getLevelFromTotalXP(totalXP: number): number {
    let low = 1;
    let high = 8000;
    let level = 1;

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (getTotalXPForLevel(mid) <= totalXP) {
            level = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    return Math.min(level, 8000);
}

export function getProgressToNextLevel(totalXP: number): { current: number; required: number; percentage: number } {
    const level = getLevelFromTotalXP(totalXP);
    if (level >= 8000) {
        return { current: 0, required: 0, percentage: 100 };
    }

    const xpForCurrentLevel = getTotalXPForLevel(level);
    const xpForNextLevel = getTotalXPForLevel(level + 1);
    const xpInCurrentLevel = totalXP - xpForCurrentLevel;
    const xpRequiredForNextLevel = xpForNextLevel - xpForCurrentLevel;

    return {
        current: xpInCurrentLevel,
        required: xpRequiredForNextLevel,
        percentage: Math.min(100, Math.floor((xpInCurrentLevel / xpRequiredForNextLevel) * 100))
    };
}

// -------------------- XP SOURCES --------------------

export const XP_SOURCES: XPSource[] = [
    { action: 'movie_completed', xp: 50, description: 'Watch a movie' },
    { action: 'tv_episode_completed', xp: 20, description: 'Watch a TV episode' },
    { action: 'tv_season_completed', xp: 200, description: 'Complete a TV season' },
    { action: 'tv_show_completed', xp: 500, description: 'Complete a TV show' },
    { action: 'party_hosted', xp: 30, description: 'Host a watch party' },
    { action: 'party_joined', xp: 15, description: 'Join a watch party' },
    { action: 'messages_10', xp: 5, description: 'Send 10 chat messages' },
    { action: 'daily_streak', xp: 10, description: 'Daily login streak (× day)' },
    { action: 'first_watch_today', xp: 25, description: 'First watch of the day' },
    { action: 'achievement_common', xp: 25, description: 'Unlock common achievement' },
    { action: 'achievement_uncommon', xp: 50, description: 'Unlock uncommon achievement' },
    { action: 'achievement_rare', xp: 100, description: 'Unlock rare achievement' },
    { action: 'achievement_epic', xp: 200, description: 'Unlock epic achievement' },
    { action: 'achievement_legendary', xp: 400, description: 'Unlock legendary achievement' },
    { action: 'achievement_mythic', xp: 750, description: 'Unlock mythic achievement' },
    { action: 'achievement_secret', xp: 150, description: 'Unlock secret achievement' },
];

export function getXPForAction(action: string): number {
    const source = XP_SOURCES.find(s => s.action === action)
    return source?.xp || 0
}

// -------------------- LEVEL THRESHOLDS (Precomputed for UI) --------------------

export function getLevelThresholds(): LevelThreshold[] {
    const thresholds: LevelThreshold[] = [];
    for (let level = 1; level <= 8000; level++) {
        thresholds.push({
            level,
            totalXpRequired: getTotalXPForLevel(level),
            rank: getRankFromLevel(level).name as RankName
        });
    }
    return thresholds;
}
