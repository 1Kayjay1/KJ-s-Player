'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const [loading, setLoading] = useState(false)
    const { resetPassword } = useAuth()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await resetPassword(email)
            setSuccess(true)
        } catch (err: any) {
            // Firebase error messages
            if (err.code === 'auth/user-not-found') {
                setError('No account found with this email address.')
            } else if (err.code === 'auth/invalid-email') {
                setError('Please enter a valid email address.')
            } else {
                setError(err.message || 'Failed to send reset email. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] px-4 relative overflow-hidden">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-green-900/20 to-transparent rounded-full blur-3xl"></div>
                </div>

                <div className="w-full max-w-md relative z-10">
                    <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-8 md:p-12 text-center border border-white/10 shadow-2xl">
                        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-3">Check your email</h2>
                        <p className="text-gray-400 mb-4">
                            We've sent a password reset link to{' '}
                            <span className="text-white font-medium">{email}</span>.
                            Click the link in the email to reset your password.
                        </p>
                        <p className="text-yellow-500/80 text-sm mb-8 flex items-center justify-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Don't see it? Check your spam/junk folder!
                        </p>
                        <Link
                            href="/login"
                            className="inline-block px-8 py-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-lg transition-all hover:scale-[1.02] shadow-lg shadow-red-600/20"
                        >
                            Back to Sign In
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] px-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-red-900/20 to-transparent rounded-full blur-3xl"></div>
                <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-red-900/10 to-transparent rounded-full blur-3xl"></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Card with glassmorphism */}
                <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-8 md:p-12 border border-white/10 shadow-2xl">
                    {/* Logo */}
                    <div className="flex justify-center mb-8">
                        <img src="/icons/logo.png" alt="KJ's Player" className="h-14 w-auto drop-shadow-lg" />
                    </div>

                    <h1 className="text-3xl font-bold text-white mb-2 text-center">Reset Password</h1>
                    <p className="text-gray-400 text-center mb-8">Enter your email and we'll send you a reset link</p>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="relative">
                            <input
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-600/20"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Sending...
                                </span>
                            ) : 'Send Reset Link'}
                        </button>
                    </form>

                    <p className="mt-8 text-gray-400 text-center">
                        Remember your password?{' '}
                        <Link href="/login" className="text-red-500 hover:text-red-400 font-medium transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>

                {/* Footer Links */}
                <div className="mt-8 text-center text-sm text-gray-600">
                    <Link href="/privacy" className="hover:text-gray-400 transition-colors">Privacy Policy</Link>
                    <span className="mx-2">•</span>
                    <Link href="/" className="hover:text-gray-400 transition-colors">Back to Home</Link>
                </div>
            </div>
        </div>
    )
}
