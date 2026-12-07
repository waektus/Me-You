import type { Quest, Song } from '../types'

export const REWARD_COST = 30

export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN?.replace(/\/$/, '') || 'http://localhost:3001'

export const API = `${API_ORIGIN}/api`
export const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? ''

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

export function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function getPhotoUrl(url: string) {
  if (/^https?:\/\//i.test(url) || url.startsWith('/')) {
    return url
  }
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`
}

export function getDayKey(dateString: string) {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '0000-00-00'
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const y = parts.find((p) => p.type === 'year')?.value ?? '0000'
  const m = parts.find((p) => p.type === 'month')?.value ?? '00'
  const d = parts.find((p) => p.type === 'day')?.value ?? '00'
  return `${y}-${m}-${d}`
}

export function formatThaiDate(dateString: string) {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString
  return new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatThaiDateTime(dateString: string) {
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

export function formatDayHeader(dayKey: string) {
  const date = new Date(`${dayKey}T12:00:00+07:00`)
  if (Number.isNaN(date.getTime())) return dayKey
  return new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function getYouTubeCoverFromUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl)
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()
    let id: string | null = null
    if (host === 'youtu.be') {
      id = parsed.pathname.split('/').filter(Boolean)[0] ?? null
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com'
    ) {
      if (parsed.pathname === '/watch') {
        id = parsed.searchParams.get('v')
      } else if (
        parsed.pathname.startsWith('/shorts/') ||
        parsed.pathname.startsWith('/embed/')
      ) {
        id = parsed.pathname.split('/')[2] ?? null
      }
    }
    return id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null
  } catch {
    return null
  }
}

export function getSongCover(song: Song): string | null {
  return getYouTubeCoverFromUrl(song.url) ?? song.coverUrl
}

export function hasCompletedCoupleQuest(quest: Quest, userId: number | null) {
  if (userId === null || quest.questMode !== 'couple') return false
  if (quest.senderId === userId) return quest.senderCompleted
  if (quest.receiverId === userId) return quest.receiverCompleted
  return false
}

export function getTomorrowDateString() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}
