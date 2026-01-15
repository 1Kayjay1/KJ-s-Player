// User types
export interface User {
  userId: string
  email: string
  displayName: string
  photoURL: string | null
  username: string
  createdAt: Date
  lastActive: Date
  settings?: UserSettings
}

export interface UserProfile {
  uid: string
  email: string
  username: string
  displayName: string
  photoURL?: string
  accentColor: string
  createdAt: Date
  myList: string[]
  watchHistory: string[]
  groups: string[]
  role?: 'user' | 'admin' | 'dev'
}

export interface UserSettings {
  accentColor: string
}

// Group types
export interface Group {
  groupId: string
  name: string
  description: string | null
  createdBy: string
  createdAt: Date
  inviteCode: string
  memberCount: number
  settings: GroupSettings
}

export interface GroupSettings {
  sharePersonalHistory: boolean
}

export interface GroupMember {
  userId: string
  displayName: string
  photoURL: string | null
  role: 'owner' | 'admin' | 'member'
  joinedAt: Date
  lastViewed: Date
}

// Watch history types
export interface WatchHistory {
  historyId: string
  userId: string
  groupId: string | null
  contentType: 'movie' | 'tv'
  tmdbId: string
  title: string
  posterUrl: string
  season: number | null
  episode: number | null
  progress: number
  currentTime: number
  duration: number
  lastWatched: Date
  completed: boolean
  roomId: string | null
}

// Room types
export interface Room {
  roomId: string
  name: string
  groupId: string | null
  createdBy: string
  createdAt: Date
  status: 'voting' | 'watching' | 'ended'
  votingEndsAt: Date | null
  selectedContent: SelectedContent | null
  playbackState: PlaybackState | null
  participantCount: number
  maxParticipants: number
  hostOnlyControl: boolean
}

export interface SelectedContent {
  contentType: 'movie' | 'tv'
  tmdbId: string
  title: string
  posterUrl: string
  season: number | null
  episode: number | null
}

export interface PlaybackState {
  currentTime: number
  isPlaying: boolean
  lastUpdatedBy: string
  lastUpdatedAt: Date
}

export interface RoomParticipant {
  userId: string
  displayName: string
  photoURL: string | null
  joinedAt: Date
  lastSeen: Date
  isActive: boolean
}

export interface RoomVote {
  voteId: string
  userId: string
  contentType: 'movie' | 'tv'
  tmdbId: string
  title: string
  posterUrl: string
  season: number | null
  episode: number | null
  votedAt: Date
}
