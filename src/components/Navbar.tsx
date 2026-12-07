import { AnimatePresence, motion } from 'framer-motion'
import { Bell, BellRing, Menu, X } from 'lucide-react'
import { useState } from 'react'
import type { Page, User } from '../types'

type NavItem = {
  id: Page
  label: string
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'quests', label: 'Quest' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'art', label: 'Art' },
  { id: 'music', label: 'Music' },
  { id: 'shop', label: 'Reward' },
]

type NavbarProps = {
  page: Page
  onNavigate: (page: Page) => void
  users: User[]
  currentUserId: number | null
  onSwitchUser: (userId: number) => void
  notificationPermission: NotificationPermission
  enablingNotifications: boolean
  onEnableNotifications: () => void
}

export function Navbar({
  page,
  onNavigate,
  users,
  currentUserId,
  onSwitchUser,
  notificationPermission,
  enablingNotifications,
  onEnableNotifications,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  function handleSelectPage(target: Page) {
    onNavigate(target)
    setDrawerOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <header className="ed-nav">
        <div className="ed-wrap ed-nav-inner">
          <button
            type="button"
            className="ed-brand"
            onClick={() => handleSelectPage('quests')}
            aria-label="Me & You หน้าหลัก"
          >
            <img src="/0x0.webp" alt="" className="ed-brand-logo" />
            <span className="ed-brand-word">Me &amp; You</span>
          </button>

          <nav className="ed-nav-links" aria-label="เมนูหลัก">
            {NAV_ITEMS.map((item) => {
              const active = page === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className="ed-nav-btn"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleSelectPage(item.id)}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="ed-nav-pill"
                      className="ed-nav-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    />
                  )}
                </button>
              )
            })}
          </nav>

          <div className="ed-nav-actions">
            <label className="ed-user-select-wrap" htmlFor="userSwitch">
              <span className="ed-user-dot" aria-hidden="true" />
              <span className="sr-only">เลือกผู้ใช้งาน</span>
              <select
                id="userSwitch"
                className="ed-user-select"
                value={currentUserId ?? ''}
                onChange={(event) => onSwitchUser(Number(event.target.value))}
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {user.stars}★
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className={`ed-icon-btn ${
                notificationPermission === 'granted' ? 'is-active' : ''
              }`}
              onClick={onEnableNotifications}
              disabled={currentUserId === null || enablingNotifications}
              aria-label={
                notificationPermission === 'granted'
                  ? 'เปิดการแจ้งเตือนแล้ว'
                  : 'เปิดการแจ้งเตือน'
              }
              title={
                notificationPermission === 'granted'
                  ? 'เปิดการแจ้งเตือนแล้ว'
                  : 'เปิดการแจ้งเตือน'
              }
            >
              {notificationPermission === 'granted' ? (
                <BellRing size={17} strokeWidth={1.8} />
              ) : (
                <Bell size={17} strokeWidth={1.8} />
              )}
            </button>

            <button
              type="button"
              className="ed-icon-btn ed-menu-toggle"
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
              onClick={() => setDrawerOpen((prev) => !prev)}
            >
              {drawerOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="ed-mobile-drawer"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ed-mobile-nav-item"
                aria-current={page === item.id ? 'page' : undefined}
                onClick={() => handleSelectPage(item.id)}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
