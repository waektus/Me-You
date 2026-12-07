import { ArrowUpRight, ImagePlus, Palette } from 'lucide-react'
import { formatThaiDate, getPhotoUrl } from '../lib/helpers'
import type { Artwork } from '../types'

type AtelierChapterProps = {
  artworks: Artwork[]
  getUserName: (id: number) => string
  onOpenArtModal: () => void
}

export function AtelierChapter({
  artworks,
  getUserName,
  onOpenArtModal,
}: AtelierChapterProps) {
  return (
    <section aria-labelledby="atelier-chapter-title">
      <div className="ed-section-head">
        <div>
          <span className="ed-eyebrow">Art</span>
          <h1 id="atelier-chapter-title" className="ed-h2">
            หอศิลป์ของเราสองคน
          </h1>
          <p className="ed-h2-sub">
            เอาภาพวาดมาเก็บไว้ที่นี้ซะแหะ ๆ
          </p>
        </div>

        <button type="button" className="ed-btn" onClick={onOpenArtModal}>
          <ImagePlus size={16} strokeWidth={1.8} />
          <span>เอารูปมาแขวน</span>
        </button>
      </div>

      {artworks.length === 0 ? (
        <div className="ed-empty">
          <Palette size={24} strokeWidth={1.4} />
          <h2 className="ed-empty-title">โห..โบ๋เบ๋เลยแบบนี้จะต้อง</h2>
          <p className="ed-empty-sub">
            หารูปน่ารัก ๆ มาแปะเป็นรูปแรกกันเถอะน้าาา
          </p>
          <button
            type="button"
            className="ed-btn ed-btn-ghost"
            onClick={onOpenArtModal}
          >
            <ImagePlus size={15} />
            <span>แขวนรูปแรก</span>
          </button>
        </div>
      ) : (
        <div className="ed-art-grid">
          {artworks.map((art) => (
            <article key={art.id} className="ed-art-card">
              <a
                href={getPhotoUrl(art.imageUrl)}
                target="_blank"
                rel="noreferrer"
                className="ed-art-media"
                aria-label={`เปิดดูภาพเต็ม: ${art.title}`}
              >
                <img
                  src={getPhotoUrl(art.imageUrl)}
                  alt={art.title}
                  loading="lazy"
                  decoding="async"
                />
              </a>

              <div className="ed-art-body">
                <div className="ed-card-top">
                  <h2 className="ed-art-title">{art.title}</h2>
                  <a
                    href={getPhotoUrl(art.imageUrl)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`ดูต้นฉบับ ${art.title}`}
                    style={{ color: 'var(--ink-secondary)', padding: 4 }}
                  >
                    <ArrowUpRight size={16} />
                  </a>
                </div>

                {art.description && (
                  <p className="ed-card-desc" style={{ margin: 0 }}>
                    {art.description}
                  </p>
                )}

                <div className="ed-meta-row" style={{ marginTop: 6 }}>
                  <span>โดย {getUserName(art.userId)}</span>
                  <span>·</span>
                  <span>{formatThaiDate(art.createdAt)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
