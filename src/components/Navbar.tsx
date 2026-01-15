'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function Navbar() {
  const { user, userProfile } = useAuth()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
      setMenuOpen(false)
    }
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${scrolled || menuOpen ? 'bg-background' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}>
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4 md:gap-8">
          <Link href="/" className="flex items-center gap-2">
            <img src="/icons/logo.png" alt="KJ's Player" className="h-8 w-auto" />
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-white hover:text-gray-300 transition text-sm">Home</Link>
            <Link href="/movies" className="text-gray-300 hover:text-white transition text-sm">Movies</Link>
            <Link href="/tv" className="text-gray-300 hover:text-white transition text-sm">TV Shows</Link>
            <Link href="/my-list" className="text-gray-300 hover:text-white transition text-sm">My List</Link>
            <Link href="/achievements" className="text-gray-300 hover:text-white transition text-sm flex items-center gap-1">
              <span>🏆</span> Achievements
            </Link>
            <Link href="/leaderboard" className="text-gray-300 hover:text-white transition text-sm flex items-center gap-1">
              <span>📊</span> Leaderboard
            </Link>
            <Link href="/friends" className="text-gray-300 hover:text-white transition text-sm flex items-center gap-1">
              <span>👥</span> Friends
            </Link>
            <Link href="/parties" className="text-gray-300 hover:text-white transition text-sm flex items-center gap-1">
              <span>🎉</span> Parties
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {searchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="bg-black/80 border border-white text-white px-3 py-1 text-sm rounded-l focus:outline-none w-32 md:w-64"
                autoFocus
              />
              <button type="submit" className="bg-white/20 border border-l-0 border-white px-3 py-1 rounded-r">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              <button type="button" onClick={() => setSearchOpen(false)} className="ml-2 text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </form>
          ) : (
            <button onClick={() => setSearchOpen(true)} className="text-white hover:text-gray-300 transition p-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          )}

          {user ? (
            <Link href="/settings" className="hidden md:flex items-center gap-2">
              <div
                className="w-8 h-8 rounded bg-gray-700 flex items-center justify-center text-sm font-bold text-white"
                style={{ backgroundColor: userProfile?.accentColor || '#e50914' }}
              >
                {(userProfile?.displayName || userProfile?.username || 'U')[0].toUpperCase()}
              </div>
            </Link>
          ) : (
            <Link href="/login" className="hidden md:block text-white hover:text-gray-300 transition text-sm">
              Sign In
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-white p-2 hover:bg-white/10 rounded-lg transition"
          >
            {menuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden bg-background border-t border-white/10 animate-in slide-in-from-top duration-200">
          <div className="flex flex-col p-4 gap-4">
            <Link href="/" onClick={() => setMenuOpen(false)} className="text-white text-lg font-medium">Home</Link>
            <Link href="/movies" onClick={() => setMenuOpen(false)} className="text-gray-300 text-lg">Movies</Link>
            <Link href="/tv" onClick={() => setMenuOpen(false)} className="text-gray-300 text-lg">TV Shows</Link>
            <Link href="/my-list" onClick={() => setMenuOpen(false)} className="text-gray-300 text-lg">My List</Link>
            <Link href="/achievements" onClick={() => setMenuOpen(false)} className="text-gray-300 text-lg flex items-center gap-2">
              <span>🏆</span> Achievements
            </Link>
            <Link href="/leaderboard" onClick={() => setMenuOpen(false)} className="text-gray-300 text-lg flex items-center gap-2">
              <span>📊</span> Leaderboard
            </Link>
            <Link href="/friends" onClick={() => setMenuOpen(false)} className="text-gray-300 text-lg flex items-center gap-2">
              <span>👥</span> Friends
            </Link>
            <Link href="/parties" onClick={() => setMenuOpen(false)} className="text-gray-300 text-lg flex items-center gap-2">
              <span>🎉</span> Parties
            </Link>
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              {user ? (
                <Link href="/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded bg-gray-700 flex items-center justify-center text-lg font-bold text-white"
                    style={{ backgroundColor: userProfile?.accentColor || '#e50914' }}
                  >
                    {(userProfile?.displayName || userProfile?.username || 'U')[0].toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-white font-medium">{userProfile?.displayName || userProfile?.username}</span>
                    <span className="text-gray-500 text-sm">Settings</span>
                  </div>
                </Link>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)} className="text-white text-lg font-medium">
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
