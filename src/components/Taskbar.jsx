import { useEffect, useMemo, useState } from 'react'
import PenguinIcon from './PenguinIcon'

const menuItems = [
  { key: 'welcome', label: 'Welcome', target: { type: 'welcome' } },
  { key: 'library', label: 'Library', target: { type: 'all-books' } },
  { key: 'shelf', label: 'My Shelf', target: { type: 'my-shelf' } },
  { key: 'reviews', label: 'Review Desk', target: { type: 'reviews' } },
  { key: 'explorer', label: 'Explorer', target: { type: 'explorer' } },
  { key: 'graph', label: 'Graph View', target: { type: 'graph' } },
  { key: 'insights', label: 'Insights', target: { type: 'insights' } },
  { key: 'authors', label: 'Authors', target: { type: 'authors' } },
  { key: 'random', label: 'Random', target: { type: 'random' } },
  { key: 'daily', label: 'Daily Issue', target: { type: 'daily' } },
  { key: 'settings', label: 'Settings', target: { type: 'settings' } },
  { key: 'system', label: 'System', target: { type: 'folder', path: 'C:/System/' } },
]

export default function Taskbar({ windows, onToggleWindow, onMenuAction, message, shelfStats, wallpaperName, streak = 0 }) {
  const [time, setTime] = useState(() => new Date())
  const [openMenu, setOpenMenu] = useState(false)

  const productivity = useMemo(() => {
    const percent = shelfStats.total ? Math.round((shelfStats.read / shelfStats.total) * 100) : 0
    return `${percent}% read`
  }, [shelfStats.read, shelfStats.total])

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!openMenu) return undefined
    const onClickAway = () => setOpenMenu(false)
    window.addEventListener('click', onClickAway)
    return () => window.removeEventListener('click', onClickAway)
  }, [openMenu])

  return (
    <footer className="bevel-panel absolute bottom-0 left-0 right-0 z-[110] flex h-12 items-center gap-2 border-t border-zinc-700 bg-zinc-900 px-2">
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpenMenu((prev) => !prev)}
          title="Penguin Menu (Ctrl+K quick search)"
          className="penguin-button flex h-8 w-10 items-center justify-center px-0 py-0"
        >
          <PenguinIcon className="h-5 w-5" />
        </button>
        {openMenu && (
          <div className="absolute bottom-11 left-0 w-52 border border-zinc-800 bg-[#111] py-1 shadow-[2px_2px_0_#000]">
            <div className="absolute bottom-0 left-0 top-0 w-1 bg-[var(--accent-color)]" />
            {menuItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className="block w-full px-4 py-2 text-left text-xs text-zinc-200 transition hover:bg-zinc-800"
                onClick={() => {
                  onMenuAction(item.target)
                  setOpenMenu(false)
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 gap-1 overflow-x-auto">
        {windows.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => onToggleWindow(w.id)}
            className={`bevel-button whitespace-nowrap px-3 py-1 text-xs ${w.minimized ? 'opacity-70' : ''}`}
          >
            {w.title}
          </button>
        ))}
      </div>
      <div className="hidden text-[10px] text-zinc-500 lg:block">{wallpaperName}</div>
      <div className="hidden text-[10px] text-zinc-500 md:block">{productivity}</div>
      <div className="hidden text-[10px] text-zinc-500 lg:block">{streak}d streak</div>
      <div className="hidden text-[10px] text-zinc-500 xl:block">
        {shelfStats.averageRating}/5 ({shelfStats.rated} rated)
      </div>
      <div className="text-[10px] text-zinc-400">{message}</div>
      <div className="bevel-panel bg-zinc-800 px-2 py-1 text-xs">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
    </footer>
  )
}
