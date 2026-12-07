import gsap from 'gsap'
import { motion } from 'framer-motion'
import { Camera, Check, Clock, Plus, Sparkles, Users } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { getPhotoUrl, hasCompletedCoupleQuest } from '../lib/helpers'
import type { Quest, Tab, User } from '../types'

type QuestsChapterProps = {
  currentUser?: User
  switchMessage: string
  tab: Tab
  onTabChange: (tab: Tab) => void
  quests: Quest[]
  filteredQuests: Quest[]
  uploadingQuestId: number | null
  getUserName: (id: number) => string
  onOpenCreateModal: () => void
  onCompleteQuest: (quest: Quest) => void
  onCompleteCoupleQuest: (quest: Quest) => void
  onApproveQuest: (quest: Quest) => void
  onChoosePhoto: (quest: Quest, file: File) => void
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'incoming', label: 'ต้องทำ' },
  { id: 'sent', label: 'ส่งไปแล้ว' },
  { id: 'review', label: 'รอตรวจ' },
  { id: 'done', label: 'สำเร็จ' },
]

export function QuestsChapter({
  currentUser,
  switchMessage,
  tab,
  onTabChange,
  quests,
  filteredQuests,
  uploadingQuestId,
  getUserName,
  onOpenCreateModal,
  onCompleteQuest,
  onCompleteCoupleQuest,
  onApproveQuest,
  onChoosePhoto,
}: QuestsChapterProps) {
  const heroRef = useRef<HTMLDivElement>(null)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'อรุณสวัสดิ์' : 'สวัสดี'
  const stars = currentUser?.stars ?? 0
  const cycleProgress = Math.min(100, (stars % 10) * 10)
  const currentUserId = currentUser?.id ?? null

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced || !heroRef.current) return

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-card]', {
        y: 14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  function countForTab(t: Tab) {
    if (currentUserId === null) return 0
    return quests.filter((q) => {
      const isParticipant =
        q.senderId === currentUserId || q.receiverId === currentUserId
      if (t === 'incoming') {
        if (q.questMode === 'couple') {
          return isParticipant && q.status === 'pending'
        }
        return q.receiverId === currentUserId && q.status === 'pending'
      }
      if (t === 'sent') {
        return (
          q.questMode !== 'couple' &&
          q.senderId === currentUserId &&
          q.status !== 'completed'
        )
      }
      if (t === 'review') {
        return (
          q.questMode !== 'couple' &&
          q.senderId === currentUserId &&
          q.status === 'review'
        )
      }
      return isParticipant && q.status === 'completed'
    }).length
  }

  return (
    <section aria-labelledby="welcome-heading">
      {/* Compact 2-Column Welcome + Star Score Hero (Original Me & You Layout) */}
      <div className="ed-quest-hero" ref={heroRef}>
        <div className="ed-welcome-card" data-hero-card>
          <div>
            <span className="ed-welcome-eyebrow">เควสของเราสองคน</span>
            <h1 id="welcome-heading" className="ed-welcome-title">
              {switchMessage || `${greeting} ${currentUser?.name ?? ''} 👋`}
            </h1>
            <p className="ed-welcome-sub">
              ทำภารกิจเล็ก ๆ ให้สำเร็จ แล้วเก็บความทรงจำไปด้วยกัน
            </p>
          </div>
        </div>

        <div className="ed-score-card" data-hero-card>
          <div className="ed-score-top">
            <div>
              <strong className="ed-score-num">{stars}</strong>
              <span className="ed-score-label">ดาวสะสมของคุณ</span>
            </div>
            <div className="ed-score-star" aria-hidden="true">
              ★
            </div>
          </div>

          <div>
            <div
              className="ed-progress-track"
              role="progressbar"
              aria-valuenow={cycleProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="ความคืบหน้าดาวรอบปัจจุบัน"
            >
              <div
                className="ed-progress-fill"
                style={{ width: `${cycleProgress}%` }}
              />
            </div>
            <span className="ed-score-label" style={{ marginTop: 8 }}>
              อีก {10 - (stars % 10)} ดาวจะครบ 10 ดวงรอบนี้
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar: Segmented Pill Tabs + Create Quest CTA */}
      <div className="ed-toolbar">
        <div className="ed-tabs" role="tablist" aria-label="หมวดหมู่ภารกิจ">
          {TABS.map((item) => {
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ed-tab ${active ? 'is-active' : ''}`}
                onClick={() => onTabChange(item.id)}
              >
                <span>{item.label}</span>
                <span className="ed-tab-count">{countForTab(item.id)}</span>
                {active && (
                  <motion.span
                    layoutId="ed-quest-tab-pill"
                    className="ed-tab-indicator"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="ed-btn"
          onClick={onOpenCreateModal}
          disabled={!currentUser}
        >
          <Plus size={16} strokeWidth={2} />
          <span>ส่งเควสใหม่</span>
        </button>
      </div>

      {/* Quest Cards */}
      {filteredQuests.length === 0 ? (
        <div className="ed-empty">
          <Sparkles size={24} strokeWidth={1.6} />
          <h2 className="ed-empty-title">ไม่มีเควสในหมวดนี้</h2>
          <p className="ed-empty-sub">
            ลองสร้างภารกิจใหม่ให้อีกฝ่าย หรือชวนกันทำ Couple Quest เพื่อเก็บดาวด้วยกัน
          </p>
          <button
            type="button"
            className="ed-btn ed-btn-ghost ed-btn-sm"
            onClick={onOpenCreateModal}
          >
            <Plus size={15} />
            <span>สร้างภารกิจแรก</span>
          </button>
        </div>
      ) : (
        <div className="ed-quest-grid">
          {filteredQuests.map((quest) => {
            const isCouple = quest.questMode === 'couple'
            const isPhoto = quest.questType === 'photo'
            const userCompletedCouple = hasCompletedCoupleQuest(
              quest,
              currentUserId,
            )
            const isUploading = uploadingQuestId === quest.id

            return (
              <article key={quest.id} className="ed-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="ed-card-top">
                    <div className="ed-card-head-left">
                      <span className="ed-quest-emoji" aria-hidden="true">
                        {quest.icon}
                      </span>
                      <div>
                        <h3 className="ed-card-title">{quest.title}</h3>
                        {quest.description && (
                          <p className="ed-card-desc">{quest.description}</p>
                        )}
                      </div>
                    </div>
                    <span className="ed-points-badge">+{quest.points} ★</span>
                  </div>

                  <div className="ed-meta-row">
                    <span className={`ed-pill ${isCouple ? 'ed-pill-bright' : ''}`}>
                      {isCouple ? (
                        <>
                          <Users size={12} />
                          ภารกิจคู่
                        </>
                      ) : (
                        'ภารกิจเดี่ยว'
                      )}
                    </span>
                    {isPhoto && (
                      <span className="ed-pill ed-pill-bright">
                        <Camera size={12} />
                        {quest.requirePhotoReason ? 'ส่งรูป + ข้อความ' : 'ส่งรูป'}
                      </span>
                    )}
                    <span>ส่งภายใน {quest.due}</span>
                    <span>
                      {getUserName(quest.senderId)} → {getUserName(quest.receiverId)}
                    </span>
                  </div>

                  {isCouple && (
                    <div className="ed-couple-progress">
                      <div
                        className={`ed-couple-slot ${
                          quest.senderCompleted ? 'is-done' : ''
                        }`}
                      >
                        <span>{getUserName(quest.senderId)}</span>
                        <span>
                          {quest.senderCompleted
                            ? isPhoto
                              ? '📷 ส่งแล้ว'
                              : '✓ สำเร็จ'
                            : '○ รอทำ'}
                        </span>
                      </div>
                      <div
                        className={`ed-couple-slot ${
                          quest.receiverCompleted ? 'is-done' : ''
                        }`}
                      >
                        <span>{getUserName(quest.receiverId)}</span>
                        <span>
                          {quest.receiverCompleted
                            ? isPhoto
                              ? '📷 ส่งแล้ว'
                              : '✓ สำเร็จ'
                            : '○ รอทำ'}
                        </span>
                      </div>
                    </div>
                  )}

                  {isPhoto && isCouple && (quest.senderPhotoUrl || quest.receiverPhotoUrl) && (
                    <div className="ed-photo-pair">
                      <div className="ed-photo-frame">
                        {quest.senderPhotoUrl ? (
                          <img
                            src={getPhotoUrl(quest.senderPhotoUrl)}
                            alt={`ภาพจาก ${getUserName(quest.senderId)}`}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="ed-photo-placeholder">
                            <Camera size={16} />
                            <span>รอรูปจาก {getUserName(quest.senderId)}</span>
                          </div>
                        )}
                      </div>
                      <div className="ed-photo-frame">
                        {quest.receiverPhotoUrl ? (
                          <img
                            src={getPhotoUrl(quest.receiverPhotoUrl)}
                            alt={`ภาพจาก ${getUserName(quest.receiverId)}`}
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="ed-photo-placeholder">
                            <Camera size={16} />
                            <span>รอรูปจาก {getUserName(quest.receiverId)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {isPhoto && !isCouple && quest.photoUrl && (
                    <div className="ed-photo-frame">
                      <img
                        src={getPhotoUrl(quest.photoUrl)}
                        alt={quest.title}
                        loading="lazy"
                      />
                    </div>
                  )}

                  {!isCouple && quest.photoReason && (
                    <blockquote className="ed-quote-note">
                      “{quest.photoReason}”
                    </blockquote>
                  )}
                </div>

                <div className="ed-card-footer">
                  <span className="ed-meta-row">
                    {quest.status === 'completed'
                      ? 'สำเร็จแล้ว'
                      : quest.status === 'review'
                        ? 'รอผู้ส่งอนุมัติ'
                        : quest.verifyType === 'instant'
                          ? 'รับดาวทันที'
                          : 'ผู้ส่งกดตรวจ'}
                  </span>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {tab === 'incoming' && !isCouple && !isPhoto && (
                      <button
                        type="button"
                        className="ed-btn ed-btn-sm"
                        onClick={() => onCompleteQuest(quest)}
                      >
                        <Check size={15} />
                        <span>ทำเสร็จแล้ว</span>
                      </button>
                    )}

                    {tab === 'incoming' && !isCouple && isPhoto && (
                      <label className="ed-btn ed-btn-sm ed-file-label">
                        <Camera size={15} />
                        <span>{isUploading ? 'กำลังอัปโหลด...' : 'ถ่าย / เลือกรูป'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          disabled={isUploading}
                          onChange={(event) => {
                            const file = event.target.files?.[0]
                            if (file) onChoosePhoto(quest, file)
                            event.target.value = ''
                          }}
                        />
                      </label>
                    )}

                    {tab === 'incoming' && isCouple && userCompletedCouple && (
                      <span className="ed-pill ed-pill-bright">
                        <Clock size={12} />
                        รออีกฝ่ายทำครบ
                      </span>
                    )}

                    {tab === 'incoming' && isCouple && !userCompletedCouple && isPhoto && (
                      <label className="ed-btn ed-btn-sm ed-file-label">
                        <Camera size={15} />
                        <span>{isUploading ? 'กำลังอัปโหลด...' : 'ส่งรูปของฉัน'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          disabled={isUploading}
                          onChange={(event) => {
                            const file = event.target.files?.[0]
                            if (file) onChoosePhoto(quest, file)
                            event.target.value = ''
                          }}
                        />
                      </label>
                    )}

                    {tab === 'incoming' && isCouple && !userCompletedCouple && !isPhoto && (
                      <button
                        type="button"
                        className="ed-btn ed-btn-sm"
                        onClick={() => onCompleteCoupleQuest(quest)}
                      >
                        <Check size={15} />
                        <span>💞 ทำแล้วน้าาาา</span>
                      </button>
                    )}

                    {tab === 'review' && (
                      <button
                        type="button"
                        className="ed-btn ed-btn-sm"
                        onClick={() => onApproveQuest(quest)}
                      >
                        <Check size={15} />
                        <span>อนุมัติ +{quest.points} ★</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
