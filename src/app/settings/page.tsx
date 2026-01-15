'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/lib/auth-context'
import ProtectedRoute from '@/components/ProtectedRoute'
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { getMovieDetails, getTVDetails, discoverMovies, discoverTV, getTrending, MediaItem, getImageUrl } from '@/lib/tmdb'
import { getPersonalizedRecommendations, getRecommendationReason } from '@/lib/recommendations'
import {
  getGamificationProfile,
  getGamificationStats,
  GamificationProfile,
  GamificationStats,
  getAchievementById,
  getTagById,
  getProgressToNextLevel,
  getRankFromLevel,
  ALL_ACHIEVEMENTS
} from '@/lib/gamification'
import { ProfileBadge, TagList, FeaturedTag } from '@/components/gamification'

const ACCENT_COLORS = [
  { name: 'Netflix Red', value: '#e50914' },
  { name: 'Blue', value: '#0066ff' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Green', value: '#10b981' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Yellow', value: '#eab308' },
]

interface WatchHistoryItem {
  id: string
  tmdbId: string
  type: 'movie' | 'tv'
  title?: string
  name?: string
  posterPath?: string
  season?: number
  episode?: number
  lastWatched?: any
}

function SettingsContent() {
  const { user, userProfile, logout, updateUserProfile, changePassword } = useAuth()
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [accentColor, setAccentColor] = useState('#e50914')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [showPasswordSection, setShowPasswordSection] = useState(false)

  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([])
  const [recommendations, setRecommendations] = useState<MediaItem[]>([])
  const [recReason, setRecReason] = useState<string>('')
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [gamificationProfile, setGamificationProfile] = useState<GamificationProfile | null>(null)
  const [gamificationStats, setGamificationStats] = useState<GamificationStats | null>(null)

  useEffect(() => {
    if (userProfile) {
      setUsername(userProfile.username || '')
      setDisplayName(userProfile.displayName || '')
      setAccentColor(userProfile.accentColor || '#e50914')
    }
  }, [userProfile])

  useEffect(() => {
    async function fetchData() {
      if (!user || !db) return

      try {
        // Fetch History
        const historyRef = collection(db, 'users', user.uid, 'watchHistory')
        const q = query(historyRef, orderBy('lastWatched', 'desc'), limit(20))
        const snapshot = await getDocs(q)
        const historyData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WatchHistoryItem))

        // Deduplicate by tmdbId
        const uniqueHistory: WatchHistoryItem[] = []
        const seenIds = new Set()
        for (const item of historyData) {
          if (!seenIds.has(item.tmdbId)) {
            uniqueHistory.push(item)
            seenIds.add(item.tmdbId)
          }
        }
        setWatchHistory(uniqueHistory.slice(0, 10))

        // Fetch Gamification Data
        const gProfile = await getGamificationProfile(user.uid)
        const gStats = await getGamificationStats(user.uid)
        setGamificationProfile(gProfile)
        setGamificationStats(gStats)

        // Fetch Personalized Recommendations using the new algorithm
        const recResult = await getPersonalizedRecommendations(user.uid, 15)
        setRecommendations(recResult.items)
        setRecReason(getRecommendationReason(recResult))
      } catch (error) {
        console.error("Error fetching profile data:", error)
      } finally {
        setLoadingHistory(false)
      }
    }
    fetchData()
  }, [user])

  const handleSave = async () => {
    if (username.length < 3) {
      setMessage('Username must be at least 3 characters')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      await updateUserProfile({ username, displayName, accentColor })
      // Update CSS variable
      document.documentElement.style.setProperty('--accent', accentColor)
      setMessage('Settings saved!')
    } catch (err) {
      setMessage('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d0d18] to-[#0a0a0f] pb-20">
      <header className="bg-black/60 backdrop-blur-xl sticky top-0 z-50 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="text-white hover:text-gray-300 transition flex items-center gap-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <h1 className="text-xl font-bold text-white">Profile</h1>
          <div className="w-16"></div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center gap-6 mb-12">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center text-4xl font-bold text-white shadow-2xl shadow-red-500/20">
            {(displayName || username || 'U')[0].toUpperCase()}
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold text-white mb-1">{displayName || username}</h2>
            <p className="text-gray-400">{user?.email}</p>
            <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4">
              <div className="bg-gray-800 px-4 py-2 rounded-lg text-center">
                <span className="block text-2xl font-bold text-white">{watchHistory.length}</span>
                <span className="text-xs text-gray-400 uppercase tracking-wider">Watched</span>
              </div>
              <div className="bg-gray-800 px-4 py-2 rounded-lg text-center">
                <span className="block text-2xl font-bold text-white">0</span>
                <span className="text-xs text-gray-400 uppercase tracking-wider">List</span>
              </div>
            </div>
          </div>
        </div>

        {/* Gamification Section */}
        {gamificationProfile && (
          <div className="mb-12">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              🏆 Achievements & Progress
            </h3>
            <div className="bg-gray-800/50 rounded-xl p-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-6">
                {/* Level Badge */}
                <div className="flex items-center gap-4">
                  <ProfileBadge
                    level={gamificationProfile.level}
                    totalXp={gamificationProfile.totalXp}
                    rank={gamificationProfile.rank}
                    size="large"
                    showProgress={true}
                  />
                  <div>
                    <div className="text-2xl font-bold text-white">Level {gamificationProfile.level}</div>
                    <div className="text-sm" style={{ color: getRankFromLevel(gamificationProfile.level).color }}>
                      {gamificationProfile.customRank || `${gamificationProfile.rank} Rank`}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {gamificationProfile.totalXp.toLocaleString()} Total XP
                    </div>
                  </div>
                </div>

                {/* XP Progress */}
                <div className="flex-1 w-full md:w-auto">
                  {gamificationProfile.level < 100 && (() => {
                    const progress = getProgressToNextLevel(gamificationProfile.totalXp)
                    return (
                      <div>
                        <div className="flex justify-between text-sm text-gray-400 mb-1">
                          <span>Level {gamificationProfile.level + 1}</span>
                          <span>{progress.current} / {progress.required} XP</span>
                        </div>
                        <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${progress.percentage}%`,
                              background: `linear-gradient(90deg, ${accentColor}, ${getRankFromLevel(gamificationProfile.level).color})`
                            }}
                          />
                        </div>
                      </div>
                    )
                  })()}
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-white">{gamificationProfile.unlockedAchievements.length}</div>
                  <div className="text-xs text-gray-400">Achievements</div>
                </div>
                <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-white">{gamificationProfile.tags.length}</div>
                  <div className="text-xs text-gray-400">Tags</div>
                </div>
                <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-white">{gamificationStats?.currentStreak || 0}</div>
                  <div className="text-xs text-gray-400">Day Streak 🔥</div>
                </div>
                <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold text-white">{gamificationProfile.secretsFound}</div>
                  <div className="text-xs text-gray-400">Secrets Found</div>
                </div>
              </div>

              {/* Featured Tag */}
              {gamificationProfile.featuredTag && (
                <div className="mb-6">
                  <div className="text-sm text-gray-400 mb-2">Featured Tag</div>
                  <FeaturedTag tagId={gamificationProfile.featuredTag} />
                </div>
              )}

              {/* Tags */}
              {gamificationProfile.tags.length > 0 && (
                <div className="mb-6">
                  <div className="text-sm text-gray-400 mb-2">Your Tags</div>
                  <TagList tagIds={gamificationProfile.tags} maxDisplay={8} size="small" />
                </div>
              )}

              {/* Recent Achievements */}
              {gamificationProfile.unlockedAchievements.length > 0 && (
                <div className="mb-4">
                  <div className="text-sm text-gray-400 mb-2">Recent Achievements</div>
                  <div className="flex flex-wrap gap-2">
                    {gamificationProfile.unlockedAchievements.slice(-5).reverse().map(id => {
                      const achievement = getAchievementById(id)
                      if (!achievement) return null
                      return (
                        <div
                          key={id}
                          className="bg-gray-700/50 rounded-lg px-3 py-2 flex items-center gap-2"
                          title={achievement.description}
                        >
                          <span className="text-xl">{achievement.icon}</span>
                          <span className="text-sm text-white">{achievement.name}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* View All Button */}
              <Link
                href="/achievements"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition hover:opacity-80"
                style={{ backgroundColor: accentColor }}
              >
                🏆 View All Achievements
                <span className="text-xs opacity-70">({gamificationProfile.unlockedAchievements.length}/{ALL_ACHIEVEMENTS.length})</span>
              </Link>
            </div>
          </div>
        )}

        {/* Continue Watching */}
        {watchHistory.length > 0 && (
          <div className="mb-12">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Continue Watching
            </h3>
            <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
              {watchHistory.map((item) => (
                <Link
                  key={item.id}
                  href={item.type === 'movie' ? `/watch/movie?id=${item.tmdbId}` : `/watch/tv?id=${item.tmdbId}&s=${item.season}&e=${item.episode}`}
                  className="flex-shrink-0 w-64 group relative"
                >
                  <div className="aspect-video relative rounded-lg overflow-hidden bg-gray-800">
                    {item.posterPath ? (
                      <Image
                        src={getImageUrl(item.posterPath, 'w500')}
                        alt={item.title || 'Unknown'}
                        fill
                        className="object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-500">No Image</div>
                    )}
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="bg-white/20 backdrop-blur p-3 rounded-full">
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                    {item.type === 'tv' && (
                      <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-1 rounded text-xs text-white">
                        S{item.season} E{item.episode}
                      </div>
                    )}
                  </div>
                  <h4 className="text-white mt-2 font-medium truncate">{item.title}</h4>
                  <p className="text-gray-400 text-xs">
                    {item.lastWatched?.seconds ? new Date(item.lastWatched.seconds * 1000).toLocaleDateString() : 'Recently'}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="mb-12">
            <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Recommended for You
            </h3>
            {recReason && (
              <p className="text-sm text-gray-400 mb-4 ml-8">{recReason}</p>
            )}
            <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
              {recommendations.map((item) => (
                <Link
                  key={item.id}
                  href={item.media_type === 'tv' || (!item.media_type && item.name) ? `/tv/view?id=${item.id}` : `/movie?id=${item.id}`}
                  className="flex-shrink-0 w-40 group"
                >
                  <div className="aspect-[2/3] relative rounded-lg overflow-hidden bg-gray-800 mb-2">
                    <Image
                      src={getImageUrl(item.poster_path, 'w500')}
                      alt={item.title || item.name || 'Unknown'}
                      fill
                      className="object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <h4 className="text-white text-sm font-medium truncate">{item.title || item.name}</h4>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Settings Form */}
          <div className="bg-card rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Account Settings</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-accent"
                  minLength={3}
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-3 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              {/* Password Change Section */}
              <div className="pt-4 border-t border-gray-700">
                {/* Check if user signed in with Google (has providerData with google.com) */}
                {user?.providerData?.some(p => p.providerId === 'google.com') ? (
                  <div className="text-sm text-gray-500">
                    <p>You signed in with Google. To change your password:</p>
                    <ol className="list-decimal ml-4 mt-2 space-y-1">
                      <li>Go to the <span className="text-gray-400">Forgot Password</span> page</li>
                      <li>Enter your email to receive a reset link</li>
                      <li>Set a new password from the link</li>
                    </ol>
                    <a href="/forgot-password" className="inline-block mt-3 text-red-500 hover:text-red-400 transition">
                      → Reset Password via Email
                    </a>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => setShowPasswordSection(!showPasswordSection)}
                      className="text-sm text-gray-400 hover:text-white transition flex items-center gap-2"
                    >
                      <svg className={`w-4 h-4 transition-transform ${showPasswordSection ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                      Change Password
                    </button>

                    {showPasswordSection && (
                      <div className="mt-4 space-y-3">
                        <input
                          type="password"
                          placeholder="Current Password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full px-4 py-3 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                        <input
                          type="password"
                          placeholder="New Password (min 6 characters)"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-4 py-3 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-accent"
                        />
                        <input
                          type="password"
                          placeholder="Confirm New Password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-4 py-3 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-accent"
                        />

                        {passwordMessage && (
                          <div className={`px-4 py-3 rounded text-sm ${passwordMessage.includes('success') ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                            {passwordMessage}
                          </div>
                        )}

                        <button
                          onClick={async () => {
                            if (newPassword.length < 6) {
                              setPasswordMessage('Password must be at least 6 characters')
                              return
                            }
                            if (newPassword !== confirmPassword) {
                              setPasswordMessage('Passwords do not match')
                              return
                            }
                            setChangingPassword(true)
                            setPasswordMessage('')
                            try {
                              await changePassword(currentPassword, newPassword)
                              setPasswordMessage('Password changed successfully!')
                              setCurrentPassword('')
                              setNewPassword('')
                              setConfirmPassword('')
                              setShowPasswordSection(false)
                            } catch (err: any) {
                              const errorCode = err.code || ''
                              if (errorCode === 'auth/wrong-password' || errorCode === 'auth/invalid-credential') {
                                setPasswordMessage('Current password is incorrect')
                              } else if (errorCode === 'auth/weak-password') {
                                setPasswordMessage('New password is too weak (min 6 characters)')
                              } else if (errorCode === 'auth/requires-recent-login') {
                                setPasswordMessage('Please log out and log back in, then try again')
                              } else {
                                setPasswordMessage(err.message || 'Failed to change password')
                              }
                            } finally {
                              setChangingPassword(false)
                            }
                          }}
                          disabled={changingPassword || !currentPassword || !newPassword || !confirmPassword}
                          className="w-full py-3 rounded bg-gray-600 hover:bg-gray-500 text-white font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {changingPassword ? 'Changing...' : 'Update Password'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Theme Settings */}
          <div className="bg-card rounded-lg p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Appearance</h2>
            <p className="text-gray-400 text-sm mb-4">Choose your accent color</p>

            <div className="grid grid-cols-4 gap-3 mb-8">
              {ACCENT_COLORS.map((color) => (
                <button
                  key={color.value}
                  onClick={() => setAccentColor(color.value)}
                  className={`aspect-square rounded-lg transition-transform hover:scale-105 ${accentColor === color.value ? 'ring-2 ring-white ring-offset-2 ring-offset-background' : ''
                    }`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>

            {message && (
              <div className={`mb-4 px-4 py-3 rounded ${message.includes('saved') ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                }`}>
                {message}
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition disabled:opacity-50 mb-4 shadow-lg shadow-red-600/20"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              onClick={handleLogout}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <SettingsContent />
    </ProtectedRoute>
  )
}
