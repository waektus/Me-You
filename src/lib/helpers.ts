import type { Quest, Song } from '../types'

export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN?.replace(/\/$/, '') ||
  'http://localhost:3001'

export const API = `${API_ORIGIN}/api`
export const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? ''
export const REWARD_COST = 30

export const PRESET_ICONS = [
  '🎯',
  '⭐',
  '🌙',
  '❤️',
  '✨',
  '📖',
  '🎮',
  '🍜',
  '💧',
  '🚶',
  '💪',
  '🎵',
  '📷',
  '📸',
  '🌄',
  '🌅',
  '🌌',
  '🌿',
  '🌸',
]

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i)
  }

  return outputArray
}

export function getPhotoUrl(url: string): string {
  if (/^https?:\/\//i.test(url) || url.startsWith('/') || url.startsWith('blob:')) {
    return url
  }
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`
}

export function getDayKey(dateString: string): string {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return 'ไม่ระบุวันที่'

  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function formatThaiDate(dateString: string): string {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString

  return new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatThaiDateTime(dateString: string): string {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString

  return new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function getTomorrowDateString(): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow.toISOString().split('T')[0]
}

export function hasCompletedCoupleQuest(
  quest: Quest,
  userId: number | null,
): boolean {
  if (userId === null || quest.questMode !== 'couple') return false
  if (quest.senderId === userId) return quest.senderCompleted
  if (quest.receiverId === userId) return quest.receiverCompleted
  return false
}

export function getYouTubeCoverFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()
    let id: string | null = null

    if (host === 'youtu.be') {
      id = parsed.pathname.slice(1).split('/')[0] || null
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com'
    ) {
      if (parsed.searchParams.get('v')) {
        id = parsed.searchParams.get('v')
      } else {
        const match = parsed.pathname.match(/^\/(?:shorts|embed)\/([^/?#]+)/)
        id = match?.[1] ?? null
      }
    }

    return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null
  } catch {
    return null
  }
}

export function getSongCover(song: Song): string | null {
  return getYouTubeCoverFromUrl(song.url) || song.coverUrl || null
}
