'use client'

import { RankName } from '@/lib/gamification/types'
import { getRankFromLevel, getProgressToNextLevel } from '@/lib/gamification/levels'

interface ProfileBadgeProps {
    level: number
    totalXp: number
    rank: RankName
    size?: 'small' | 'medium' | 'large'
    showProgress?: boolean
    avatarUrl?: string
}

const SIZES = {
    small: { badge: 40, icon: 16, level: 12, progress: 3 },
    medium: { badge: 60, icon: 24, level: 16, progress: 4 },
    large: { badge: 80, icon: 32, level: 20, progress: 5 },
}

export function ProfileBadge({
    level,
    totalXp,
    rank: _rank,
    size = 'medium',
    showProgress = true,
    avatarUrl
}: ProfileBadgeProps) {
    const rankData = getRankFromLevel(level)
    const dimensions = SIZES[size]
    const progress = getProgressToNextLevel(totalXp)
    const isMythic = rankData.isAnimated || rankData.name.includes('Transcendent')

    const colors = {
        primary: rankData?.color || '#C0C0C0',
        secondary: rankData?.secondaryColor || rankData?.color || '#A8A8A8',
        glow: rankData?.glowColor || 'rgba(255, 255, 255, 0.2)'
    }
    const icon = rankData.icon
    const effect = rankData.effect

    // Get background based on effect type
    const getBadgeBackground = () => {
        switch (effect) {
            // ===== THEME EFFECTS =====
            case 'flame':
                return 'linear-gradient(135deg, #FF4500, #FF6B35, #FFD700, #FF4500)'
            case 'arcane':
                return 'linear-gradient(135deg, #9B59B6, #8E44AD, #3498DB, #9B59B6)'
            case 'shadow':
                return 'linear-gradient(135deg, #1a1a2e, #2C3E50, #0f0f1a, #2C3E50)'
            case 'beast':
                return 'linear-gradient(135deg, #E74C3C, #C0392B, #8B0000, #E74C3C)'
            case 'cosmic':
                return 'linear-gradient(135deg, #00CED1, #4B0082, #000033, #00CED1)'
            case 'divine':
                return 'linear-gradient(135deg, #FFD700, #FFA500, #FFFACD, #FFD700)'
            case 'nebula':
                return 'linear-gradient(135deg, #4B0082, #800080, #FF00FF, #4B0082)'
            case 'galaxy':
                return 'linear-gradient(135deg, #0d0d2b, #1a1a3d, #4B0082, #0d0d2b)'
            // ===== MILESTONE EFFECTS (1000s) =====
            case 'bronze':
                return 'linear-gradient(135deg, #CD7F32, #B8860B, #DAA520, #CD7F32)'
            case 'silver':
                return 'linear-gradient(135deg, #C0C0C0, #87CEEB, #E0E0E0, #4169E1, #C0C0C0)'
            case 'gold':
                return 'linear-gradient(135deg, #FFD700, #FF8C00, #FFA500, #FFDF00, #FFD700)'
            case 'platinum':
                return 'linear-gradient(135deg, #E5E4E2, #A9A9A9, #D3D3D3, #87CEEB, #E5E4E2)'
            case 'diamond':
                return 'linear-gradient(135deg, #B9F2FF, #E0FFFF, #FFFFFF, #87CEEB, #FF69B4, #B9F2FF)'
            case 'void':
                return 'radial-gradient(circle at center, #000000, #1a0033, #4B0082, #000000)'
            case 'aurora':
                return 'linear-gradient(135deg, #00FF88, #00FFFF, #FF00FF, #8B00FF, #00FF88)'
            case 'space':
                return 'radial-gradient(circle at center, #FF00FF, #4B0082, #000033, #00FFFF, #FF00FF)'
            default:
                if (isMythic) return 'linear-gradient(45deg, #FF00FF, #8B00FF, #0000FF, #00FFFF, #00FF00, #FFFF00, #FF0000, #FF00FF)'
                return `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`
        }
    }

    // Get animation based on effect type
    const getBadgeAnimation = () => {
        if (!effect && !isMythic) return undefined
        switch (effect) {
            // Theme effects
            case 'flame':
                return 'flameFlicker 1.5s ease-in-out infinite'
            case 'arcane':
                return 'arcaneGlow 3s ease-in-out infinite'
            case 'shadow':
                return 'shadowPulse 4s ease-in-out infinite'
            case 'beast':
                return 'beastBreath 2s ease-in-out infinite'
            case 'cosmic':
                return 'cosmicDrift 8s linear infinite'
            case 'divine':
                return 'divineRadiance 3s ease-in-out infinite'
            case 'nebula':
                return 'nebula 6s ease infinite'
            case 'galaxy':
                return 'galaxy 8s linear infinite'
            // Milestone effects
            case 'bronze':
                return 'bronzeRise 3s ease-in-out infinite'
            case 'silver':
                return 'silverStorm 2s ease-in-out infinite'
            case 'gold':
                return 'goldBlaze 2.5s ease-in-out infinite'
            case 'platinum':
                return 'platinumShimmer 4s ease-in-out infinite'
            case 'diamond':
                return 'diamondPrismatic 3s linear infinite'
            case 'void':
                return 'voidPulse 5s ease-in-out infinite'
            case 'aurora':
                return 'auroraWave 4s ease-in-out infinite'
            case 'space':
                return 'singularity 6s linear infinite'
            default:
                if (isMythic) return 'rainbow 3s ease infinite'
                return undefined
        }
    }

    // Get inner circle animation
    const getInnerAnimation = () => {
        if (!rankData.isAnimated) return undefined
        switch (effect) {
            // Theme effects
            case 'flame':
                return 'flameInner 1s ease-in-out infinite'
            case 'arcane':
                return 'arcaneSpin 6s linear infinite'
            case 'shadow':
                return 'shadowBreathe 3s ease-in-out infinite'
            case 'beast':
                return 'beastPulse 1.5s ease-in-out infinite'
            case 'cosmic':
                return 'cosmicRotate 12s linear infinite'
            case 'divine':
                return 'divinePulse 2s ease-in-out infinite'
            case 'nebula':
                return 'pulse 3s ease-in-out infinite'
            case 'galaxy':
                return 'spin 8s linear infinite'
            // Milestone effects
            case 'bronze':
                return 'bronzeInner 2s ease-in-out infinite'
            case 'silver':
                return 'silverInner 1.5s ease-in-out infinite'
            case 'gold':
                return 'goldInner 2s ease-in-out infinite'
            case 'platinum':
                return 'platinumInner 3s ease-in-out infinite'
            case 'diamond':
                return 'diamondInner 2s linear infinite'
            case 'void':
                return 'voidInner 4s ease-in-out infinite'
            case 'aurora':
                return 'auroraInner 3s ease-in-out infinite'
            case 'space':
                return 'singularityInner 4s linear infinite'
            default:
                return 'pulse 3s ease-in-out infinite'
        }
    }

    // Get inner circle background
    const getInnerBackground = () => {
        if (avatarUrl) {
            return `url(${avatarUrl}) center/cover`
        }
        return 'linear-gradient(135deg, #1a1a2e, #16213e)'
    }

    // Get text animation based on effect
    const getTextAnimation = () => {
        if (!effect) return undefined
        switch (effect) {
            // Theme effects
            case 'flame':
                return 'textFlame 2s ease-in-out infinite'
            case 'arcane':
                return 'textArcane 3s ease-in-out infinite'
            case 'shadow':
                return 'textShadowFade 4s ease-in-out infinite'
            case 'beast':
                return 'textBeast 1.5s ease-in-out infinite'
            case 'cosmic':
                return 'textShimmer 3s linear infinite'
            case 'divine':
                return 'textDivine 2s ease-in-out infinite'
            case 'nebula':
                return 'textPulse 2s ease-in-out infinite'
            case 'galaxy':
                return 'textGlow 2s ease-in-out infinite'
            // Milestone effects
            case 'bronze':
                return 'textBronze 2s ease-in-out infinite'
            case 'silver':
                return 'textSilver 1.5s ease-in-out infinite'
            case 'gold':
                return 'textGold 2s ease-in-out infinite'
            case 'platinum':
                return 'textPlatinum 3s ease-in-out infinite'
            case 'diamond':
                return 'textDiamond 2s linear infinite'
            case 'void':
                return 'textVoid 4s ease-in-out infinite'
            case 'aurora':
                return 'textAurora 3s ease-in-out infinite'
            case 'space':
                return 'textSingularity 3s linear infinite'
            default:
                return undefined
        }
    }

    // Get text background gradient
    const getTextBackground = () => {
        switch (effect) {
            // Theme effects
            case 'flame':
                return 'linear-gradient(90deg, #FF4500, #FFD700, #FF6B35, #FF4500)'
            case 'arcane':
                return 'linear-gradient(90deg, #9B59B6, #3498DB, #E74C3C, #9B59B6)'
            case 'shadow':
                return 'linear-gradient(90deg, #2C3E50, #7F8C8D, #2C3E50)'
            case 'beast':
                return 'linear-gradient(90deg, #E74C3C, #FF6B35, #E74C3C)'
            case 'cosmic':
                return 'linear-gradient(90deg, #00FFFF, #0066FF, #8B00FF, #FF00FF, #00FFFF)'
            case 'divine':
                return 'linear-gradient(90deg, #FFD700, #FFFACD, #FFA500, #FFD700)'
            case 'nebula':
                return 'linear-gradient(90deg, #800080, #FF00FF, #800080)'
            case 'galaxy':
                return 'linear-gradient(90deg, #8B00FF, #FF00FF, #8B00FF)'
            // Milestone effects
            case 'bronze':
                return 'linear-gradient(90deg, #CD7F32, #DAA520, #B8860B, #CD7F32)'
            case 'silver':
                return 'linear-gradient(90deg, #C0C0C0, #4169E1, #87CEEB, #C0C0C0)'
            case 'gold':
                return 'linear-gradient(90deg, #FFD700, #FF8C00, #FFDF00, #FFD700)'
            case 'platinum':
                return 'linear-gradient(90deg, #E5E4E2, #87CEEB, #A9A9A9, #E5E4E2)'
            case 'diamond':
                return 'linear-gradient(90deg, #B9F2FF, #FF69B4, #E0FFFF, #87CEEB, #B9F2FF)'
            case 'void':
                return 'linear-gradient(90deg, #4B0082, #8B00FF, #1a0033, #4B0082)'
            case 'aurora':
                return 'linear-gradient(90deg, #00FF88, #00FFFF, #FF00FF, #8B00FF, #00FF88)'
            case 'space':
                return 'linear-gradient(90deg, #FF00FF, #00FFFF, #FFFF00, #FF00FF)'
            default:
                return undefined
        }
    }

    // Get text shadow
    const getTextShadow = () => {
        switch (effect) {
            // Theme effects
            case 'flame':
                return '0 0 8px #FF4500, 0 0 16px #FFD700'
            case 'arcane':
                return '0 0 8px #9B59B6, 0 0 16px #3498DB'
            case 'shadow':
                return '0 0 12px #000000, 0 0 24px #2C3E50'
            case 'beast':
                return '0 0 8px #E74C3C, 0 0 16px #8B0000'
            case 'cosmic':
                return '0 0 8px #00FFFF, 0 0 16px #0066FF'
            case 'divine':
                return '0 0 12px #FFD700, 0 0 24px #FFFACD'
            case 'nebula':
                return '0 0 4px #800080'
            case 'galaxy':
                return '0 0 6px #8B00FF'
            // Milestone effects
            case 'bronze':
                return '0 0 10px #CD7F32, 0 0 20px #B8860B'
            case 'silver':
                return '0 0 12px #C0C0C0, 0 0 24px #4169E1'
            case 'gold':
                return '0 0 15px #FFD700, 0 0 30px #FF8C00'
            case 'platinum':
                return '0 0 12px #E5E4E2, 0 0 24px #87CEEB'
            case 'diamond':
                return '0 0 15px #B9F2FF, 0 0 30px #FF69B4'
            case 'void':
                return '0 0 20px #4B0082, 0 0 40px #000000'
            case 'aurora':
                return '0 0 15px #00FF88, 0 0 30px #FF00FF'
            case 'space':
                return '0 0 20px #FF00FF, 0 0 40px #00FFFF'
            default:
                return undefined
        }
    }

    const textBackground = getTextBackground()

    return (
        <div
            style={{
                position: 'relative',
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
            }}
        >
            {/* Badge Container */}
            <div
                style={{
                    position: 'relative',
                    width: dimensions.badge,
                    height: dimensions.badge,
                    borderRadius: '50%',
                    background: getBadgeBackground(),
                    backgroundSize: effect || isMythic ? '400% 400%' : '100% 100%',
                    animation: getBadgeAnimation(),
                    boxShadow: `0 0 ${dimensions.badge / 3}px ${colors.glow}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {/* Inner circle */}
                <div
                    style={{
                        width: dimensions.badge - 8,
                        height: dimensions.badge - 8,
                        borderRadius: '50%',
                        background: getInnerBackground(),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        animation: getInnerAnimation(),
                    }}
                >
                    {/* Level number */}
                    <span
                        style={{
                            fontSize: dimensions.level,
                            fontWeight: 700,
                            color: colors.primary,
                            lineHeight: 1,
                        }}
                    >
                        {level}
                    </span>
                </div>

                {/* Rank icon badge */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: -4,
                        right: -4,
                        fontSize: dimensions.icon,
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
                    }}
                >
                    {icon}
                </div>
            </div>

            {/* Progress bar */}
            {showProgress && level < 100 && (
                <div
                    style={{
                        width: dimensions.badge,
                        height: dimensions.progress,
                        borderRadius: dimensions.progress,
                        background: 'rgba(255,255,255,0.1)',
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            width: `${progress.percentage}%`,
                            height: '100%',
                            borderRadius: dimensions.progress,
                            background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
                            transition: 'width 0.3s ease',
                        }}
                    />
                </div>
            )}

            {/* Rank Name with animation */}
            <span
                style={{
                    marginTop: '4px',
                    fontSize: size === 'large' ? 14 : size === 'medium' ? 12 : 10,
                    fontWeight: 600,
                    color: colors.primary,
                    textShadow: getTextShadow(),
                    background: textBackground,
                    backgroundSize: textBackground ? '200% 100%' : undefined,
                    WebkitBackgroundClip: textBackground ? 'text' : undefined,
                    WebkitTextFillColor: textBackground ? 'transparent' : undefined,
                    animation: getTextAnimation(),
                }}
            >
                {rankData.name}
            </span>

            {/* All animation keyframes */}
            <style jsx global>{`
                /* ===== BASE EFFECTS ===== */
                @keyframes rainbow {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes nebula {
                    0% { background-position: 0% 0%; }
                    50% { background-position: 100% 100%; }
                    100% { background-position: 0% 0%; }
                }
                @keyframes galaxy {
                    0% { background-position: 0% 0%; transform: rotate(0deg); }
                    100% { background-position: 100% 100%; transform: rotate(360deg); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.9; }
                }
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                @keyframes twinkle {
                    0%, 100% { filter: brightness(1) drop-shadow(0 0 4px #00FFFF); }
                    25% { filter: brightness(1.2) drop-shadow(0 0 8px #0066FF); }
                    50% { filter: brightness(1.4) drop-shadow(0 0 12px #8B00FF); }
                    75% { filter: brightness(1.2) drop-shadow(0 0 8px #FF00FF); }
                }

                /* ===== THEME: FLAME (Warrior) ===== */
                @keyframes flameFlicker {
                    0%, 100% { background-position: 0% 50%; filter: brightness(1); }
                    25% { background-position: 50% 100%; filter: brightness(1.2); }
                    50% { background-position: 100% 50%; filter: brightness(1.1); }
                    75% { background-position: 50% 0%; filter: brightness(1.3); }
                }
                @keyframes flameInner {
                    0%, 100% { transform: scale(1); box-shadow: inset 0 0 10px rgba(255,69,0,0.3); }
                    50% { transform: scale(1.02); box-shadow: inset 0 0 20px rgba(255,69,0,0.5); }
                }
                @keyframes textFlame {
                    0%, 100% { filter: brightness(1); text-shadow: 0 0 8px #FF4500; }
                    50% { filter: brightness(1.3); text-shadow: 0 0 16px #FFD700, 0 0 24px #FF4500; }
                }

                /* ===== THEME: ARCANE (Mage) ===== */
                @keyframes arcaneGlow {
                    0%, 100% { background-position: 0% 50%; filter: hue-rotate(0deg); }
                    50% { background-position: 100% 50%; filter: hue-rotate(30deg); }
                }
                @keyframes arcaneSpin {
                    0% { transform: rotate(0deg); box-shadow: inset 0 0 15px rgba(155,89,182,0.4); }
                    50% { box-shadow: inset 0 0 25px rgba(52,152,219,0.5); }
                    100% { transform: rotate(360deg); box-shadow: inset 0 0 15px rgba(155,89,182,0.4); }
                }
                @keyframes textArcane {
                    0%, 100% { filter: brightness(1); opacity: 1; }
                    50% { filter: brightness(1.4); opacity: 0.95; }
                }

                /* ===== THEME: SHADOW (Rogue) ===== */
                @keyframes shadowPulse {
                    0%, 100% { background-position: 0% 50%; opacity: 1; }
                    50% { background-position: 100% 50%; opacity: 0.85; }
                }
                @keyframes shadowBreathe {
                    0%, 100% { transform: scale(1); filter: brightness(0.9); }
                    50% { transform: scale(0.98); filter: brightness(1.1); }
                }
                @keyframes textShadowFade {
                    0%, 100% { opacity: 1; filter: blur(0px); }
                    50% { opacity: 0.8; filter: blur(0.5px); }
                }

                /* ===== THEME: BEAST (Dragon/Phoenix) ===== */
                @keyframes beastBreath {
                    0%, 100% { background-position: 0% 0%; transform: scale(1); }
                    25% { background-position: 50% 100%; transform: scale(1.02); }
                    50% { background-position: 100% 0%; transform: scale(1); }
                    75% { background-position: 50% 100%; transform: scale(1.01); }
                }
                @keyframes beastPulse {
                    0%, 100% { box-shadow: inset 0 0 15px rgba(231,76,60,0.3); transform: scale(1); }
                    50% { box-shadow: inset 0 0 30px rgba(231,76,60,0.6); transform: scale(1.03); }
                }
                @keyframes textBeast {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); filter: brightness(1.2); }
                }

                /* ===== THEME: COSMIC ===== */
                @keyframes cosmicDrift {
                    0% { background-position: 0% 0%; }
                    25% { background-position: 100% 50%; }
                    50% { background-position: 50% 100%; }
                    75% { background-position: 0% 50%; }
                    100% { background-position: 0% 0%; }
                }
                @keyframes cosmicRotate {
                    0% { transform: rotate(0deg); filter: hue-rotate(0deg); }
                    100% { transform: rotate(360deg); filter: hue-rotate(360deg); }
                }

                /* ===== THEME: DIVINE ===== */
                @keyframes divineRadiance {
                    0%, 100% { background-position: 0% 50%; filter: brightness(1); }
                    50% { background-position: 100% 50%; filter: brightness(1.3); }
                }
                @keyframes divinePulse {
                    0%, 100% { transform: scale(1); box-shadow: inset 0 0 20px rgba(255,215,0,0.3); }
                    50% { transform: scale(1.02); box-shadow: inset 0 0 40px rgba(255,250,205,0.5); }
                }
                @keyframes textDivine {
                    0%, 100% { filter: brightness(1); text-shadow: 0 0 12px #FFD700; }
                    50% { filter: brightness(1.4); text-shadow: 0 0 24px #FFFACD, 0 0 36px #FFD700; }
                }

                /* ===== MILESTONE: BRONZE (1000) ===== */
                @keyframes bronzeRise {
                    0%, 100% { background-position: 0% 50%; filter: brightness(1); }
                    50% { background-position: 100% 50%; filter: brightness(1.2) saturate(1.3); }
                }
                @keyframes bronzeInner {
                    0%, 100% { transform: scale(1); box-shadow: inset 0 0 15px rgba(205,127,50,0.3); }
                    50% { transform: scale(1.03); box-shadow: inset 0 0 25px rgba(184,134,11,0.5); }
                }
                @keyframes textBronze {
                    0%, 100% { filter: brightness(1); }
                    50% { filter: brightness(1.3) saturate(1.2); }
                }

                /* ===== MILESTONE: SILVER (2000) ===== */
                @keyframes silverStorm {
                    0%, 100% { background-position: 0% 50%; filter: brightness(1); }
                    25% { background-position: 50% 100%; filter: brightness(1.3); }
                    50% { background-position: 100% 50%; filter: brightness(1.1); }
                    75% { background-position: 50% 0%; filter: brightness(1.4); }
                }
                @keyframes silverInner {
                    0%, 100% { transform: scale(1); box-shadow: inset 0 0 15px rgba(192,192,192,0.4); }
                    25% { box-shadow: inset 0 0 20px rgba(65,105,225,0.5); }
                    50% { transform: scale(1.02); box-shadow: inset 0 0 25px rgba(135,206,235,0.6); }
                    75% { box-shadow: inset 0 0 20px rgba(65,105,225,0.5); }
                }
                @keyframes textSilver {
                    0%, 100% { filter: brightness(1); }
                    25% { filter: brightness(1.2); }
                    50% { filter: brightness(1.4); }
                    75% { filter: brightness(1.2); }
                }

                /* ===== MILESTONE: GOLD (3000) ===== */
                @keyframes goldBlaze {
                    0%, 100% { background-position: 0% 50%; filter: brightness(1) saturate(1); }
                    33% { background-position: 50% 100%; filter: brightness(1.3) saturate(1.2); }
                    66% { background-position: 100% 50%; filter: brightness(1.5) saturate(1.4); }
                }
                @keyframes goldInner {
                    0%, 100% { transform: scale(1); box-shadow: inset 0 0 20px rgba(255,215,0,0.3); }
                    50% { transform: scale(1.04); box-shadow: inset 0 0 35px rgba(255,140,0,0.6); }
                }
                @keyframes textGold {
                    0%, 100% { filter: brightness(1); text-shadow: 0 0 15px #FFD700; }
                    50% { filter: brightness(1.5); text-shadow: 0 0 30px #FF8C00, 0 0 45px #FFD700; }
                }

                /* ===== MILESTONE: PLATINUM (4000) ===== */
                @keyframes platinumShimmer {
                    0%, 100% { background-position: 0% 50%; filter: brightness(1); }
                    25% { background-position: 25% 75%; filter: brightness(1.15); }
                    50% { background-position: 100% 50%; filter: brightness(1.3); }
                    75% { background-position: 75% 25%; filter: brightness(1.15); }
                }
                @keyframes platinumInner {
                    0%, 100% { transform: scale(1); box-shadow: inset 0 0 15px rgba(229,228,226,0.3); }
                    50% { transform: scale(1.02); box-shadow: inset 0 0 30px rgba(135,206,235,0.4); }
                }
                @keyframes textPlatinum {
                    0%, 100% { filter: brightness(1); }
                    50% { filter: brightness(1.3) contrast(1.1); }
                }

                /* ===== MILESTONE: DIAMOND (5000) ===== */
                @keyframes diamondPrismatic {
                    0% { background-position: 0% 50%; filter: hue-rotate(0deg) brightness(1); }
                    25% { background-position: 50% 100%; filter: hue-rotate(45deg) brightness(1.2); }
                    50% { background-position: 100% 50%; filter: hue-rotate(90deg) brightness(1.4); }
                    75% { background-position: 50% 0%; filter: hue-rotate(45deg) brightness(1.2); }
                    100% { background-position: 0% 50%; filter: hue-rotate(0deg) brightness(1); }
                }
                @keyframes diamondInner {
                    0% { transform: scale(1) rotate(0deg); box-shadow: inset 0 0 20px rgba(185,242,255,0.4); }
                    50% { transform: scale(1.03) rotate(180deg); box-shadow: inset 0 0 35px rgba(255,105,180,0.5); }
                    100% { transform: scale(1) rotate(360deg); box-shadow: inset 0 0 20px rgba(185,242,255,0.4); }
                }
                @keyframes textDiamond {
                    0% { filter: brightness(1) hue-rotate(0deg); }
                    50% { filter: brightness(1.4) hue-rotate(60deg); }
                    100% { filter: brightness(1) hue-rotate(0deg); }
                }

                /* ===== MILESTONE: VOID (6000) ===== */
                @keyframes voidPulse {
                    0%, 100% { background-position: 50% 50%; filter: brightness(0.8); transform: scale(1); }
                    25% { background-position: 0% 0%; filter: brightness(0.6); }
                    50% { background-position: 50% 50%; filter: brightness(1.2); transform: scale(1.02); }
                    75% { background-position: 100% 100%; filter: brightness(0.6); }
                }
                @keyframes voidInner {
                    0%, 100% { transform: scale(1); box-shadow: inset 0 0 30px rgba(0,0,0,0.8); filter: brightness(0.9); }
                    50% { transform: scale(0.98); box-shadow: inset 0 0 50px rgba(75,0,130,0.9); filter: brightness(1.1); }
                }
                @keyframes textVoid {
                    0%, 100% { filter: brightness(1); opacity: 1; }
                    25% { filter: brightness(0.6); opacity: 0.7; }
                    50% { filter: brightness(1.4); opacity: 1; }
                    75% { filter: brightness(0.6); opacity: 0.7; }
                }

                /* ===== MILESTONE: AURORA (7000) ===== */
                @keyframes auroraWave {
                    0% { background-position: 0% 50%; filter: hue-rotate(0deg); }
                    25% { background-position: 50% 100%; filter: hue-rotate(60deg); }
                    50% { background-position: 100% 50%; filter: hue-rotate(120deg); }
                    75% { background-position: 50% 0%; filter: hue-rotate(60deg); }
                    100% { background-position: 0% 50%; filter: hue-rotate(0deg); }
                }
                @keyframes auroraInner {
                    0% { transform: scale(1); box-shadow: inset 0 0 20px rgba(0,255,136,0.4); }
                    33% { box-shadow: inset 0 0 25px rgba(0,255,255,0.5); }
                    66% { transform: scale(1.03); box-shadow: inset 0 0 30px rgba(255,0,255,0.5); }
                    100% { transform: scale(1); box-shadow: inset 0 0 20px rgba(0,255,136,0.4); }
                }
                @keyframes textAurora {
                    0% { filter: brightness(1) hue-rotate(0deg); }
                    33% { filter: brightness(1.3) hue-rotate(40deg); }
                    66% { filter: brightness(1.5) hue-rotate(80deg); }
                    100% { filter: brightness(1) hue-rotate(0deg); }
                }

                /* ===== MILESTONE: SINGULARITY (8000) ===== */
                @keyframes singularity {
                    0% { background-position: 0% 50%; filter: hue-rotate(0deg) brightness(1); transform: scale(1); }
                    25% { background-position: 50% 100%; filter: hue-rotate(90deg) brightness(1.2); transform: scale(1.01); }
                    50% { background-position: 100% 50%; filter: hue-rotate(180deg) brightness(1.4); transform: scale(1.02); }
                    75% { background-position: 50% 0%; filter: hue-rotate(270deg) brightness(1.2); transform: scale(1.01); }
                    100% { background-position: 0% 50%; filter: hue-rotate(360deg) brightness(1); transform: scale(1); }
                }
                @keyframes singularityInner {
                    0% { transform: scale(1) rotate(0deg); box-shadow: inset 0 0 30px rgba(255,0,255,0.5); filter: hue-rotate(0deg); }
                    50% { transform: scale(1.05) rotate(180deg); box-shadow: inset 0 0 50px rgba(0,255,255,0.6); filter: hue-rotate(180deg); }
                    100% { transform: scale(1) rotate(360deg); box-shadow: inset 0 0 30px rgba(255,0,255,0.5); filter: hue-rotate(360deg); }
                }
                @keyframes textSingularity {
                    0% { filter: brightness(1) hue-rotate(0deg); text-shadow: 0 0 20px #FF00FF; }
                    25% { filter: brightness(1.3) hue-rotate(90deg); text-shadow: 0 0 30px #00FFFF; }
                    50% { filter: brightness(1.5) hue-rotate(180deg); text-shadow: 0 0 40px #FFFF00; }
                    75% { filter: brightness(1.3) hue-rotate(270deg); text-shadow: 0 0 30px #00FF00; }
                    100% { filter: brightness(1) hue-rotate(360deg); text-shadow: 0 0 20px #FF00FF; }
                }

                /* ===== TEXT EFFECTS ===== */
                @keyframes textShimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                @keyframes textGlow {
                    0%, 100% { filter: brightness(1); }
                    50% { filter: brightness(1.3); }
                }
                @keyframes textPulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.7; }
                }
            `}</style>
        </div>
    )
}

// Compact inline badge for use in text/lists
interface InlineBadgeProps {
    level: number
    rank: RankName
}

export function InlineBadge({ level }: InlineBadgeProps) {
    const rankData = getRankFromLevel(level)
    const colors = {
        primary: rankData?.color || '#C0C0C0',
        secondary: rankData?.secondaryColor || rankData?.color || '#A8A8A8'
    }
    const icon = rankData.icon

    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '12px',
                background: `${colors.primary}20`,
                border: `1px solid ${colors.primary}40`,
                fontSize: '12px',
                fontWeight: 600,
                color: colors.primary,
            }}
        >
            <span>{icon}</span>
            <span>Lv.{level}</span>
        </span>
    )
}
