import { Gift, Lock, Sparkles } from 'lucide-react'
import { formatThaiDateTime, REWARD_COST } from '../lib/helpers'
import type { RewardRedemption, User } from '../types'

type VaultChapterProps = {
  currentUser?: User
  rewards: RewardRedemption[]
  getUserName: (id: number) => string
  onOpenRewardModal: () => void
}

export function VaultChapter({
  currentUser,
  rewards,
  getUserName,
  onOpenRewardModal,
}: VaultChapterProps) {
  const stars = currentUser?.stars ?? 0
  const unlocked = stars >= REWARD_COST
  const progress = Math.min(100, (stars / REWARD_COST) * 100)
  const remaining = Math.max(0, REWARD_COST - stars)

  return (
    <section aria-labelledby="vault-chapter-title">
      <div className="ed-section-head">
        <div>
          <span className="ed-eyebrow">Reward</span>
          <h1 id="vault-chapter-title" className="ed-h2">
            รางวัลของคนเก่งที่สุดในจักรวาลล!!
          </h1>
          <p className="ed-h2-sub">
            สะสมให้ครบ {REWARD_COST} ดาว แล้วเลือกเองได้เลยว่าอยากได้อะไร q(≧▽≦q)
          </p>
        </div>
      </div>

      <div className="ed-vault-hero">
        <div className="ed-vault-main">
          <div className="ed-vault-top">
            <div>
              <span className="ed-score-label" style={{ marginTop: 0 }}>
                ดาวสะสมของ {currentUser?.name ?? 'คุณ'}
              </span>
              <div className="ed-vault-big-num">
                {stars}
                <span className="ed-vault-denom"> / {REWARD_COST} ★</span>
              </div>
            </div>

            <div className="ed-score-star" aria-hidden="true">
              ★
            </div>
          </div>

          <div
            className="ed-progress-track"
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="ความคืบหน้าการสะสมดาวแลกรางวัล"
            style={{ height: 8 }}
          >
            <div
              className="ed-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="ed-card-desc" style={{ margin: 0 }}>
            {unlocked
              ? 'ครบ 30 ดาวแล้ว อยากได้อะไรก็เขียนเองได้เลย'
              : `อีก ${remaining} ดาว ก็จะเลือกรางวัลได้แล้วววพยายามเข้า!`}
          </p>
        </div>

        <div className="ed-vault-action">
          <span
            className={`ed-pill ${
              unlocked ? 'ed-pill-success' : ''
            }`}
          >
            {unlocked ? <Sparkles size={13} /> : <Lock size={13} />}
            {unlocked ? 'ปลดล็อกแล้ว' : `อีก ${remaining} ดาว`}
          </span>

          <button
            type="button"
            className="ed-btn ed-vault-btn"
            disabled={!unlocked}
            onClick={onOpenRewardModal}
          >
            <Gift size={16} strokeWidth={1.8} />
            <span>แลก {REWARD_COST} ดาว</span>
          </button>
        </div>
      </div>

      <div>
        <div className="ed-section-head" style={{ marginBottom: 14 }}>
          <h2 className="ed-h2" style={{ fontSize: '1.2rem' }}>
            ประวัติรางวัล
          </h2>
          <span className="ed-meta-row">{rewards.length} ครั้ง</span>
        </div>

        {rewards.length === 0 ? (
          <div className="ed-empty">
            <Gift size={24} strokeWidth={1.5} />
            <h3 className="ed-empty-title">ยังไม่เคยแลกรางวัล</h3>
            <p className="ed-empty-sub">
              สะสมครบ 30 ดาวเมื่อไหร่มาแลกรางวัลแรกกันเลย
            </p>
          </div>
        ) : (
          <div className="ed-ledger">
            {rewards.map((item) => (
              <article key={item.id} className="ed-ledger-row">
                <div>
                  <p className="ed-card-title" style={{ fontSize: '0.96rem' }}>
                    {item.reward}
                  </p>
                  <div className="ed-meta-row" style={{ marginTop: 4 }}>
                    <span>แลกโดย {getUserName(item.userId)}</span>
                    <span>·</span>
                    <span>{formatThaiDateTime(item.createdAt)}</span>
                  </div>
                </div>
                <span className="ed-points-badge">-{item.cost} ★</span>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
