export type Page = 'quests' | 'gallery' | 'art' | 'music' | 'shop'
export type Tab = 'incoming' | 'sent' | 'review' | 'done'
export type QuestStatus = 'pending' | 'review' | 'completed'
export type VerifyType = 'review' | 'instant'
export type QuestType = 'normal' | 'photo'
export type QuestMode = 'solo' | 'couple'

export type User = {
  id: number
  name: string
  stars: number
  createdAt: string
}

export type RewardRedemption = {
  id: number
  userId: number
  reward: string
  cost: number
  createdAt: string
}

export type Artwork = {
  id: number
  title: string
  description: string | null
  imageUrl: string
  userId: number
  createdAt: string
}

export type Song = {
  id: number
  title: string
  artist: string
  url: string
  coverUrl: string | null
  message: string | null
  userId: number
  createdAt: string
}

export type Quest = {
  id: number
  title: string
  description: string | null
  icon: string
  questType: QuestType
  questMode: QuestMode
  senderCompleted: boolean
  receiverCompleted: boolean
  photoUrl: string | null
  photoSubmittedAt: string | null
  senderPhotoUrl: string | null
  senderPhotoSubmittedAt: string | null
  senderPhotoReason: string | null
  receiverPhotoUrl: string | null
  receiverPhotoSubmittedAt: string | null
  receiverPhotoReason: string | null
  requirePhotoReason: boolean
  photoReason: string | null
  due: string
  points: number
  verifyType: VerifyType
  status: QuestStatus
  senderId: number
  receiverId: number
  createdAt: string
}

export type GalleryPhoto = {
  url: string
  submittedAt: string
  userId: number
  reason: string | null
}

export type GalleryItem = {
  quest: Quest
  photos: GalleryPhoto[]
  sortDate: string
}
