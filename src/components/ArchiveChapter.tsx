import { Camera, Plus, Users } from 'lucide-react'
import { useMemo } from 'react'
import { formatThaiDate, getDayKey, getPhotoUrl } from '../lib/helpers'
import type { GalleryItem, GalleryPhoto, Quest, QuestMode } from '../types'

type ArchiveChapterProps = {
  quests: Quest[]
  getUserName: (id: number) => string
  onQuickCreatePhotoQuest: (mode: QuestMode) => void
}

export function ArchiveChapter({
  quests,
  getUserName,
  onQuickCreatePhotoQuest,
}: ArchiveChapterProps) {
  const grouped = useMemo(() => {
    const items: GalleryItem[] = []

    for (const quest of quests) {
      if (quest.questType !== 'photo') continue

      const photos: GalleryPhoto[] = []

      if (quest.questMode === 'couple') {
        if (quest.senderPhotoUrl) {
          photos.push({
            url: quest.senderPhotoUrl,
            submittedAt: quest.senderPhotoSubmittedAt ?? quest.createdAt,
            userId: quest.senderId,
            reason: quest.senderPhotoReason,
          })
        }
        if (quest.receiverPhotoUrl) {
          photos.push({
            url: quest.receiverPhotoUrl,
            submittedAt: quest.receiverPhotoSubmittedAt ?? quest.createdAt,
            userId: quest.receiverId,
            reason: quest.receiverPhotoReason,
          })
        }
      } else if (quest.photoUrl) {
        photos.push({
          url: quest.photoUrl,
          submittedAt: quest.photoSubmittedAt ?? quest.createdAt,
          userId: quest.receiverId,
          reason: quest.photoReason,
        })
      }

      if (photos.length === 0) continue

      const latestDate = photos
        .map((p) => p.submittedAt)
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0]

      items.push({
        quest,
        photos,
        sortDate: latestDate,
      })
    }

    items.sort(
      (a, b) =>
        new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime(),
    )

    const map = new Map<string, GalleryItem[]>()
    for (const item of items) {
      const key = getDayKey(item.sortDate)
      const list = map.get(key) ?? []
      list.push(item)
      map.set(key, list)
    }

    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]))
  }, [quests])

  return (
    <section aria-labelledby="archive-chapter-title">
      <div className="ed-section-head">
        <div>
          <span className="ed-eyebrow">Gallery</span>
          <h1 id="archive-chapter-title" className="ed-h2">
            Gallery ของเรา
          </h1>
          <p className="ed-h2-sub">
            รูปจาก Photo Quest และ Couple Photo Quest จะถูกรวมไว้ที่นี่แยกตามแต่ละวัน
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="ed-btn ed-btn-ghost ed-btn-sm"
            onClick={() => onQuickCreatePhotoQuest('solo')}
          >
            <Plus size={15} />
            <span>Photo Quest</span>
          </button>
          <button
            type="button"
            className="ed-btn ed-btn-sm"
            onClick={() => onQuickCreatePhotoQuest('couple')}
          >
            <Users size={15} />
            <span>Couple Photo Quest</span>
          </button>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="ed-empty">
          <Camera size={24} strokeWidth={1.4} />
          <h2 className="ed-empty-title">ยังไม่มีรูป</h2>
          <p className="ed-empty-sub">
            สร้างเควสถ่ายภาพคนเดียว หรือ ถ่ายแบบคู่
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="ed-btn ed-btn-ghost ed-btn-sm"
              onClick={() => onQuickCreatePhotoQuest('solo')}
            >
              <Plus size={15} />
              <span>Photo Quest</span>
            </button>
            <button
              type="button"
              className="ed-btn ed-btn-sm"
              onClick={() => onQuickCreatePhotoQuest('couple')}
            >
              <Users size={15} />
              <span>Couple Photo Quest</span>
            </button>
          </div>
        </div>
      ) : (
        <div>
          {grouped.map(([dayKey, items]) => (
            <div key={dayKey} className="ed-archive-group">
              <div className="ed-archive-date">
                <span>{dayKey}</span>
              </div>

              <div className="ed-archive-grid">
                {items.map(({ quest, photos }) => {
                  const isCouple = quest.questMode === 'couple'
                  const statusLabel =
                    quest.status === 'completed'
                      ? 'สำเร็จ'
                      : quest.status === 'review'
                        ? 'รอตรวจ'
                        : 'รอรูปอีกฝ่าย'

                  return (
                    <article key={quest.id} className="ed-card">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {isCouple ? (
                          <div className="ed-photo-pair">
                            {[quest.senderId, quest.receiverId].map((uid) => {
                              const found = photos.find((p) => p.userId === uid)
                              return (
                                <div key={uid} className="ed-photo-frame">
                                  {found ? (
                                    <a
                                      href={getPhotoUrl(found.url)}
                                      target="_blank"
                                      rel="noreferrer"
                                      aria-label={`เปิดภาพเต็มจาก ${getUserName(uid)}`}
                                    >
                                      <img
                                        src={getPhotoUrl(found.url)}
                                        alt={`${quest.title} — ${getUserName(uid)}`}
                                        loading="lazy" decoding="async"
                                      />
                                    </a>
                                  ) : (
                                    <div className="ed-photo-placeholder">
                                      <Camera size={16} />
                                      <span>รอรูปจาก {getUserName(uid)}</span>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <div className="ed-photo-frame">
                            <a
                              href={getPhotoUrl(photos[0].url)}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`เปิดภาพเต็ม: ${quest.title}`}
                            >
                              <img
                                src={getPhotoUrl(photos[0].url)}
                                alt={quest.title}
                                loading="lazy" decoding="async"
                              />
                            </a>
                          </div>
                        )}

                        <div className="ed-card-top">
                          <div>
                            <h2 className="ed-card-title">
                              {quest.icon} {quest.title}
                            </h2>
                            {quest.description && (
                              <p className="ed-card-desc">{quest.description}</p>
                            )}
                          </div>
                          <span className="ed-pill ed-pill-bright">
                            {statusLabel}
                          </span>
                        </div>

                        {photos.map((photo) =>
                          photo.reason ? (
                            <blockquote
                              key={`${quest.id}-${photo.userId}`}
                              className="ed-quote-note"
                            >
                              “{photo.reason}” — {getUserName(photo.userId)}
                            </blockquote>
                          ) : null,
                        )}
                      </div>

                      <div className="ed-card-footer">
                        <span className="ed-meta-row">
                          {isCouple
                            ? `${getUserName(quest.senderId)} × ${getUserName(quest.receiverId)}`
                            : `BY ${getUserName(quest.receiverId)}`}
                        </span>
                        <span className="ed-meta-row">
                          {formatThaiDate(photos[0].submittedAt)}
                        </span>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
