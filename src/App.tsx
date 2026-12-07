import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import './styles/tokens.css'
import './styles/editorial.css'

import { ArchiveChapter } from './components/ArchiveChapter'
import { AtelierChapter } from './components/AtelierChapter'
import {
  ArtUploadModal,
  CreateQuestModal,
  PhotoSubmitModal,
  RewardRedeemModal,
  SongShareModal,
} from './components/Modals'
import { Navbar } from './components/Navbar'
import { QuestsChapter } from './components/QuestsChapter'
import { SoundChapter } from './components/SoundChapter'
import { VaultChapter } from './components/VaultChapter'
import {
  DEMO_ARTWORKS,
  DEMO_QUESTS,
  DEMO_REWARDS,
  DEMO_SONGS,
  DEMO_USERS,
} from './data/demoData'
import {
  API,
  getTomorrowDateString,
  REWARD_COST,
  urlBase64ToUint8Array,
  VAPID_PUBLIC_KEY,
} from './lib/helpers'
import type {
  Artwork,
  Page,
  Quest,
  QuestMode,
  QuestType,
  RewardRedemption,
  Song,
  Tab,
  User,
  VerifyType,
} from './types'

const STAR_ANGLES = [0, 40, 80, 120, 160, 200, 240, 280, 320]

export default function App() {
  const [page, setPage] = useState<Page>('quests')
  const [users, setUsers] = useState<User[]>([])
  const [quests, setQuests] = useState<Quest[]>([])
  const [rewards, setRewards] = useState<RewardRedemption[]>([])
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [songs, setSongs] = useState<Song[]>([])

  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [tab, setTab] = useState<Tab>('incoming')
  const [isDemoMode, setIsDemoMode] = useState(false)

  // Feedback & UI state
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isServerWaking, setIsServerWaking] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [switchMessage, setSwitchMessage] = useState('')
  const [starBurstId, setStarBurstId] = useState(0)
  const [uploadingQuestId, setUploadingQuestId] = useState<number | null>(null)

  const toastTimerRef = useRef<number | null>(null)
  const switchTimerRef = useRef<number | null>(null)

  // Notifications
  const [enablingNotifications, setEnablingNotifications] = useState(false)
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermission>(() =>
      typeof Notification === 'undefined' ? 'default' : Notification.permission,
    )

  // Create Quest Modal
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('🎯')
  const [customIconOpen, setCustomIconOpen] = useState(false)
  const [questType, setQuestType] = useState<QuestType>('normal')
  const [questMode, setQuestMode] = useState<QuestMode>('solo')
  const [requirePhotoReason, setRequirePhotoReason] = useState(false)
  const [due, setDue] = useState(getTomorrowDateString)
  const [points, setPoints] = useState(1)
  const [verifyType, setVerifyType] = useState<VerifyType>('review')

  // Photo Submit Modal
  const [photoQuest, setPhotoQuest] = useState<Quest | null>(null)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoReason, setPhotoReason] = useState('')
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')

  // Reward Modal
  const [rewardModalOpen, setRewardModalOpen] = useState(false)
  const [rewardText, setRewardText] = useState('')
  const [redeeming, setRedeeming] = useState(false)

  // Art Modal
  const [artModalOpen, setArtModalOpen] = useState(false)
  const [artTitle, setArtTitle] = useState('')
  const [artDescription, setArtDescription] = useState('')
  const [artFile, setArtFile] = useState<File | null>(null)
  const [artPreviewUrl, setArtPreviewUrl] = useState('')
  const [savingArtwork, setSavingArtwork] = useState(false)

  // Song Modal
  const [songModalOpen, setSongModalOpen] = useState(false)
  const [songTitle, setSongTitle] = useState('')
  const [songArtist, setSongArtist] = useState('')
  const [songUrl, setSongUrl] = useState('')
  const [songCoverPreview, setSongCoverPreview] = useState('')
  const [songMessage, setSongMessage] = useState('')
  const [savingSong, setSavingSong] = useState(false)

  const currentUser = users.find((user) => user.id === currentUserId)
  const otherUser = users.find((user) => user.id !== currentUserId)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('')
    }, 2400)
  }, [])

  const playStarBurst = useCallback(() => {
    setStarBurstId((id) => id + 1)
  }, [])

  const getUserName = useCallback(
    (id: number) => users.find((user) => user.id === id)?.name ?? 'ไม่ทราบชื่อ',
    [users],
  )

  const activateDemoData = useCallback(() => {
    setIsDemoMode(true)
    setUsers(DEMO_USERS)
    setQuests(DEMO_QUESTS)
    setRewards(DEMO_REWARDS)
    setArtworks(DEMO_ARTWORKS)
    setSongs(DEMO_SONGS)
    setCurrentUserId((prev) => prev ?? DEMO_USERS[0].id)
  }, [])

  const loadData = useCallback(async () => {
    const forceDemo =
      new URLSearchParams(window.location.search).get('demo') === '1'
    if (forceDemo) {
      activateDemoData()
      return
    }

    try {
      const [
        usersResponse,
        questsResponse,
        rewardsResponse,
        artworksResponse,
        songsResponse,
      ] = await Promise.all([
        fetch(`${API}/users`),
        fetch(`${API}/quests`),
        fetch(`${API}/rewards`),
        fetch(`${API}/artworks`),
        fetch(`${API}/songs`),
      ])

      if (
        !usersResponse.ok ||
        !questsResponse.ok ||
        !rewardsResponse.ok ||
        !artworksResponse.ok ||
        !songsResponse.ok
      ) {
        throw new Error('โหลดข้อมูลไม่สำเร็จ')
      }

      const [
        usersData,
        questsData,
        rewardsData,
        artworksData,
        songsData,
      ]: [User[], Quest[], RewardRedemption[], Artwork[], Song[]] =
        await Promise.all([
          usersResponse.json(),
          questsResponse.json(),
          rewardsResponse.json(),
          artworksResponse.json(),
          songsResponse.json(),
        ])

      setIsDemoMode(false)
      setUsers(usersData)
      setQuests(questsData)
      setRewards(rewardsData)
      setArtworks(artworksData)
      setSongs(songsData)
      setCurrentUserId((prev) =>
        prev && usersData.some((u) => u.id === prev)
          ? prev
          : (usersData[0]?.id ?? null),
      )
    } catch {
      activateDemoData()
    }
  }, [activateDemoData])

  // Initial load + wakeup timer
  useEffect(() => {
    let active = true
    const wakeTimer = window.setTimeout(() => {
      if (active) setIsServerWaking(true)
    }, 1200)

    loadData().finally(() => {
      if (!active) return
      window.clearTimeout(wakeTimer)
      setIsServerWaking(false)
      setIsInitialLoading(false)
    })

    return () => {
      active = false
      window.clearTimeout(wakeTimer)
    }
  }, [loadData])

  // Object URL previews cleanup
  useEffect(() => {
    if (!photoFile) {
      setPhotoPreviewUrl('')
      return
    }
    const url = URL.createObjectURL(photoFile)
    setPhotoPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [photoFile])

  useEffect(() => {
    if (!artFile) {
      setArtPreviewUrl('')
      return
    }
    const url = URL.createObjectURL(artFile)
    setArtPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [artFile])

  // Debounced song cover lookup
  useEffect(() => {
    if (!songModalOpen || !songUrl.trim() || isDemoMode) {
      setSongCoverPreview('')
      return
    }

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `${API}/songs/cover?url=${encodeURIComponent(songUrl.trim())}`,
        )
        if (!res.ok) return
        const data = (await res.json()) as { coverUrl?: string | null }
        setSongCoverPreview(data.coverUrl ?? '')
      } catch {
        setSongCoverPreview('')
      }
    }, 550)

    return () => window.clearTimeout(timer)
  }, [songUrl, songModalOpen, isDemoMode])

  // Escape key modal dismissal in priority order
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (artModalOpen && !savingArtwork) {
        setArtModalOpen(false)
        return
      }
      if (songModalOpen && !savingSong) {
        setSongModalOpen(false)
        return
      }
      if (rewardModalOpen && !redeeming) {
        setRewardModalOpen(false)
        return
      }
      if (photoQuest && uploadingQuestId === null) {
        setPhotoQuest(null)
        setPhotoFile(null)
        setPhotoReason('')
        return
      }
      if (isModalOpen) {
        setIsModalOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    artModalOpen,
    savingArtwork,
    songModalOpen,
    savingSong,
    rewardModalOpen,
    redeeming,
    photoQuest,
    uploadingQuestId,
    isModalOpen,
  ])

  // Push notifications sync
  const syncPushSubscription = useCallback(
    async (userId: number) => {
      if (
        isDemoMode ||
        typeof Notification === 'undefined' ||
        Notification.permission !== 'granted' ||
        !('serviceWorker' in navigator)
      ) {
        return
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration('/sw.js')
        const subscription = await registration?.pushManager.getSubscription()
        if (!subscription) return

        await fetch(`${API}/notifications/subscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, subscription: subscription.toJSON() }),
        })
      } catch {
        // Silent background sync failure
      }
    },
    [isDemoMode],
  )

  async function handleEnableNotifications() {
    if (!currentUser) return
    if (isDemoMode) {
      showToast('โหมดพรีวิวออฟไลน์ — เชื่อมต่อเซิร์ฟเวอร์เพื่อเปิด Web Push')
      return
    }
    if (
      typeof Notification === 'undefined' ||
      !('serviceWorker' in navigator) ||
      !('PushManager' in window)
    ) {
      showToast('เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน')
      return
    }
    if (!VAPID_PUBLIC_KEY) {
      showToast('ยังไม่ได้ตั้งค่า VAPID_PUBLIC_KEY')
      return
    }

    setEnablingNotifications(true)
    try {
      const permission = await Notification.requestPermission()
      setNotificationPermission(permission)
      if (permission !== 'granted') {
        showToast('ยังไม่ได้รับอนุญาตให้ส่งการแจ้งเตือน')
        return
      }

      const registration = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready

      let subscription = await registration.pushManager.getSubscription()
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(
            VAPID_PUBLIC_KEY,
          ) as BufferSource,
        })
      }

      const response = await fetch(`${API}/notifications/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          subscription: subscription.toJSON(),
        }),
      })

      if (!response.ok) throw new Error('เปิดการแจ้งเตือนไม่สำเร็จ')
      showToast('เปิดการแจ้งเตือนแล้ว')
    } catch {
      showToast('เปิดการแจ้งเตือนไม่สำเร็จ')
    } finally {
      setEnablingNotifications(false)
    }
  }

  function handleSwitchUser(userId: number) {
    setCurrentUserId(userId)
    setTab('incoming')
    void syncPushSubscription(userId)

    const selected = users.find((u) => u.id === userId)
    if (selected?.name === 'คนพิเศษ') {
      setSwitchMessage('แอบมาทำอะไรหนะครับ 👀')
      if (switchTimerRef.current) window.clearTimeout(switchTimerRef.current)
      switchTimerRef.current = window.setTimeout(() => {
        setSwitchMessage('')
      }, 2000)
    } else {
      setSwitchMessage('')
    }
  }

  // Quest helpers
  function openCreateQuestModal(presetMode?: QuestMode, presetType?: QuestType) {
    const mode = presetMode ?? 'solo'
    const type = presetType ?? 'normal'
    setQuestMode(mode)
    setQuestType(type)
    setIcon(mode === 'couple' ? '💞' : type === 'photo' ? '📷' : '🎯')
    setVerifyType(mode === 'couple' ? 'instant' : 'review')
    setRequirePhotoReason(false)
    setDue(getTomorrowDateString())
    setTitle('')
    setDescription('')
    setPoints(1)
    setCustomIconOpen(false)
    setIsModalOpen(true)
    window.setTimeout(() => {
      document.getElementById('title')?.focus()
    }, 60)
  }

  function handleSelectQuestKind(mode: QuestMode, type: QuestType) {
    setQuestMode(mode)
    setQuestType(type)
    if (mode === 'couple') {
      setVerifyType('instant')
      if (icon === '🎯' || icon === '📷') setIcon('💞')
    } else if (type === 'photo') {
      if (icon === '🎯' || icon === '💞') setIcon('📷')
    } else {
      if (icon === '📷' || icon === '💞') setIcon('🎯')
    }
    if (type !== 'photo') {
      setRequirePhotoReason(false)
    }
  }

  async function handleCreateQuest(event: FormEvent) {
    event.preventDefault()
    if (!currentUser || !otherUser || !title.trim()) return

    if (isDemoMode) {
      const created: Quest = {
        id: Date.now(),
        title: title.trim(),
        description: description.trim() || null,
        icon: icon.trim() || '🎯',
        questType,
        questMode,
        senderCompleted: false,
        receiverCompleted: false,
        photoUrl: null,
        photoSubmittedAt: null,
        senderPhotoUrl: null,
        senderPhotoSubmittedAt: null,
        senderPhotoReason: null,
        receiverPhotoUrl: null,
        receiverPhotoSubmittedAt: null,
        receiverPhotoReason: null,
        requirePhotoReason: questType === 'photo' ? requirePhotoReason : false,
        photoReason: null,
        due,
        points,
        verifyType: questMode === 'couple' ? 'instant' : verifyType,
        status: 'pending',
        senderId: currentUser.id,
        receiverId: otherUser.id,
        createdAt: new Date().toISOString(),
      }
      setQuests((prev) => [created, ...prev])
      setIsModalOpen(false)
      setTab(questMode === 'couple' ? 'incoming' : 'sent')
      showToast('สร้างภารกิจแล้ว (โหมดพรีวิว)')
      return
    }

    try {
      const response = await fetch(`${API}/quests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          icon: icon.trim() || '🎯',
          questType,
          questMode,
          requirePhotoReason: questType === 'photo' ? requirePhotoReason : false,
          due,
          points,
          verifyType: questMode === 'couple' ? 'instant' : verifyType,
          senderId: currentUser.id,
          receiverId: otherUser.id,
        }),
      })
      if (!response.ok) throw new Error('สร้างภารกิจไม่สำเร็จ')
      const created: Quest = await response.json()
      setQuests((prev) => [created, ...prev])
      setIsModalOpen(false)
      setTab(created.questMode === 'couple' ? 'incoming' : 'sent')
      showToast('สร้างภารกิจแล้ว')
    } catch {
      showToast('สร้างภารกิจไม่สำเร็จ')
    }
  }

  async function handleCompleteQuest(quest: Quest) {
    if (isDemoMode) {
      const instant = quest.verifyType === 'instant'
      setQuests((prev) =>
        prev.map((q) =>
          q.id === quest.id
            ? { ...q, status: instant ? 'completed' : 'review' }
            : q,
        ),
      )
      if (instant) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === quest.receiverId
              ? { ...u, stars: u.stars + quest.points }
              : u,
          ),
        )
        playStarBurst()
        showToast(`สำเร็จแล้ว +${quest.points} ★`)
      } else {
        showToast('ส่งให้ผู้สร้างภารกิจตรวจสอบแล้ว')
      }
      return
    }

    try {
      const res = await fetch(`${API}/quests/${quest.id}/complete`, {
        method: 'PATCH',
      })
      if (!res.ok) throw new Error()
      if (quest.verifyType === 'instant') {
        playStarBurst()
        showToast(`สำเร็จแล้ว +${quest.points} ★`)
      } else {
        showToast('ส่งให้ตรวจสอบแล้ว')
      }
      await loadData()
    } catch {
      showToast('อัปเดตภารกิจไม่สำเร็จ')
    }
  }

  async function handleCompleteCoupleQuest(quest: Quest) {
    if (!currentUser) return
    if (isDemoMode) {
      const isSender = quest.senderId === currentUser.id
      const nextSender = isSender ? true : quest.senderCompleted
      const nextReceiver = !isSender ? true : quest.receiverCompleted
      const bothDone = nextSender && nextReceiver

      setQuests((prev) =>
        prev.map((q) =>
          q.id === quest.id
            ? {
                ...q,
                senderCompleted: nextSender,
                receiverCompleted: nextReceiver,
                status: bothDone ? 'completed' : 'pending',
              }
            : q,
        ),
      )
      if (bothDone) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === quest.senderId || u.id === quest.receiverId
              ? { ...u, stars: u.stars + quest.points }
              : u,
          ),
        )
        playStarBurst()
        showToast(`ทำครบทั้งคู่แล้ว +${quest.points} ★`)
      } else {
        showToast('บันทึกฝั่งของคุณแล้ว รออีกฝ่ายทำครบ')
      }
      return
    }

    try {
      const res = await fetch(`${API}/quests/${quest.id}/couple-complete`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      })
      if (!res.ok) throw new Error()
      const data = (await res.json()) as { completed: boolean }
      if (data.completed) {
        playStarBurst()
        showToast(`Couple Quest สำเร็จ! ทั้งคู่ได้รับ ${quest.points} ดาว 💞⭐`)
      } else {
        showToast('ยืนยันส่วนของคุณแล้ว รออีกฝ่ายนะ 💞')
      }
      await loadData()
    } catch {
      showToast('อัปเดตภารกิจคู่ไม่สำเร็จ')
    }
  }

  async function handleApproveQuest(quest: Quest) {
    if (isDemoMode) {
      setQuests((prev) =>
        prev.map((q) =>
          q.id === quest.id ? { ...q, status: 'completed' } : q,
        ),
      )
      setUsers((prev) =>
        prev.map((u) =>
          u.id === quest.receiverId
            ? { ...u, stars: u.stars + quest.points }
            : u,
        ),
      )
      playStarBurst()
      showToast(`อนุมัติแล้ว +${quest.points} ★`)
      return
    }

    try {
      const res = await fetch(`${API}/quests/${quest.id}/approve`, {
        method: 'PATCH',
      })
      if (!res.ok) throw new Error()
      playStarBurst()
      showToast(`อนุมัติแล้ว +${quest.points} ★`)
      await loadData()
    } catch {
      showToast('อนุมัติภารกิจไม่สำเร็จ')
    }
  }

  function handleChoosePhoto(quest: Quest, file: File) {
    setPhotoQuest(quest)
    setPhotoFile(file)
    setPhotoReason('')
  }

  async function handleSubmitPhotoQuest(event: FormEvent) {
    event.preventDefault()
    if (!photoQuest || !photoFile || !currentUser) return

    setUploadingQuestId(photoQuest.id)

    if (isDemoMode) {
      const localUrl = URL.createObjectURL(photoFile)
      const nowIso = new Date().toISOString()
      const isCouple = photoQuest.questMode === 'couple'
      const isSender = photoQuest.senderId === currentUser.id

      setQuests((prev) =>
        prev.map((q) => {
          if (q.id !== photoQuest.id) return q
          if (isCouple) {
            const nextSender = isSender ? true : q.senderCompleted
            const nextReceiver = !isSender ? true : q.receiverCompleted
            const bothDone = nextSender && nextReceiver
            return {
              ...q,
              senderCompleted: nextSender,
              receiverCompleted: nextReceiver,
              senderPhotoUrl: isSender ? localUrl : q.senderPhotoUrl,
              senderPhotoSubmittedAt: isSender ? nowIso : q.senderPhotoSubmittedAt,
              senderPhotoReason: isSender
                ? photoReason.trim() || null
                : q.senderPhotoReason,
              receiverPhotoUrl: !isSender ? localUrl : q.receiverPhotoUrl,
              receiverPhotoSubmittedAt: !isSender
                ? nowIso
                : q.receiverPhotoSubmittedAt,
              receiverPhotoReason: !isSender
                ? photoReason.trim() || null
                : q.receiverPhotoReason,
              status: bothDone ? 'completed' : 'pending',
            }
          }
          const instant = q.verifyType === 'instant'
          return {
            ...q,
            photoUrl: localUrl,
            photoSubmittedAt: nowIso,
            photoReason: photoReason.trim() || null,
            status: instant ? 'completed' : 'review',
          }
        }),
      )
      playStarBurst()
      showToast('ส่งภาพเรียบร้อยแล้ว (โหมดพรีวิว)')
      setPhotoQuest(null)
      setPhotoFile(null)
      setPhotoReason('')
      setUploadingQuestId(null)
      return
    }

    try {
      const formData = new FormData()
      formData.append('photo', photoFile)
      if (photoReason.trim()) formData.append('photoReason', photoReason.trim())

      const endpoint =
        photoQuest.questMode === 'couple'
          ? `${API}/quests/${photoQuest.id}/couple-photo`
          : `${API}/quests/${photoQuest.id}/photo`

      if (photoQuest.questMode === 'couple') {
        formData.append('userId', String(currentUser.id))
      }

      const res = await fetch(endpoint, { method: 'POST', body: formData })
      if (!res.ok) throw new Error()
      const data = await res.json()

      if (
        (photoQuest.questMode === 'couple' && data.completed) ||
        (photoQuest.questMode !== 'couple' &&
          photoQuest.verifyType === 'instant')
      ) {
        playStarBurst()
        showToast(`ส่งรูปสำเร็จ +${photoQuest.points} ★`)
      } else {
        showToast('ส่งรูปเรียบร้อยแล้ว')
      }

      setPhotoQuest(null)
      setPhotoFile(null)
      setPhotoReason('')
      await loadData()
    } catch {
      showToast('อัปโหลดรูปไม่สำเร็จ')
    } finally {
      setUploadingQuestId(null)
    }
  }

  async function handleSubmitArtwork(event: FormEvent) {
    event.preventDefault()
    if (!currentUser || !artFile || !artTitle.trim()) return

    setSavingArtwork(true)

    if (isDemoMode) {
      const localUrl = URL.createObjectURL(artFile)
      const created: Artwork = {
        id: Date.now(),
        title: artTitle.trim(),
        description: artDescription.trim() || null,
        imageUrl: localUrl,
        userId: currentUser.id,
        createdAt: new Date().toISOString(),
      }
      setArtworks((prev) => [created, ...prev])
      setArtModalOpen(false)
      setArtTitle('')
      setArtDescription('')
      setArtFile(null)
      setSavingArtwork(false)
      showToast('เพิ่มผลงานแล้ว (โหมดพรีวิว)')
      return
    }

    try {
      const formData = new FormData()
      formData.append('title', artTitle.trim())
      if (artDescription.trim()) {
        formData.append('description', artDescription.trim())
      }
      formData.append('userId', String(currentUser.id))
      formData.append('image', artFile)

      const res = await fetch(`${API}/artworks`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error()
      const created: Artwork = await res.json()
      setArtworks((prev) => [created, ...prev])
      setArtModalOpen(false)
      setArtTitle('')
      setArtDescription('')
      setArtFile(null)
      showToast('แขวนรูปไว้ในหอศิลป์แล้วว 🎨')
    } catch {
      showToast('อัปโหลดผลงานไม่สำเร็จ')
    } finally {
      setSavingArtwork(false)
    }
  }

  async function handleSubmitSong(event: FormEvent) {
    event.preventDefault()
    if (!currentUser || !songTitle.trim() || !songArtist.trim() || !songUrl.trim()) {
      return
    }

    setSavingSong(true)

    if (isDemoMode) {
      const created: Song = {
        id: Date.now(),
        title: songTitle.trim(),
        artist: songArtist.trim(),
        url: songUrl.trim(),
        coverUrl: songCoverPreview || '/editorial/photo-f82106698-960.jpg',
        message: songMessage.trim() || null,
        userId: currentUser.id,
        createdAt: new Date().toISOString(),
      }
      setSongs((prev) => [created, ...prev])
      setSongModalOpen(false)
      setSongTitle('')
      setSongArtist('')
      setSongUrl('')
      setSongCoverPreview('')
      setSongMessage('')
      setSavingSong(false)
      showToast('เพิ่มเพลงแล้ว (โหมดพรีวิว)')
      return
    }

    try {
      const res = await fetch(`${API}/songs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: songTitle.trim(),
          artist: songArtist.trim(),
          url: songUrl.trim(),
          message: songMessage.trim(),
          userId: currentUser.id,
        }),
      })
      if (!res.ok) throw new Error()
      const created: Song = await res.json()
      setSongs((prev) => [created, ...prev])
      setSongModalOpen(false)
      setSongTitle('')
      setSongArtist('')
      setSongUrl('')
      setSongCoverPreview('')
      setSongMessage('')
      showToast('เอาเพลงมาเก็บไว้แล้วว 🎵')
    } catch {
      showToast('เพิ่มเพลงไม่สำเร็จ')
    } finally {
      setSavingSong(false)
    }
  }

  async function handleRedeemReward(event: FormEvent) {
    event.preventDefault()
    if (!currentUser || !rewardText.trim() || currentUser.stars < REWARD_COST) {
      return
    }

    setRedeeming(true)

    if (isDemoMode) {
      const created: RewardRedemption = {
        id: Date.now(),
        userId: currentUser.id,
        reward: rewardText.trim(),
        cost: REWARD_COST,
        createdAt: new Date().toISOString(),
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, stars: Math.max(0, u.stars - REWARD_COST) }
            : u,
        ),
      )
      setRewards((prev) => [created, ...prev])
      setRewardModalOpen(false)
      setRewardText('')
      setRedeeming(false)
      playStarBurst()
      showToast('แลกรางวัลสำเร็จ (โหมดพรีวิว)')
      return
    }

    try {
      const res = await fetch(`${API}/rewards/redeem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          reward: rewardText.trim(),
        }),
      })
      if (!res.ok) throw new Error()
      setRewardModalOpen(false)
      setRewardText('')
      playStarBurst()
      showToast('แลกรางวัลสำเร็จแล้ว')
      await loadData()
    } catch {
      showToast('แลกรางวัลไม่สำเร็จ')
    } finally {
      setRedeeming(false)
    }
  }

  // Derived data
  const filteredQuests = useMemo(() => {
    if (currentUserId === null) return []
    return quests.filter((quest) => {
      const isParticipant =
        quest.senderId === currentUserId || quest.receiverId === currentUserId
      if (tab === 'incoming') {
        if (quest.questMode === 'couple') {
          return isParticipant && quest.status === 'pending'
        }
        return quest.receiverId === currentUserId && quest.status === 'pending'
      }
      if (tab === 'sent') {
        return (
          quest.questMode !== 'couple' &&
          quest.senderId === currentUserId &&
          quest.status !== 'completed'
        )
      }
      if (tab === 'review') {
        return (
          quest.questMode !== 'couple' &&
          quest.senderId === currentUserId &&
          quest.status === 'review'
        )
      }
      return isParticipant && quest.status === 'completed'
    })
  }, [quests, tab, currentUserId])

  return (
    <div className="ed-shell">
      <Navbar
        page={page}
        onNavigate={setPage}
        users={users}
        currentUserId={currentUserId}
        onSwitchUser={handleSwitchUser}
        notificationPermission={notificationPermission}
        enablingNotifications={enablingNotifications}
        onEnableNotifications={handleEnableNotifications}
      />

      <main id="main-content" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
          >
            <div className="ed-chapter-main">
              <div className="ed-wrap">
                {isDemoMode && (
                  <div className="ed-demo-bar" role="status">
                    <span>โหมดพรีวิวออฟไลน์ · กำลังแสดงข้อมูลตัวอย่าง</span>
                    <span>Demo</span>
                  </div>
                )}

                {page === 'quests' && (
                  <QuestsChapter
                    currentUser={currentUser}
                    switchMessage={switchMessage}
                    tab={tab}
                    onTabChange={setTab}
                    quests={quests}
                    filteredQuests={filteredQuests}
                    uploadingQuestId={uploadingQuestId}
                    getUserName={getUserName}
                    onOpenCreateModal={() => openCreateQuestModal()}
                    onCompleteQuest={handleCompleteQuest}
                    onCompleteCoupleQuest={handleCompleteCoupleQuest}
                    onApproveQuest={handleApproveQuest}
                    onChoosePhoto={handleChoosePhoto}
                  />
                )}

                {page === 'gallery' && (
                  <ArchiveChapter
                    quests={quests}
                    getUserName={getUserName}
                    onQuickCreatePhotoQuest={(mode) => {
                      setPage('quests')
                      openCreateQuestModal(mode, 'photo')
                    }}
                  />
                )}

                {page === 'art' && (
                  <AtelierChapter
                    artworks={artworks}
                    getUserName={getUserName}
                    onOpenArtModal={() => setArtModalOpen(true)}
                  />
                )}

                {page === 'music' && (
                  <SoundChapter
                    songs={songs}
                    getUserName={getUserName}
                    onOpenSongModal={() => setSongModalOpen(true)}
                  />
                )}

                {page === 'shop' && (
                  <VaultChapter
                    currentUser={currentUser}
                    rewards={rewards}
                    getUserName={getUserName}
                    onOpenRewardModal={() => setRewardModalOpen(true)}
                  />
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="ed-footer">
        <div className="ed-wrap ed-footer-inner">
          <span>Me &amp; You</span>
          <span className="ed-footer-credits">
            Stand-in editorial photography:{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Photo-nic.co.uk_nic_2017_(Unsplash).jpg"
              target="_blank"
              rel="noreferrer"
            >
              Nic Chiro
            </a>{' '}
            (CC0),{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Monochrome_coastal_rocks_(Unsplash).jpg"
              target="_blank"
              rel="noreferrer"
            >
              David Marcu
            </a>{' '}
            (CC0),{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Starry_Night_at_La_Silla.jpg"
              target="_blank"
              rel="noreferrer"
            >
              ESO/H. Dahle
            </a>{' '}
            (CC BY 4.0),{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Das_Vinyl_dreht_sich.jpg"
              target="_blank"
              rel="noreferrer"
            >
              Sulamith Sallmann
            </a>{' '}
            (CC BY-SA 4.0) via Wikimedia Commons
          </span>
        </div>
      </footer>

      {/* Interactive Modals */}
      <CreateQuestModal
        open={isModalOpen}
        otherUserName={otherUser?.name ?? 'อีกฝ่าย'}
        title={title}
        setTitle={setTitle}
        description={description}
        setDescription={setDescription}
        icon={icon}
        setIcon={setIcon}
        customIconOpen={customIconOpen}
        setCustomIconOpen={setCustomIconOpen}
        questType={questType}
        questMode={questMode}
        onSelectKind={handleSelectQuestKind}
        requirePhotoReason={requirePhotoReason}
        setRequirePhotoReason={setRequirePhotoReason}
        due={due}
        setDue={setDue}
        points={points}
        setPoints={setPoints}
        verifyType={verifyType}
        setVerifyType={setVerifyType}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateQuest}
      />

      <PhotoSubmitModal
        quest={photoQuest}
        previewUrl={photoPreviewUrl}
        photoReason={photoReason}
        setPhotoReason={setPhotoReason}
        uploading={uploadingQuestId !== null}
        onClose={() => {
          setPhotoQuest(null)
          setPhotoFile(null)
          setPhotoReason('')
        }}
        onSubmit={handleSubmitPhotoQuest}
      />

      <ArtUploadModal
        open={artModalOpen}
        title={artTitle}
        setTitle={setArtTitle}
        description={artDescription}
        setDescription={setArtDescription}
        previewUrl={artPreviewUrl}
        onSelectFile={setArtFile}
        saving={savingArtwork}
        onClose={() => setArtModalOpen(false)}
        onSubmit={handleSubmitArtwork}
      />

      <SongShareModal
        open={songModalOpen}
        title={songTitle}
        setTitle={setSongTitle}
        artist={songArtist}
        setArtist={setSongArtist}
        url={songUrl}
        setUrl={setSongUrl}
        coverPreview={songCoverPreview}
        message={songMessage}
        setMessage={setSongMessage}
        saving={savingSong}
        onClose={() => setSongModalOpen(false)}
        onSubmit={handleSubmitSong}
      />

      <RewardRedeemModal
        open={rewardModalOpen}
        currentUser={currentUser}
        rewardText={rewardText}
        setRewardText={setRewardText}
        redeeming={redeeming}
        onClose={() => setRewardModalOpen(false)}
        onSubmit={handleRedeemReward}
      />

      {/* Server Wakeup / Initial Loading Overlay */}
      <AnimatePresence>
        {isInitialLoading && (
          <motion.div
            className="ed-wakeup-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            role="status"
          >
            <span className="ed-brand-word" style={{ fontSize: '2rem' }}>
              ME — YOU
            </span>
            <div className="ed-wakeup-line" />
            <p className="ed-meta-row" style={{ margin: 0 }}>
              {isServerWaking ? 'กำลังปลุกเซิร์ฟเวอร์...' : 'กำลังโหลดข้อมูล...'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            className="ed-toast"
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Star Burst Micro-Interaction */}
      <AnimatePresence>
        {starBurstId > 0 && (
          <div key={starBurstId} className="ed-star-burst" aria-hidden="true">
            {STAR_ANGLES.map((deg) => {
              const rad = (deg * Math.PI) / 180
              const dist = 120
              return (
                <motion.span
                  key={deg}
                  className="ed-star-particle"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                  animate={{
                    x: Math.cos(rad) * dist,
                    y: Math.sin(rad) * dist,
                    opacity: 0,
                    scale: 1.3,
                  }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                >
                  ★
                </motion.span>
              )
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
