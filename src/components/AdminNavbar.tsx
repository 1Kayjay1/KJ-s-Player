'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

const ADMIN_LINKS = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/gamification', label: 'Gamification', icon: '🎮' },
]

export default function AdminNavbar() {
    const pathname = usePathname()
    const { userProfile } = useAuth()

    return (
        <div style={{
            background: 'linear-gradient(180deg, rgba(139,0,0,0.3) 0%, transparent 100%)',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            padding: '0 24px',
        }}>
            <div style={{
                maxWidth: '1400px',
                margin: '0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: '48px',
            }}>
                {/* Left - Admin Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <Link href="/" style={{
                        color: userProfile?.accentColor || '#e50914',
                        fontWeight: 700,
                        fontSize: '16px',
                        textDecoration: 'none'
                    }}>
                        KJ's Player
                    </Link>
                    <span style={{
                        background: userProfile?.role === 'dev' ? '#dc2626' : '#2563eb',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                    }}>
                        {userProfile?.role === 'dev' ? 'Developer' : 'Admin'} Panel
                    </span>
                </div>

                {/* Center - Nav Links */}
                <nav style={{ display: 'flex', gap: '8px' }}>
                    {ADMIN_LINKS.map(link => {
                        const isActive = pathname === link.href
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '8px 16px',
                                    borderRadius: '6px',
                                    background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                                    color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
                                    textDecoration: 'none',
                                    fontSize: '13px',
                                    fontWeight: isActive ? 600 : 500,
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <span>{link.icon}</span>
                                {link.label}
                            </Link>
                        )
                    })}
                </nav>

                {/* Right - Back to Site */}
                <Link
                    href="/"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: 'rgba(255,255,255,0.6)',
                        textDecoration: 'none',
                        fontSize: '13px',
                        transition: 'color 0.2s ease',
                    }}
                >
                    ← Back to Site
                </Link>
            </div>
        </div>
    )
}
