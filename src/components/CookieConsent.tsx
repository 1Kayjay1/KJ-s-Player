'use client'

import { useState, useEffect } from 'react'

const COOKIE_NAME = 'kj_player_consent'

export default function CookieConsent() {
    const [show, setShow] = useState(false)

    useEffect(() => {
        // Check if consent was already given
        const consent = localStorage.getItem(COOKIE_NAME)
        if (!consent) {
            // Small delay to prevent flash
            setTimeout(() => setShow(true), 1000)
        }
    }, [])

    const handleAccept = () => {
        localStorage.setItem(COOKIE_NAME, 'accepted')
        setShow(false)
    }

    const handleDecline = () => {
        localStorage.setItem(COOKIE_NAME, 'declined')
        setShow(false)
    }

    if (!show) return null

    return (
        <div style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.95) 20%)',
            padding: '32px 24px 24px',
        }}>
            <div style={{
                maxWidth: '900px',
                margin: '0 auto',
                background: 'rgba(30,30,35,0.98)',
                borderRadius: '16px',
                padding: '24px',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 -10px 40px rgba(0,0,0,0.5)',
            }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                    <span style={{ fontSize: '32px' }}>🍪</span>
                    <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
                            We Value Your Privacy
                        </h3>
                        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, marginBottom: '12px' }}>
                            KJ's Player uses cookies and local storage to enhance your experience.
                            <strong style={{ color: '#fff' }}> We do not sell or share your personal data with third parties.</strong>
                        </p>
                        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, marginBottom: '16px' }}>
                            However, our service relies on third-party providers that may collect data according to their own policies:
                        </p>
                        <ul style={{
                            fontSize: '12px',
                            color: 'rgba(255,255,255,0.5)',
                            marginBottom: '16px',
                            paddingLeft: '20px',
                            lineHeight: 1.8
                        }}>
                            <li><strong style={{ color: 'rgba(255,255,255,0.7)' }}>Firebase/Google</strong> - Authentication and data storage</li>
                            <li><strong style={{ color: 'rgba(255,255,255,0.7)' }}>TMDB</strong> - Movie and TV show metadata</li>
                            <li><strong style={{ color: 'rgba(255,255,255,0.7)' }}>Video Providers</strong> - Third-party embedded content may use their own tracking</li>
                        </ul>
                        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginBottom: '16px' }}>
                            By using this service, you acknowledge that embedded video content is provided by
                            third-party sources over which we have no control. We are not responsible for the
                            content, privacy practices, or data collection of these external services.
                        </p>

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <button
                                onClick={handleAccept}
                                style={{
                                    padding: '12px 32px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: '#22c55e',
                                    color: '#fff',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'opacity 0.2s'
                                }}
                            >
                                Accept All
                            </button>
                            <button
                                onClick={handleDecline}
                                style={{
                                    padding: '12px 32px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    background: 'transparent',
                                    color: 'rgba(255,255,255,0.7)',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                Essential Only
                            </button>
                            <a
                                href="/privacy"
                                style={{
                                    padding: '12px 20px',
                                    color: 'rgba(255,255,255,0.5)',
                                    fontSize: '13px',
                                    textDecoration: 'underline',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                            >
                                Privacy Policy
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
