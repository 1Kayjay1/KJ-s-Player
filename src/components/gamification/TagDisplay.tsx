'use client'

import { Tag, TagRarity } from '@/lib/gamification/types'
import { getTagById } from '@/lib/gamification/tags'

interface TagDisplayProps {
    tagId: string
    size?: 'small' | 'medium' | 'large'
    showIcon?: boolean
    onClick?: () => void
}

const RARITY_STYLES: Record<TagRarity, { bg: string; border: string; glow?: string }> = {
    common: { bg: 'rgba(158, 158, 158, 0.15)', border: 'rgba(158, 158, 158, 0.3)' },
    uncommon: { bg: 'rgba(76, 175, 80, 0.15)', border: 'rgba(76, 175, 80, 0.4)' },
    rare: { bg: 'rgba(33, 150, 243, 0.15)', border: 'rgba(33, 150, 243, 0.5)', glow: '0 0 8px rgba(33, 150, 243, 0.3)' },
    epic: { bg: 'rgba(156, 39, 176, 0.2)', border: 'rgba(156, 39, 176, 0.5)', glow: '0 0 10px rgba(156, 39, 176, 0.4)' },
    legendary: { bg: 'rgba(255, 152, 0, 0.2)', border: 'rgba(255, 152, 0, 0.6)', glow: '0 0 12px rgba(255, 152, 0, 0.4)' },
    exclusive: { bg: 'rgba(255, 215, 0, 0.2)', border: 'rgba(255, 215, 0, 0.6)', glow: '0 0 12px rgba(255, 215, 0, 0.4)' },
    admin: { bg: 'rgba(231, 76, 60, 0.2)', border: 'rgba(231, 76, 60, 0.6)', glow: '0 0 12px rgba(231, 76, 60, 0.4)' },
}

const SIZES = {
    small: { padding: '2px 6px', fontSize: 11, iconSize: 12, gap: 3 },
    medium: { padding: '4px 10px', fontSize: 13, iconSize: 14, gap: 4 },
    large: { padding: '6px 14px', fontSize: 15, iconSize: 18, gap: 6 },
}

export function TagDisplay({ tagId, size = 'medium', showIcon = true, onClick }: TagDisplayProps) {
    const tag = getTagById(tagId)

    if (!tag) {
        return null
    }

    const style = RARITY_STYLES[tag.rarity]
    const dimensions = SIZES[size]

    return (
        <span
            onClick={onClick}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: dimensions.gap,
                padding: dimensions.padding,
                borderRadius: '6px',
                background: style.bg,
                border: `1px solid ${style.border}`,
                boxShadow: style.glow,
                fontSize: dimensions.fontSize,
                fontWeight: 600,
                color: tag.color,
                cursor: onClick ? 'pointer' : 'default',
                transition: 'all 0.2s ease',
                userSelect: 'none',
            }}
            onMouseEnter={(e) => {
                if (onClick) {
                    e.currentTarget.style.transform = 'scale(1.05)'
                }
            }}
            onMouseLeave={(e) => {
                if (onClick) {
                    e.currentTarget.style.transform = 'scale(1)'
                }
            }}
        >
            {showIcon && (
                <span style={{ fontSize: dimensions.iconSize }}>{tag.icon}</span>
            )}
            <span>{tag.name}</span>
        </span>
    )
}

// Multiple tags display
interface TagListProps {
    tagIds: string[]
    maxDisplay?: number
    size?: 'small' | 'medium' | 'large'
    onTagClick?: (tagId: string) => void
}

export function TagList({ tagIds, maxDisplay = 5, size = 'small', onTagClick }: TagListProps) {
    const displayTags = tagIds.slice(0, maxDisplay)
    const remaining = tagIds.length - maxDisplay

    return (
        <div
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                alignItems: 'center',
            }}
        >
            {displayTags.map(tagId => (
                <TagDisplay
                    key={tagId}
                    tagId={tagId}
                    size={size}
                    onClick={onTagClick ? () => onTagClick(tagId) : undefined}
                />
            ))}

            {remaining > 0 && (
                <span
                    style={{
                        fontSize: SIZES[size].fontSize,
                        color: 'rgba(255,255,255,0.5)',
                        fontWeight: 500,
                    }}
                >
                    +{remaining} more
                </span>
            )}
        </div>
    )
}

// Featured tag (larger, more prominent)
interface FeaturedTagProps {
    tagId: string
    onClick?: () => void
}

export function FeaturedTag({ tagId, onClick }: FeaturedTagProps) {
    const tag = getTagById(tagId)

    if (!tag) {
        return null
    }

    const style = RARITY_STYLES[tag.rarity]

    return (
        <div
            onClick={onClick}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                background: `linear-gradient(135deg, ${style.bg}, transparent)`,
                border: `2px solid ${tag.color}`,
                boxShadow: `0 0 20px ${tag.color}40`,
                cursor: onClick ? 'pointer' : 'default',
            }}
        >
            <span style={{ fontSize: '24px' }}>{tag.icon}</span>
            <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: tag.color }}>
                    {tag.name}
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>
                    {tag.description}
                </div>
            </div>
        </div>
    )
}
