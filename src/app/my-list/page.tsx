'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from '@/lib/auth-context'
import Navbar from '@/components/Navbar'
import ContentCard from '@/components/ContentCard'
import ProtectedRoute from '@/components/ProtectedRoute'

interface ListItem {
  id: string
  type: 'movie' | 'tv'
  tmdbId: string
  title: string
  posterPath: string | null
  addedAt: Date
}

function MyListContent() {
  const { user } = useAuth()
  const [items, setItems] = useState<ListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchList() {
      if (!user) return
      try {
        const listRef = collection(db, 'users', user.uid, 'myList')
        const q = query(listRef, orderBy('addedAt', 'desc'))
        const snapshot = await getDocs(q)
        const listItems = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as ListItem[]
        setItems(listItems)
      } catch (error) {
        console.error('Failed to fetch list:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchList()
  }, [user])

  return (
    <main className="min-h-screen bg-background pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">My List</h1>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {items.map((item) => (
              <ContentCard
                key={item.id}
                id={parseInt(item.tmdbId)}
                title={item.title}
                posterPath={item.posterPath}
                type={item.type}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">Your list is empty</p>
            <p className="text-gray-500 text-sm">Add movies and TV shows to your list to watch later</p>
          </div>
        )}
      </div>
    </main>
  )
}

export default function MyListPage() {
  return (
    <ProtectedRoute>
      <MyListContent />
    </ProtectedRoute>
  )
}
