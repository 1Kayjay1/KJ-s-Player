'use client'

export default function PrivacyPage() {
    return (
        <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#fff', padding: '80px 24px 48px' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '8px' }}>Privacy Policy</h1>
                <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '32px' }}>Last updated: December 27, 2024</p>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>1. Overview</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                        KJ's Player ("we," "our," or "the Service") is a personal streaming aggregation platform.
                        This Privacy Policy explains how we collect, use, and protect your information when you use our Service.
                    </p>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>2. Information We Collect</h2>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px', color: 'rgba(255,255,255,0.9)' }}>Account Information</h3>
                    <ul style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, paddingLeft: '20px', marginBottom: '16px' }}>
                        <li>Email address (for authentication)</li>
                        <li>Display name and username (optional)</li>
                        <li>Profile preferences (accent color, settings)</li>
                    </ul>

                    <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px', color: 'rgba(255,255,255,0.9)' }}>Usage Data</h3>
                    <ul style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, paddingLeft: '20px' }}>
                        <li>Watch history (movies/shows you've watched)</li>
                        <li>Gamification data (achievements, XP, level progress)</li>
                        <li>Watch party participation</li>
                    </ul>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>3. How We Use Your Information</h2>
                    <ul style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, paddingLeft: '20px' }}>
                        <li>To provide and personalize the Service</li>
                        <li>To track your watch history for "Continue Watching" features</li>
                        <li>To power the gamification system (achievements, levels, tags)</li>
                        <li>To enable watch party functionality</li>
                    </ul>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>4. Data Sharing</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, marginBottom: '12px' }}>
                        <strong style={{ color: '#22c55e' }}>We do not sell, rent, or share your personal data with third parties for marketing purposes.</strong>
                    </p>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                        However, we use the following third-party services which have their own privacy policies:
                    </p>
                    <ul style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, paddingLeft: '20px', marginTop: '12px' }}>
                        <li><strong>Firebase (Google)</strong> - Authentication, database storage, and hosting</li>
                        <li><strong>TMDB (The Movie Database)</strong> - Movie and TV show metadata</li>
                        <li><strong>Third-party video providers</strong> - Embedded video content (see Section 5)</li>
                    </ul>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>5. Third-Party Content Disclaimer</h2>
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
                        <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, marginBottom: '12px' }}>
                            <strong style={{ color: '#ef4444' }}>Important:</strong> KJ's Player aggregates and embeds video content from third-party sources.
                            We do not host, upload, or control this content.
                        </p>
                        <ul style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, paddingLeft: '20px' }}>
                            <li>We are not responsible for the content provided by third-party video sources</li>
                            <li>Third-party embedded players may use their own cookies, tracking, and data collection</li>
                            <li>We have no control over the privacy practices of embedded content providers</li>
                            <li>Users access third-party content at their own discretion and risk</li>
                        </ul>
                    </div>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>6. Cookies and Local Storage</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                        We use browser local storage to:
                    </p>
                    <ul style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, paddingLeft: '20px', marginTop: '12px' }}>
                        <li>Remember your cookie consent preference</li>
                        <li>Store authentication tokens</li>
                        <li>Cache certain preferences for better performance</li>
                    </ul>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>7. Data Security</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                        We implement reasonable security measures to protect your data, including:
                    </p>
                    <ul style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, paddingLeft: '20px', marginTop: '12px' }}>
                        <li>Secure HTTPS connections</li>
                        <li>Firebase security rules for database access</li>
                        <li>No storage of payment information (we don't process payments)</li>
                    </ul>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>8. Your Rights</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                        You can request deletion of your account and associated data by contacting us.
                        Note that some data may be retained in backups for a limited time.
                    </p>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>9. Changes to This Policy</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                        We may update this Privacy Policy from time to time. We will notify users of significant changes
                        through the Service or by other means.
                    </p>
                </section>

                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '12px', color: '#fff' }}>10. Contact</h2>
                    <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.8 }}>
                        For questions about this Privacy Policy or your data, please contact the site administrator.
                    </p>
                </section>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '24px', marginTop: '32px' }}>
                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                        This privacy policy is provided for informational purposes. KJ's Player is a personal project
                        and not a commercial service.
                    </p>
                </div>
            </div>
        </div>
    )
}
