import { ArrowUpRight, Disc3, Music2, Plus } from 'lucide-react'
import { formatThaiDate, getSongCover } from '../lib/helpers'
import type { Song } from '../types'

type SoundChapterProps = {
  songs: Song[]
  getUserName: (id: number) => string
  onOpenSongModal: () => void
}

export function SoundChapter({
  songs,
  getUserName,
  onOpenSongModal,
}: SoundChapterProps) {
  return (
    <section aria-labelledby="sound-chapter-title">
      <div className="ed-section-head">
        <div>
          <span className="ed-eyebrow">Music</span>
          <h1 id="sound-chapter-title" className="ed-h2">
            ห้องเก็บเพลงของเราสองคน
          </h1>
          <p className="ed-h2-sub">
            เพลงไหนที่อยากแชร์ก็เอามาเก็บไว้ที่นี่ซะ
          </p>
        </div>

        <button type="button" className="ed-btn" onClick={onOpenSongModal}>
          <Plus size={16} strokeWidth={1.8} />
          <span>เอาเพลงมาเก็บ</span>
        </button>
      </div>

      {songs.length === 0 ? (
        <div className="ed-empty">
          <Disc3 size={24} strokeWidth={1.4} />
          <h2 className="ed-empty-title">ห้องนี้ยังเงียบอยู่เลยย</h2>
          <p className="ed-empty-sub">
            หาเพลงแรกมาเปิดห้องกันเถอะน้าาา
          </p>
          <button
            type="button"
            className="ed-btn ed-btn-ghost"
            onClick={onOpenSongModal}
          >
            <Plus size={15} />
            <span>เก็บเพลงแรก</span>
          </button>
        </div>
      ) : (
        <div className="ed-song-list">
          {songs.map((song, idx) => {
            const cover = getSongCover(song)
            const trackNo = String(idx + 1).padStart(2, '0')

            return (
              <article key={song.id} className="ed-song-row">
                <span className="ed-song-num">{trackNo}</span>

                <a
                  href={song.url}
                  target="_blank"
                  rel="noreferrer"
                  className="ed-song-cover"
                  aria-label={`เปิดฟังเพลง ${song.title}`}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={`${song.title} — ${song.artist}`}
                      loading="lazy"
                      decoding="async"
                      onError={(event) => {
                        const img = event.currentTarget
                        if (song.coverUrl && img.src !== song.coverUrl) {
                          img.src = song.coverUrl
                        } else {
                          img.style.display = 'none'
                        }
                      }}
                    />
                  ) : (
                    <Music2 size={24} strokeWidth={1.4} color="var(--ink-muted)" />
                  )}
                </a>

                <div style={{ minWidth: 0 }}>
                  <h2 className="ed-song-title">{song.title}</h2>
                  <p className="ed-song-artist">{song.artist}</p>

                  {song.message && (
                    <blockquote
                      className="ed-quote-note"
                      style={{ marginTop: 10, maxWidth: '58ch' }}
                    >
                      “{song.message}”
                    </blockquote>
                  )}

                  <div className="ed-meta-row" style={{ marginTop: 10 }}>
                    <span>แชร์โดย {getUserName(song.userId)}</span>
                    <span>·</span>
                    <span>{formatThaiDate(song.createdAt)}</span>
                  </div>
                </div>

                <div className="ed-song-action">
                  <a
                    href={song.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ed-btn ed-btn-ghost ed-btn-sm"
                  >
                    <span>ไปฟัง</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
