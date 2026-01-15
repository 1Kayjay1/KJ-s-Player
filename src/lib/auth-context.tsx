'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  EmailAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendEmailVerification,
  sendPasswordResetEmail,
  updatePassword,
  reauthenticateWithCredential,
  browserLocalPersistence,
  setPersistence,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './firebase'
import { UserProfile } from '@/types'
import { initializeGamificationProfile } from './gamification'

interface AuthContextType {
  user: User | null
  userProfile: UserProfile | null
  loading: boolean
  isFirebaseConfigured: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, username: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Check if Firebase is configured
const isFirebaseConfigured = Boolean(auth && db)

// Helper to detect if running in standalone PWA mode or mobile
const isStandaloneOrMobile = (): boolean => {
  if (typeof window === 'undefined') return false
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
  const isIOSStandalone = (window.navigator as any).standalone === true
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  return isStandalone || isIOSStandalone || isMobile
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch user profile from Firestore
  const fetchUserProfile = async (uid: string) => {
    if (!db) return
    const docRef = doc(db, 'users', uid)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      const data = docSnap.data() as UserProfile

      // Auto-promote specific user to dev
      if (data.email === 'kjforbers003@gmail.com' && data.role !== 'dev') {
        await setDoc(docRef, { role: 'dev' }, { merge: true })
        data.role = 'dev'
      }

      setUserProfile(data)
    }
  }

  useEffect(() => {
    // If Firebase is not configured, just set loading to false
    if (!auth) {
      setLoading(false)
      return
    }

    // Set persistence to local for better mobile support
    setPersistence(auth!, browserLocalPersistence).catch(console.error)

    // Handle redirect result for Google Sign-In (when returning from redirect)
    // Only check if we previously started a redirect (prevents unnecessary calls)
    const handleRedirectResult = async () => {
      const pendingRedirect = typeof window !== 'undefined' && sessionStorage.getItem('auth_redirect_pending')
      if (!pendingRedirect) return // Skip if we didn't initiate a redirect

      try {
        sessionStorage.removeItem('auth_redirect_pending')
        const result = await getRedirectResult(auth!)
        if (result?.user && db) {
          // Check if user profile exists
          const docRef = doc(db, 'users', result.user.uid)
          const docSnap = await getDoc(docRef)

          if (!docSnap.exists()) {
            // Create profile for new Google users
            const username = result.user.email?.split('@')[0] || `user${Date.now()}`
            const profile: UserProfile = {
              uid: result.user.uid,
              email: result.user.email!,
              username,
              displayName: result.user.displayName || username,
              photoURL: result.user.photoURL || undefined,
              accentColor: '#e50914',
              createdAt: new Date(),
              myList: [],
              watchHistory: [],
              groups: [],
              role: result.user.email === 'kjforbers003@gmail.com' ? 'dev' : 'user',
            }
            await setDoc(docRef, {
              ...profile,
              createdAt: serverTimestamp(),
            })
            await initializeGamificationProfile(result.user.uid)
          } else {
            await initializeGamificationProfile(result.user.uid)
          }
        }
      } catch (error) {
        console.error('Error handling redirect result:', error)
      }
    }
    handleRedirectResult()

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user)
      if (user) {
        await fetchUserProfile(user.uid)
      } else {
        setUserProfile(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])


  const signIn = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase is not configured')
    const result = await signInWithEmailAndPassword(auth, email, password)
    if (!result.user.emailVerified) {
      await signOut(auth)
      throw new Error('Please verify your email before signing in.')
    }
  }

  const signUp = async (email: string, password: string, username: string) => {
    if (!auth || !db) throw new Error('Firebase is not configured')
    const result = await createUserWithEmailAndPassword(auth, email, password)

    // Create user profile in Firestore
    const profile: UserProfile = {
      uid: result.user.uid,
      email: result.user.email!,
      username,
      displayName: username,
      accentColor: '#e50914',
      createdAt: new Date(),
      myList: [],
      watchHistory: [],
      groups: [],
      role: email === 'kjforbers003@gmail.com' ? 'dev' : 'user',
    }
    await setDoc(doc(db, 'users', result.user.uid), {
      ...profile,
      createdAt: serverTimestamp(),
    })

    // Initialize gamification profile for leaderboard
    await initializeGamificationProfile(result.user.uid)

    // Send verification email
    await sendEmailVerification(result.user)
    await signOut(auth)
  }

  const signInWithGoogle = async () => {
    if (!auth || !db) throw new Error('Firebase is not configured')
    const provider = new GoogleAuthProvider()

    // Use redirect for PWA/mobile (popups are blocked), popup for desktop
    if (isStandaloneOrMobile()) {
      // Set flag so we know to check redirect result when returning
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('auth_redirect_pending', 'true')
      }
      // For standalone PWA and mobile, use redirect flow
      // Profile creation is handled in the useEffect when redirect returns
      await signInWithRedirect(auth, provider)
      return // Function returns here, auth continues after redirect
    }

    // Desktop: use popup flow with try-catch to prevent browser issues
    const result = await signInWithPopup(auth, provider)

    // Check if user profile exists
    const docRef = doc(db, 'users', result.user.uid)
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) {
      // Create profile for new Google users
      const username = result.user.email?.split('@')[0] || `user${Date.now()}`
      const profile: UserProfile = {
        uid: result.user.uid,
        email: result.user.email!,
        username,
        displayName: result.user.displayName || username,
        photoURL: result.user.photoURL || undefined,
        accentColor: '#e50914',
        createdAt: new Date(),
        myList: [],
        watchHistory: [],
        groups: [],
        role: result.user.email === 'kjforbers003@gmail.com' ? 'dev' : 'user',
      }
      await setDoc(docRef, {
        ...profile,
        createdAt: serverTimestamp(),
      })
      // Initialize gamification profile for leaderboard
      await initializeGamificationProfile(result.user.uid)
      setUserProfile(profile)
    } else {
      // Ensure existing users also have gamification profiles
      await initializeGamificationProfile(result.user.uid)
      setUserProfile(docSnap.data() as UserProfile)
    }
  }

  const logout = async () => {
    if (!auth) return
    await signOut(auth)
    setUserProfile(null)
  }

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user || !db) return
    const docRef = doc(db, 'users', user.uid)
    await setDoc(docRef, data, { merge: true })
    setUserProfile((prev: UserProfile | null) => prev ? { ...prev, ...data } : null)
  }

  const resetPassword = async (email: string) => {
    if (!auth) throw new Error('Firebase is not configured')
    await sendPasswordResetEmail(auth, email)
  }

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!auth || !user || !user.email) throw new Error('Not authenticated')

    // Re-authenticate user before changing password
    const credential = EmailAuthProvider.credential(user.email, currentPassword)
    await reauthenticateWithCredential(user, credential)

    // Update password
    await updatePassword(user, newPassword)
  }

  return (
    <AuthContext.Provider value={{
      user,
      userProfile,
      loading,
      isFirebaseConfigured,
      signIn,
      signUp,
      signInWithGoogle,
      logout,
      updateUserProfile,
      resetPassword,
      changePassword,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
