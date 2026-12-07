import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { FormEvent } from 'react'
import { PRESET_ICONS, REWARD_COST } from '../lib/helpers'
import type { Quest, QuestMode, QuestType, User, VerifyType } from '../types'

type ModalShellProps = {
  open: boolean
  title: string
  eyebrow: string
  disabledClose?: boolean
  onClose: () => void
  children: React.ReactNode
}

function ModalShell({
  open,
  title,
  eyebrow,
  disabledClose = false,
  onClose,
  children,
}: ModalShellProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ed-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !disabledClose) {
              onClose()
            }
          }}
        >
          <motion.div
            className="ed-modal"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <div className="ed-modal-head">
              <div>
                <span className="ed-eyebrow" style={{ marginBottom: 4 }}>
                  {eyebrow}
                </span>
                <h2 className="ed-modal-title">{title}</h2>
              </div>
              <button
                type="button"
                className="ed-icon-btn"
                aria-label="ปิดหน้าต่าง"
                disabled={disabledClose}
                onClick={onClose}
              >
                <X size={16} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- 1. Create Quest Modal ---------- */

type CreateQuestModalProps = {
  open: boolean
  otherUserName: string
  title: string
  setTitle: (v: string) => void
  description: string
  setDescription: (v: string) => void
  icon: string
  setIcon: (v: string) => void
  customIconOpen: boolean
  setCustomIconOpen: (v: boolean) => void
  questType: QuestType
  questMode: QuestMode
  onSelectKind: (mode: QuestMode, type: QuestType) => void
  requirePhotoReason: boolean
  setRequirePhotoReason: (v: boolean) => void
  due: string
  setDue: (v: string) => void
  points: number
  setPoints: (v: number) => void
  verifyType: VerifyType
  setVerifyType: (v: VerifyType) => void
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function CreateQuestModal(props: CreateQuestModalProps) {
  const {
    open,
    otherUserName,
    title,
    setTitle,
    description,
    setDescription,
    icon,
    setIcon,
    customIconOpen,
    setCustomIconOpen,
    questType,
    questMode,
    onSelectKind,
    requirePhotoReason,
    setRequirePhotoReason,
    due,
    setDue,
    points,
    setPoints,
    verifyType,
    setVerifyType,
    onClose,
    onSubmit,
  } = props

  return (
    <ModalShell
      open={open}
      eyebrow={`ส่งให้ ${otherUserName}`}
      title="ส่งเควสใหม่"
      onClose={onClose}
    >
      <form className="ed-form" onSubmit={onSubmit}>
        <div className="ed-field">
          <span className="ed-label">ประเภทภารกิจ</span>
          <div className="ed-choice-grid">
            <button
              type="button"
              className={`ed-choice-btn ${
                questMode === 'solo' && questType === 'normal' ? 'is-active' : ''
              }`}
              onClick={() => onSelectKind('solo', 'normal')}
            >
              🎯 Solo Quest
            </button>
            <button
              type="button"
              className={`ed-choice-btn ${
                questMode === 'solo' && questType === 'photo' ? 'is-active' : ''
              }`}
              onClick={() => onSelectKind('solo', 'photo')}
            >
              📷 Solo Photo
            </button>
            <button
              type="button"
              className={`ed-choice-btn ${
                questMode === 'couple' && questType === 'normal' ? 'is-active' : ''
              }`}
              onClick={() => onSelectKind('couple', 'normal')}
            >
              💞 Couple Quest
            </button>
            <button
              type="button"
              className={`ed-choice-btn ${
                questMode === 'couple' && questType === 'photo' ? 'is-active' : ''
              }`}
              onClick={() => onSelectKind('couple', 'photo')}
            >
              💞📷 Couple Photo
            </button>
          </div>
        </div>

        {questType === 'photo' && (
          <label className="ed-checkbox-row">
            <input
              type="checkbox"
              checked={requirePhotoReason}
              onChange={(event) => setRequirePhotoReason(event.target.checked)}
            />
            <span>บังคับเขียนข้อความสั้นๆ แนบมากับรูปถ่าย</span>
          </label>
        )}

        <div className="ed-field">
          <label className="ed-label" htmlFor="title">
            ชื่อเควส
          </label>
          <input
            id="title"
            className="ed-input"
            maxLength={60}
            required
            placeholder={
              questMode === 'couple' && questType === 'photo'
                ? 'เช่น ถ่ายรูปอาหารแสนอร่อย'
                : questMode === 'couple'
                  ? 'เช่น Mission ...'
                  : questType === 'photo'
                    ? 'เช่น ถ่ายรูปท้องฟ้าที่แสนสดใส'
                    : 'เช่น ดื่มน้ำให้ครบ 8 ชั่วโมง'
            }
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="ed-field">
          <label className="ed-label" htmlFor="quest-desc">
            รายละเอียด
          </label>
          <textarea
            id="quest-desc"
            className="ed-textarea"
            maxLength={180}
            placeholder={
              questMode === 'couple' && questType === 'photo'
                ? 'เช่น วันนี้อร่อยมากแซ่บมาก'
                : questMode === 'couple'
                  ? 'เช่น จงไปเดินเล่นซัก 20 นาทีซะ'
                  : questType === 'photo'
                    ? 'เช่น ถ่ายวิวที่ชอบที่สุดระหว่างวันนี้'
                    : 'บอกสิ่งที่ต้องทำให้ชัดเจน'
            }
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="ed-field">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span className="ed-label">ไอคอน</span>
            <button
              type="button"
              className="ed-pill"
              style={{ background: 'none' }}
              onClick={() => setCustomIconOpen(!customIconOpen)}
            >
              {customIconOpen ? 'เลือกจากรายการ' : 'พิมพ์เอง'}
            </button>
          </div>

          {customIconOpen ? (
            <input
              className="ed-input"
              maxLength={8}
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              placeholder="ใส่ emoji เช่น 🪐 เอาแค่อันเดียวนะครับ"
            />
          ) : (
            <div className="ed-emoji-grid">
              {PRESET_ICONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className={`ed-emoji-btn ${icon === emoji ? 'is-active' : ''}`}
                  onClick={() => setIcon(emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="ed-choice-grid">
          <div className="ed-field">
            <label className="ed-label" htmlFor="quest-due">
              กำหนดส่ง
            </label>
            <input
              id="quest-due"
              type="date"
              className="ed-input"
              required
              value={due}
              onChange={(event) => setDue(event.target.value)}
            />
          </div>

          <div className="ed-field">
            <span className="ed-label">จำนวนดาว</span>
            <div className="ed-choice-grid ed-choice-grid-3">
              {[1, 3, 5].map((pt) => (
                <button
                  key={pt}
                  type="button"
                  className={`ed-choice-btn ${points === pt ? 'is-active' : ''}`}
                  onClick={() => setPoints(pt)}
                >
                  +{pt}★
                </button>
              ))}
            </div>
          </div>
        </div>

        {questMode === 'couple' ? (
          <p className="ed-meta-row" style={{ margin: 0 }}>
            {questType === 'photo'
              ? '💞📷 เควสคู่ถ่ายภาพจะสำเร็จเมื่อพวกเราส่งรูปของตัวเอง รูปทั้งคู่จะเข้า Gallery และได้รับดาวพร้อมกัน'
              : '💞 เควสคู่จะสำเร็จเมื่อทั้งสองคนกด “ทำแล้วน้าาาา” และทั้งคู่จะได้รับดาวพร้อมกัน'}
          </p>
        ) : (
          <div className="ed-field">
            <span className="ed-label">รูปแบบการตรวจ</span>
            <div className="ed-choice-grid">
              <button
                type="button"
                className={`ed-choice-btn ${
                  verifyType === 'review' ? 'is-active' : ''
                }`}
                onClick={() => setVerifyType('review')}
              >
                ผู้ส่งกดอนุมัติ
              </button>
              <button
                type="button"
                className={`ed-choice-btn ${
                  verifyType === 'instant' ? 'is-active' : ''
                }`}
                onClick={() => setVerifyType('instant')}
              >
                รับดาวทันที
              </button>
            </div>
          </div>
        )}

        <div className="ed-modal-actions">
          <button
            type="button"
            className="ed-btn ed-btn-ghost ed-btn-sm"
            onClick={onClose}
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="ed-btn ed-btn-sm"
            disabled={!title.trim()}
          >
            สร้างภารกิจ
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

/* ---------- 2. Photo Submit Modal ---------- */

type PhotoSubmitModalProps = {
  quest: Quest | null
  previewUrl: string
  photoReason: string
  setPhotoReason: (v: string) => void
  uploading: boolean
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function PhotoSubmitModal({
  quest,
  previewUrl,
  photoReason,
  setPhotoReason,
  uploading,
  onClose,
  onSubmit,
}: PhotoSubmitModalProps) {
  const needsReason = Boolean(quest?.requirePhotoReason)

  return (
    <ModalShell
      open={Boolean(quest && previewUrl)}
      eyebrow={quest?.questMode === 'couple' ? 'COUPLE PHOTO' : 'SOLO PHOTO'}
      title={quest?.title ?? 'Submit Photo'}
      disabledClose={uploading}
      onClose={onClose}
    >
      <form className="ed-form" onSubmit={onSubmit}>
        {previewUrl && (
          <div className="ed-preview-box">
            <img src={previewUrl} alt="ตัวอย่างภาพที่จะส่ง" />
          </div>
        )}

        {needsReason && (
          <div className="ed-field">
            <label className="ed-label" htmlFor="photo-reason">
              ทำไมถึงเลือกรูปนี้? ({photoReason.length}/300)
            </label>
            <textarea
              id="photo-reason"
              className="ed-textarea"
              maxLength={300}
              required
              placeholder="เพราะว่า..."
              value={photoReason}
              onChange={(event) => setPhotoReason(event.target.value)}
            />
          </div>
        )}

        <div className="ed-modal-actions">
          <button
            type="button"
            className="ed-btn ed-btn-ghost ed-btn-sm"
            disabled={uploading}
            onClick={onClose}
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="ed-btn ed-btn-sm"
            disabled={uploading || (needsReason && !photoReason.trim())}
          >
            {uploading ? 'กำลังอัปโหลด...' : 'ส่งภาพยืนยัน'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

/* ---------- 3. Art Upload Modal ---------- */

type ArtUploadModalProps = {
  open: boolean
  title: string
  setTitle: (v: string) => void
  description: string
  setDescription: (v: string) => void
  previewUrl: string
  onSelectFile: (file: File | null) => void
  saving: boolean
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function ArtUploadModal({
  open,
  title,
  setTitle,
  description,
  setDescription,
  previewUrl,
  onSelectFile,
  saving,
  onClose,
  onSubmit,
}: ArtUploadModalProps) {
  return (
    <ModalShell
      open={open}
      eyebrow="Art"
      title="เอารูปมาแขวนในหอศิลป์ 🎨"
      disabledClose={saving}
      onClose={onClose}
    >
      <form className="ed-form" onSubmit={onSubmit}>
        <div className="ed-field">
          <label className="ed-label" htmlFor="art-file">
            รูปที่จะเอามาแขวน (ไม่เกิน 10MB)
          </label>
          <input
            id="art-file"
            type="file"
            accept="image/*"
            className="ed-input"
            required
            onChange={(event) => onSelectFile(event.target.files?.[0] ?? null)}
          />
        </div>

        {previewUrl && (
          <div className="ed-preview-box">
            <img src={previewUrl} alt="ตัวอย่างผลงาน" />
          </div>
        )}

        <div className="ed-field">
          <label className="ed-label" htmlFor="art-title">
            ตั้งชื่อรูปหน่อย
          </label>
          <input
            id="art-title"
            className="ed-input"
            maxLength={100}
            required
            placeholder="เช่น เป็ดน่ารัก"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="ed-field">
          <label className="ed-label" htmlFor="art-desc">
            อยากเขียนอะไรไว้ด้วยมั้ย
          </label>
          <textarea
            id="art-desc"
            className="ed-textarea"
            maxLength={500}
            placeholder="เช่น เค้ารักเธอ"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="ed-modal-actions">
          <button
            type="button"
            className="ed-btn ed-btn-ghost ed-btn-sm"
            disabled={saving}
            onClick={onClose}
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="ed-btn ed-btn-sm"
            disabled={saving || !previewUrl || !title.trim()}
          >
            {saving ? 'กำลังแขวน...' : 'แขวนไว้เลย 🎨'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

/* ---------- 4. Song Share Modal ---------- */

type SongShareModalProps = {
  open: boolean
  title: string
  setTitle: (v: string) => void
  artist: string
  setArtist: (v: string) => void
  url: string
  setUrl: (v: string) => void
  coverPreview: string
  message: string
  setMessage: (v: string) => void
  saving: boolean
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function SongShareModal({
  open,
  title,
  setTitle,
  artist,
  setArtist,
  url,
  setUrl,
  coverPreview,
  message,
  setMessage,
  saving,
  onClose,
  onSubmit,
}: SongShareModalProps) {
  return (
    <ModalShell
      open={open}
      eyebrow="Music"
      title="เอาเพลงนี้มาเก็บกัน 🎵"
      disabledClose={saving}
      onClose={onClose}
    >
      <form className="ed-form" onSubmit={onSubmit}>
        <div className="ed-field">
          <label className="ed-label" htmlFor="song-title">
            ชื่อเพลง
          </label>
          <input
            id="song-title"
            className="ed-input"
            maxLength={120}
            required
            placeholder="ชื่อเพลงอะไรน้า"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="ed-field">
          <label className="ed-label" htmlFor="song-artist">
            ศิลปิน
          </label>
          <input
            id="song-artist"
            className="ed-input"
            maxLength={120}
            required
            placeholder="ใครร้องเอ่ย"
            value={artist}
            onChange={(event) => setArtist(event.target.value)}
          />
        </div>

        <div className="ed-field">
          <label className="ed-label" htmlFor="song-url">
            ลิงก์เพลง
          </label>
          <input
            id="song-url"
            type="url"
            className="ed-input"
            required
            placeholder="https://open.spotify.com/... หรือ YouTube"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </div>

        {coverPreview && (
          <div className="ed-preview-box">
            <img src={coverPreview} alt="ปกเพลง" />
          </div>
        )}

        <div className="ed-field">
          <label className="ed-label" htmlFor="song-message">
            เขียนข้อความตรงนี้เลยย
          </label>
          <textarea
            id="song-message"
            className="ed-textarea"
            maxLength={500}
            placeholder="เช่น เพลงนี้เพราะมากเลยนะแชร์ ๆ"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>

        <div className="ed-modal-actions">
          <button
            type="button"
            className="ed-btn ed-btn-ghost ed-btn-sm"
            disabled={saving}
            onClick={onClose}
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="ed-btn ed-btn-sm"
            disabled={saving || !title.trim() || !artist.trim() || !url.trim()}
          >
            {saving ? 'กำลังเก็บ...' : 'เก็บไว้เลย 🎵'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

/* ---------- 5. Reward Redeem Modal ---------- */

type RewardRedeemModalProps = {
  open: boolean
  currentUser?: User
  rewardText: string
  setRewardText: (v: string) => void
  redeeming: boolean
  onClose: () => void
  onSubmit: (event: FormEvent) => void
}

export function RewardRedeemModal({
  open,
  currentUser,
  rewardText,
  setRewardText,
  redeeming,
  onClose,
  onSubmit,
}: RewardRedeemModalProps) {
  const stars = currentUser?.stars ?? 0
  const afterStars = Math.max(0, stars - REWARD_COST)

  return (
    <ModalShell
      open={open}
      eyebrow="Reward"
      title="อยากได้อะไรเอ่ยย?"
      disabledClose={redeeming}
      onClose={onClose}
    >
      <form className="ed-form" onSubmit={onSubmit}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderRadius: 'var(--r-sm)',
            border: '1px solid var(--line)',
            background: 'var(--bg-surface)',
            fontSize: '0.875rem',
            fontWeight: 600,
          }}
        >
          <span>ดาวตอนนี้: {stars} ★</span>
          <span>→</span>
          <span>หลังแลก: {afterStars} ★</span>
        </div>

        <div className="ed-field">
          <label className="ed-label" htmlFor="reward-text">
            ของรางวัลที่อยากได้ ({rewardText.length}/200)
          </label>
          <textarea
            id="reward-text"
            className="ed-textarea"
            maxLength={200}
            required
            placeholder="เช่น อยากให้... something ผมคิดไม่ออกแหะ ๆ"
            value={rewardText}
            onChange={(event) => setRewardText(event.target.value)}
          />
        </div>

        <div className="ed-modal-actions">
          <button
            type="button"
            className="ed-btn ed-btn-ghost ed-btn-sm"
            disabled={redeeming}
            onClick={onClose}
          >
            ยังไม่เอา
          </button>
          <button
            type="submit"
            className="ed-btn ed-btn-sm"
            disabled={redeeming || !rewardText.trim() || stars < REWARD_COST}
          >
            {redeeming ? 'กำลังแลก...' : `แลก ${REWARD_COST} ★`}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
