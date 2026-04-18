import { useEffect, useMemo, useRef, useState } from 'react'
import books from '../data/books.json'
import { WALLPAPERS, getWallpaperById } from '../data/wallpapers'
import Desktop from './Desktop'
import Window from './Window'
import Taskbar from './Taskbar'
import ContextMenu from './ContextMenu'
import BookSystem from './BookSystem'
import ToastCenter from './ToastCenter'
import QuickLauncher from './QuickLauncher'
import DesktopHud from './DesktopHud'

const PRESETS = {
  welcome: { title: 'Welcome.exe', width: 640, height: 400 },
  settings: { title: 'Settings.exe', width: 860, height: 560 },
  'all-books': { title: 'All Books', width: 860, height: 560 },
  authors: { title: 'Authors', width: 760, height: 520 },
  detail: { title: 'Book Detail', width: 760, height: 500 },
  daily: { title: 'DailyIssue.exe', width: 760, height: 520 },
  search: { title: 'Search.exe', width: 760, height: 520 },
  explorer: { title: 'Explorer.exe', width: 860, height: 560 },
  graph: { title: 'Graph View.exe', width: 940, height: 620 },
  insights: { title: 'Insights.exe', width: 900, height: 600 },
  'my-shelf': { title: 'My Shelf.exe', width: 860, height: 560 },
  reviews: { title: 'Review Desk.exe', width: 860, height: 560 },
  folder: { title: 'Folder', width: 590, height: 410 },
  properties: { title: 'Properties', width: 380, height: 260 },
  'desktop-properties': { title: 'Desktop Properties', width: 420, height: 260 },
}

const DEFAULT_PREFS = {
  wallpaperId: 'classic',
  wallpaperCycle: true,
  cycleSeconds: 35,
  iconStyle: 'classic',
  density: 'cozy',
  showScanlines: true,
  soundEnabled: true,
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max))
}

function dayKey(ts) {
  if (!ts) return null
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return null
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function computeReadingStreak(timestamps) {
  if (!timestamps.length) return 0
  const sorted = [...timestamps].sort((a, b) => b - a)
  const days = new Set(sorted.map((ts) => dayKey(ts)).filter(Boolean))
  if (!days.size) return 0

  let streak = 0
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)

  while (true) {
    const key = dayKey(cursor.getTime())
    if (!key || !days.has(key)) break
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return streak
}

function scoreMatch(value, query) {
  if (!query) return 1
  const text = value.toLowerCase()
  if (text === query) return 120
  if (text.startsWith(query)) return 90
  const index = text.indexOf(query)
  if (index >= 0) return Math.max(16, 72 - index * 2)
  return 0
}

function randomPosition() {
  return {
    x: 46 + Math.floor(Math.random() * 220),
    y: 42 + Math.floor(Math.random() * 120),
  }
}

function readJsonStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function serializeWindow(win) {
  const base = {
    id: win.id,
    singletonKey: win.singletonKey,
    type: win.type,
    title: win.title,
    x: Math.round(win.x),
    y: Math.round(win.y),
    width: win.width,
    height: win.height,
    minimized: Boolean(win.minimized),
    z: win.z,
  }

  if (win.type === 'detail') {
    return { ...base, data: { bookId: win.data?.book?.id || null } }
  }
  if (win.type === 'folder') {
    return { ...base, data: { path: win.data?.path || 'C:/' } }
  }
  if (win.type === 'properties') {
    return { ...base, data: { props: win.data?.props || {} } }
  }
  return { ...base, data: win.data || {} }
}

function hydrateWindow(saved, index) {
  const allowed = [
    'welcome',
    'settings',
    'all-books',
    'authors',
    'detail',
    'daily',
    'search',
    'explorer',
    'graph',
    'insights',
    'my-shelf',
    'reviews',
    'folder',
    'properties',
    'desktop-properties',
  ]
  if (!allowed.includes(saved.type)) return null

  const book = books.find((entry) => entry.id === saved?.data?.bookId) || books[0]
  const data =
    saved.type === 'detail'
      ? { book }
      : saved.type === 'folder'
      ? { path: saved?.data?.path || 'C:/' }
      : saved.type === 'properties'
      ? { props: saved?.data?.props || {} }
      : saved?.data || {}

  return {
    id: saved.id || `${saved.type}-restored-${index}`,
    singletonKey: saved.singletonKey || saved.type,
    type: saved.type,
    title: saved.title || PRESETS[saved.type]?.title || saved.type,
    x: typeof saved.x === 'number' ? saved.x : 64 + index * 12,
    y: typeof saved.y === 'number' ? saved.y : 64 + index * 10,
    width: saved.width || PRESETS[saved.type]?.width || 760,
    height: saved.height || PRESETS[saved.type]?.height || 520,
    minimized: Boolean(saved.minimized),
    z: saved.z || index + 1,
    data,
  }
}

function nextWallpaperId(currentId) {
  const idx = WALLPAPERS.findIndex((item) => item.id === currentId)
  if (idx < 0) return WALLPAPERS[0].id
  return WALLPAPERS[(idx + 1) % WALLPAPERS.length].id
}

export default function WindowManager({ sound, onCrash }) {
  const [windows, setWindows] = useState(() => {
    const workspace = readJsonStorage('penguinos95.workspace', {})
    const savedWindows = Array.isArray(workspace.windows) ? workspace.windows : []
    return savedWindows.map((item, idx) => hydrateWindow(item, idx)).filter(Boolean)
  })
  const [zCounter, setZCounter] = useState(() => {
    const workspace = readJsonStorage('penguinos95.workspace', {})
    const savedWindows = Array.isArray(workspace.windows) ? workspace.windows : []
    const maxZ = savedWindows.reduce((max, item) => Math.max(max, item?.z || 0), 20)
    return maxZ + 1
  })
  const [contextMenu, setContextMenu] = useState(null)
  const [message, setMessage] = useState('Ready')
  const [toasts, setToasts] = useState([])
  const [quickLauncherOpen, setQuickLauncherOpen] = useState(false)
  const [quickLauncherQuery, setQuickLauncherQuery] = useState('')
  const [recentLaunches, setRecentLaunches] = useState(() => readJsonStorage('penguinos95.recentLaunches', []))
  const [selectedBook, setSelectedBook] = useState(() => {
    const workspace = readJsonStorage('penguinos95.workspace', {})
    return books.find((item) => item.id === workspace.selectedBookId) || books[0]
  })
  const [authorFilter, setAuthorFilter] = useState(() => {
    const workspace = readJsonStorage('penguinos95.workspace', {})
    return workspace.authorFilter || 'All'
  })
  const [systemPrefs, setSystemPrefs] = useState(() => {
    try {
      const raw = localStorage.getItem('penguinos95.systemPrefs')
      return { ...DEFAULT_PREFS, ...(raw ? JSON.parse(raw) : {}) }
    } catch {
      return DEFAULT_PREFS
    }
  })
  const [bookPersonal, setBookPersonal] = useState(() => {
    try {
      const raw = localStorage.getItem('penguinos95.bookPersonal')
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })

  const dragRef = useRef(null)
  const openTargetRef = useRef(() => {})
  const achievementRef = useRef(new Set(readJsonStorage('penguinos95.seenAchievements', [])))

  const pushToast = (messageText, type = 'info', title = 'PenguinOS') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((curr) => [...curr, { id, message: messageText, type, title }])
    window.setTimeout(() => {
      setToasts((curr) => curr.filter((toast) => toast.id !== id))
    }, 3200)
  }

  const dismissToast = (id) => {
    setToasts((curr) => curr.filter((toast) => toast.id !== id))
  }

  useEffect(() => {
    localStorage.setItem('penguinos95.bookPersonal', JSON.stringify(bookPersonal))
  }, [bookPersonal])

  useEffect(() => {
    localStorage.setItem('penguinos95.recentLaunches', JSON.stringify(recentLaunches))
  }, [recentLaunches])

  useEffect(() => {
    localStorage.setItem('penguinos95.systemPrefs', JSON.stringify(systemPrefs))
    sound.setEnabled(systemPrefs.soundEnabled)
  }, [sound, systemPrefs])

  useEffect(() => {
    const payload = {
      selectedBookId: selectedBook?.id || books[0].id,
      authorFilter,
      windows: windows.map((win) => serializeWindow(win)),
    }
    localStorage.setItem('penguinos95.workspace', JSON.stringify(payload))
  }, [windows, selectedBook, authorFilter])

  useEffect(() => {
    if (!systemPrefs.wallpaperCycle) return undefined
    const timer = window.setInterval(() => {
      setSystemPrefs((curr) => ({ ...curr, wallpaperId: nextWallpaperId(curr.wallpaperId) }))
    }, Math.max(10, systemPrefs.cycleSeconds) * 1000)
    return () => window.clearInterval(timer)
  }, [systemPrefs.wallpaperCycle, systemPrefs.cycleSeconds])

  const shelfStats = useMemo(() => {
    const rows = books.map((book) => ({
      book,
      meta: bookPersonal[book.id] || { read: false, rating: 0, review: '' },
    }))
    const readRows = rows.filter((row) => row.meta.read)
    const ratedRows = rows.filter((row) => (row.meta.rating || 0) > 0)
    const reviewedRows = rows.filter((row) => (row.meta.review || '').trim())
    const averageRating = ratedRows.length
      ? (ratedRows.reduce((sum, item) => sum + (item.meta.rating || 0), 0) / ratedRows.length).toFixed(1)
      : '0.0'

    const readTimes = readRows.map((row) => row.meta.readAt || row.meta.updatedAt).filter(Boolean)
    const streak = computeReadingStreak(readTimes)
    const lastRead = readTimes.length ? Math.max(...readTimes) : null

    const achievements = []
    if (readRows.length >= 1) achievements.push('First Penguin')
    if (readRows.length >= 10) achievements.push('Ten Classics')
    if (readRows.length >= 25) achievements.push('Quarter Stack')
    if (streak >= 3) achievements.push('3-Day Streak')
    if (streak >= 7) achievements.push('7-Day Streak')
    if (reviewedRows.length >= 5) achievements.push('Critic Mode')
    if (ratedRows.length >= 12) achievements.push('Rating Archivist')

    return {
      read: readRows.length,
      total: books.length,
      rated: ratedRows.length,
      reviewed: reviewedRows.length,
      averageRating,
      streak,
      lastRead,
      achievements,
    }
  }, [bookPersonal, books])

  useEffect(() => {
    const seen = achievementRef.current
    const unlocked = shelfStats.achievements.filter((name) => !seen.has(name))
    if (!unlocked.length) return

    unlocked.forEach((name) => seen.add(name))
    localStorage.setItem('penguinos95.seenAchievements', JSON.stringify(Array.from(seen)))
    pushToast(`Achievement unlocked: ${unlocked[0]}`, 'success', 'Milestone')
  }, [shelfStats.achievements])

  const launcherApps = useMemo(
    () => [
      { id: 'app-library', label: 'Library', target: { type: 'all-books' }, kind: 'App' },
      { id: 'app-shelf', label: 'My Shelf', target: { type: 'my-shelf' }, kind: 'App' },
      { id: 'app-reviews', label: 'Review Desk', target: { type: 'reviews' }, kind: 'App' },
      { id: 'app-explorer', label: 'Explorer', target: { type: 'explorer' }, kind: 'App' },
      { id: 'app-graph', label: 'Graph View', target: { type: 'graph' }, kind: 'App' },
      { id: 'app-insights', label: 'Insights', target: { type: 'insights' }, kind: 'App' },
      { id: 'app-search', label: 'Search', target: { type: 'search' }, kind: 'App' },
      { id: 'app-daily', label: 'Daily Issue', target: { type: 'daily' }, kind: 'App' },
      { id: 'app-settings', label: 'Settings', target: { type: 'settings' }, kind: 'App' },
    ],
    [],
  )

  const bookById = useMemo(() => new Map(books.map((book) => [book.id, book])), [books])

  const quickLauncherResults = useMemo(() => {
    const q = quickLauncherQuery.trim().toLowerCase()
    const appMatches = launcherApps
      .map((item) => ({
        ...item,
        score: scoreMatch(item.label, q),
      }))
      .filter((item) => item.score > 0)

    const bookMatches = books
      .map((book) => {
        const titleScore = scoreMatch(book.title, q)
        const authorScore = scoreMatch(book.author, q) * 0.8
        const tagScore = scoreMatch((book.tags || []).join(' '), q) * 0.7
        const moodScore = scoreMatch((book.moods || []).join(' '), q) * 0.5
        const score = Math.max(titleScore, authorScore, tagScore, moodScore)
        return {
          id: `book-${book.id}`,
          label: `${book.title} — ${book.author}`,
          kind: 'Book',
          target: { type: 'detail', book },
          score,
        }
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 16)

    const sortedApps = appMatches.sort((a, b) => b.score - a.score)

    if (!q && recentLaunches.length) {
      const recentItems = recentLaunches
        .map((entry) => {
          if (entry.kind === 'Book') {
            const book = bookById.get(entry.bookId)
            if (!book) return null
            return {
              id: `recent-book-${book.id}`,
              label: `${book.title} — ${book.author}`,
              kind: 'Recent',
              target: { type: 'detail', book },
              score: 130,
            }
          }
          return {
            id: `recent-app-${entry.targetType}`,
            label: entry.label,
            kind: 'Recent',
            target: { type: entry.targetType },
            score: 125,
          }
        })
        .filter(Boolean)
        .slice(0, 6)

      return [...recentItems, ...sortedApps, ...bookMatches].slice(0, 26)
    }

    return [...sortedApps, ...bookMatches].slice(0, 26)
  }, [bookById, books, launcherApps, quickLauncherQuery, recentLaunches])

  const rememberLaunch = (item) => {
    setRecentLaunches((curr) => {
      const identity = item.kind === 'Book' ? `book-${item.target?.book?.id}` : `app-${item.target?.type}`
      const next = [
        {
          id: identity,
          label: item.kind === 'Book' ? item.target.book.title : item.label,
          kind: item.kind === 'Book' ? 'Book' : 'App',
          bookId: item.target?.book?.id || null,
          targetType: item.target?.type || 'all-books',
          launchedAt: Date.now(),
        },
        ...curr.filter((entry) => entry.id !== identity),
      ]
      return next.slice(0, 14)
    })
  }

  const rememberTargetLaunch = (config) => {
    if (!config) return
    if (config.type === 'detail' && config.data?.book) {
      rememberLaunch({
        kind: 'Book',
        label: config.data.book.title,
        target: { type: 'detail', book: config.data.book },
      })
      return
    }

    if (['properties', 'desktop-properties', 'folder'].includes(config.type)) return
    rememberLaunch({
      kind: 'App',
      label: PRESETS[config.type]?.title || config.title || config.type,
      target: { type: config.type },
    })
  }

  const handleQuickLauncherSelect = (item) => {
    setQuickLauncherOpen(false)
    setQuickLauncherQuery('')
    openTarget(item.target)
  }

  const updateBookPersonal = (bookId, patch) => {
    setBookPersonal((curr) => {
      const now = Date.now()
      const prev = curr[bookId] || { read: false, rating: 0, review: '' }
      const nextReadAt =
        typeof patch.read === 'boolean' ? (patch.read ? now : null) : prev.readAt || null

      return {
        ...curr,
        [bookId]: {
          read: false,
          rating: 0,
          review: '',
          ...(curr[bookId] || {}),
          ...patch,
          readAt: nextReadAt,
          updatedAt: now,
        },
      }
    })
  }

  const updateSystemPrefs = (patch) => {
    setSystemPrefs((curr) => ({ ...curr, ...patch }))
  }

  const resetPersonalData = () => {
    setBookPersonal({})
    pushToast('Personal shelf data reset.', 'warn', 'Library')
  }

  const activeWallpaper = useMemo(() => getWallpaperById(systemPrefs.wallpaperId), [systemPrefs.wallpaperId])
  const recommendation = useMemo(() => {
    const rows = books.map((book) => ({ book, meta: bookPersonal[book.id] || {} }))
    const readRows = rows.filter((row) => row.meta.read)

    const tagWeights = {}
    readRows.forEach(({ book, meta }) => {
      const ratingBoost = (meta.rating || 3) / 3
      ;(book.tags || []).forEach((tag) => {
        tagWeights[tag] = (tagWeights[tag] || 0) + ratingBoost
      })
    })

    const unread = rows.filter((row) => !row.meta.read).map((row) => row.book)
    if (!unread.length) return null

    const scored = unread.map((book) => {
      const score = (book.tags || []).reduce((sum, tag) => sum + (tagWeights[tag] || 0), 0)
      return { book, score }
    })

    scored.sort((a, b) => b.score - a.score)
    return scored[0]?.book || unread[0]
  }, [bookPersonal, books])

  const activeId = useMemo(() => {
    const visible = windows.filter((w) => !w.minimized)
    return visible.sort((a, b) => b.z - a.z)[0]?.id
  }, [windows])

  const postMessage = (text) => {
    setMessage(text)
    setTimeout(() => setMessage('Ready'), 1800)
  }

  const ensureCrashThreshold = (nextWindows) => {
    const openCount = nextWindows.filter((w) => !w.minimized).length
    if (openCount >= 14) {
      sound.error()
      onCrash()
      return true
    }
    return false
  }

  const focusWindow = (id) => {
    sound.click()
    setZCounter((prev) => {
      const next = prev + 1
      setWindows((curr) => curr.map((w) => (w.id === id ? { ...w, z: next, minimized: false } : w)))
      return next
    })
  }

  const closeWindow = (id) => {
    sound.click()
    setWindows((curr) => curr.filter((w) => w.id !== id))
  }

  const minimizeWindow = (id) => {
    sound.click()
    setWindows((curr) => curr.map((w) => (w.id === id ? { ...w, minimized: true } : w)))
  }

  const toggleWindow = (id) => {
    const target = windows.find((w) => w.id === id)
    if (!target) return
    if (target.minimized) {
      focusWindow(id)
      return
    }
    minimizeWindow(id)
  }

  const resolveWindowConfig = (target) => {
    if (target.type === 'random') {
      const pick = books[Math.floor(Math.random() * books.length)]
      setSelectedBook(pick)
      return {
        type: 'detail',
        title: `Book Detail: ${pick.title}`,
        data: { book: pick },
        singletonKey: 'detail',
      }
    }

    if (target.type === 'detail') {
      const book = target.book || selectedBook
      setSelectedBook(book)
      return {
        type: 'detail',
        title: `Book Detail: ${book.title}`,
        data: { book },
        singletonKey: 'detail',
      }
    }

    if (target.type === 'authors' && target.author) {
      setAuthorFilter(target.author)
    }

    if (target.type === 'folder') {
      return {
        type: 'folder',
        title: target.path,
        data: { path: target.path },
        singletonKey: `folder-${target.path}`,
      }
    }

    if (target.type === 'properties') {
      return {
        type: 'properties',
        title: `${target.title || 'Item'} Properties`,
        data: { props: target.props || target },
        singletonKey: `props-${target.title || 'generic'}-${Date.now()}`,
      }
    }

    const preset = PRESETS[target.type] || PRESETS['all-books']
    return {
      type: target.type,
      title: preset.title,
      data: target,
      singletonKey: target.type,
    }
  }

  const openTarget = (target) => {
    sound.resume()
    const config = resolveWindowConfig(target)
    rememberTargetLaunch(config)
    const existing = windows.find((w) => w.singletonKey === config.singletonKey)

    if (existing) {
      focusWindow(existing.id)
      return
    }

    const openDelay = 110 + Math.floor(Math.random() * 70)
    setTimeout(() => {
      setZCounter((prev) => {
        const next = prev + 1
        const preset = PRESETS[config.type] || PRESETS['all-books']
        const pos = randomPosition()
        const created = {
          id: `${config.type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          singletonKey: config.singletonKey,
          type: config.type,
          title: config.title,
          x: pos.x,
          y: pos.y,
          width: preset.width,
          height: preset.height,
          minimized: false,
          z: next,
          data: config.data,
        }

        setWindows((curr) => {
          const nextWindows = [...curr, created]
          if (!ensureCrashThreshold(nextWindows)) sound.open()
          return nextWindows
        })
        return next
      })
    }, openDelay)
  }

  useEffect(() => {
    openTargetRef.current = openTarget
  }, [openTarget])

  const cycleWallpaper = () => {
    setSystemPrefs((curr) => ({ ...curr, wallpaperId: nextWallpaperId(curr.wallpaperId) }))
    pushToast('Wallpaper switched.', 'info', 'Personalize')
  }

  const exportProfile = () => {
    const payload = {
      app: 'PenguinOS 95',
      version: 1,
      exportedAt: new Date().toISOString(),
      storage: {},
    }

    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith('penguinos95.')) continue
      payload.storage[key] = localStorage.getItem(key)
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `penguinos95-profile-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    pushToast('Profile exported.', 'success', 'Backup')
  }

  const importProfile = async (file) => {
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const storage = parsed?.storage
      if (!storage || typeof storage !== 'object') throw new Error('Invalid backup format')

      Object.entries(storage).forEach(([key, value]) => {
        if (key.startsWith('penguinos95.') && typeof value === 'string') {
          localStorage.setItem(key, value)
        }
      })

      const workspace = readJsonStorage('penguinos95.workspace', {})
      const restoredWindows = (Array.isArray(workspace.windows) ? workspace.windows : [])
        .map((item, idx) => hydrateWindow(item, idx))
        .filter(Boolean)
      const maxZ = restoredWindows.reduce((max, item) => Math.max(max, item?.z || 0), 20)
      setWindows(restoredWindows)
      setZCounter(maxZ + 1)
      setSelectedBook(books.find((item) => item.id === workspace.selectedBookId) || books[0])
      setAuthorFilter(workspace.authorFilter || 'All')
      setSystemPrefs({ ...DEFAULT_PREFS, ...readJsonStorage('penguinos95.systemPrefs', {}) })
      setBookPersonal(readJsonStorage('penguinos95.bookPersonal', {}))

      pushToast('Profile imported and restored.', 'success', 'Backup')
    } catch {
      pushToast('Could not import profile file.', 'warn', 'Backup')
    }
  }

  useEffect(() => {
    const seenWelcome = localStorage.getItem('penguinos95.welcomeShown')
    if (seenWelcome) return
    const timer = window.setTimeout(() => {
      openTarget({ type: 'welcome' })
      localStorage.setItem('penguinos95.welcomeShown', '1')
    }, 620)

    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      const tag = (event.target?.tagName || '').toLowerCase()
      const isTyping = tag === 'input' || tag === 'textarea' || event.target?.isContentEditable
      if (isTyping && event.key !== 'Escape') return

      if (event.key === 'Escape' && quickLauncherOpen) {
        setQuickLauncherOpen(false)
        return
      }

      if (event.ctrlKey && event.code === 'Space') {
        event.preventDefault()
        setQuickLauncherOpen(true)
        return
      }

      if (event.ctrlKey && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        openTargetRef.current({ type: 'search' })
      }

      if (event.ctrlKey && event.key === ',') {
        event.preventDefault()
        openTargetRef.current({ type: 'settings' })
      }

      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'g') {
        event.preventDefault()
        openTargetRef.current({ type: 'graph' })
      }

      if (event.altKey && event.key === '1') openTargetRef.current({ type: 'all-books' })
      if (event.altKey && event.key === '2') openTargetRef.current({ type: 'my-shelf' })
      if (event.altKey && event.key === '3') openTargetRef.current({ type: 'reviews' })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [quickLauncherOpen])

  const openContextMenu = (event, details = { scope: 'desktop' }) => {
    event.preventDefault()
    sound.click()

    if (details.scope === 'book') {
      const book = details.book
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        items: [
          {
            label: 'Open',
            onClick: () => {
              setSelectedBook(book)
              openTarget({ type: 'detail', book })
            },
          },
          { label: 'Properties', onClick: () => openTarget({ type: 'properties', title: book.title, props: book }) },
          {
            label: 'Delete',
            onClick: () => {
              sound.error()
              postMessage('Delete blocked by literary protection')
            },
          },
        ],
      })
      return
    }

    if (details.scope === 'desktop-icon' && details.icon) {
      const { icon } = details
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        items: [
          { label: 'Open', onClick: () => openTarget(icon.openTarget) },
          {
            label: 'Properties',
            onClick: () =>
              openTarget({
                type: 'properties',
                title: icon.label,
                props: { title: icon.label, author: 'Desktop Shortcut', isbn: `LNK-${icon.id}` },
              }),
          },
          {
            label: 'Delete',
            onClick: () => {
              sound.error()
              postMessage('Shortcut is protected by PenguinOS.')
            },
          },
        ],
      })
      return
    }

    setContextMenu({
      x: event.clientX,
      y: event.clientY,
      items: [
        { label: 'Open C:/', onClick: () => openTarget({ type: 'folder', path: 'C:/' }) },
        { label: 'Open Settings', onClick: () => openTarget({ type: 'settings' }) },
        { label: 'Rotate Wallpaper', onClick: cycleWallpaper },
        { label: 'Properties', onClick: () => openTarget({ type: 'desktop-properties' }) },
        {
          label: 'Delete',
          onClick: () => {
            sound.error()
            postMessage('Desktop cannot be deleted')
          },
        },
      ],
    })
  }

  const startDrag = (id, event) => {
    event.preventDefault()
    const target = windows.find((w) => w.id === id)
    if (!target) return
    focusWindow(id)

    const bounds = { width: window.innerWidth, height: window.innerHeight - 48 }

    dragRef.current = {
      id,
      offsetX: event.clientX - target.x,
      offsetY: event.clientY - target.y,
      targetX: target.x,
      targetY: target.y,
      raf: null,
    }

    const animate = () => {
      setWindows((curr) =>
        curr.map((w) => {
          if (w.id !== id) return w
          const dx = dragRef.current.targetX - w.x
          const dy = dragRef.current.targetY - w.y
          return { ...w, x: w.x + dx * 0.34, y: w.y + dy * 0.34 }
        }),
      )
      dragRef.current.raf = requestAnimationFrame(animate)
    }

    const onMove = (e) => {
      const rawX = e.clientX - dragRef.current.offsetX
      const rawY = e.clientY - dragRef.current.offsetY
      let x = clamp(rawX, 6, bounds.width - target.width - 6)
      let y = clamp(rawY, 6, bounds.height - target.height - 6)

      if (x < 20) x = Math.round(x * 0.72)
      if (y < 20) y = Math.round(y * 0.72)
      if (Math.abs(x - 8) < 10) x = 8
      if (Math.abs(y - 8) < 10) y = 8

      dragRef.current.targetX = x
      dragRef.current.targetY = y
    }

    const onUp = () => {
      if (dragRef.current?.raf) cancelAnimationFrame(dragRef.current.raf)
      dragRef.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    dragRef.current.raf = requestAnimationFrame(animate)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <main
      className={`noise-overlay desktop-bg relative h-full w-full overflow-hidden text-zinc-100 icon-theme-${systemPrefs.iconStyle} density-${systemPrefs.density} ${
        systemPrefs.showScanlines ? 'scanlines-enabled' : 'scanlines-disabled'
      }`}
      style={{
        '--wallpaper-url': `url(${activeWallpaper.src})`,
        '--accent-color': activeWallpaper.accent,
      }}
    >
      <Desktop onOpenTarget={openTarget} onContextMenu={openContextMenu} />
      <DesktopHud
        shelfStats={shelfStats}
        recommendation={recommendation}
        onOpenTarget={openTarget}
      />

      {windows
        .filter((win) => !win.minimized)
        .map((win) => (
          <Window
            key={win.id}
            win={win}
            active={win.id === activeId}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onDragStart={startDrag}
          >
            <BookSystem
              win={win}
              books={books}
              wallpapers={WALLPAPERS}
              systemPrefs={systemPrefs}
              authorFilter={authorFilter}
              setAuthorFilter={setAuthorFilter}
              selectedBook={selectedBook}
              setSelectedBook={setSelectedBook}
              bookPersonal={bookPersonal}
              onToggleRead={(bookId) => {
                const nextRead = !(bookPersonal[bookId]?.read || false)
                updateBookPersonal(bookId, { read: nextRead })
                pushToast(nextRead ? 'Marked as read.' : 'Marked as unread.', nextRead ? 'success' : 'info', 'My Shelf')
              }}
              onRate={(bookId, rating) => {
                updateBookPersonal(bookId, { rating })
                pushToast(`Rated ${rating}/5 stars.`, 'success', 'Review Desk')
              }}
              onReview={(bookId, review) => updateBookPersonal(bookId, { review })}
              onOpenTarget={openTarget}
              onRequestProperties={(props) => openTarget({ type: 'properties', title: props.title, props })}
              onBookContext={(event, book) => openContextMenu(event, { scope: 'book', book })}
              onUpdateSystemPrefs={updateSystemPrefs}
              onCycleWallpaper={cycleWallpaper}
              onResetPersonalData={resetPersonalData}
              onExportProfile={exportProfile}
              onImportProfile={importProfile}
              onToast={pushToast}
              shelfStats={shelfStats}
              recommendation={recommendation}
            />
          </Window>
        ))}

      <ContextMenu menu={contextMenu} onClose={() => setContextMenu(null)} />
      <QuickLauncher
        open={quickLauncherOpen}
        query={quickLauncherQuery}
        setQuery={setQuickLauncherQuery}
        results={quickLauncherResults}
        recentLaunches={recentLaunches}
        onSelect={handleQuickLauncherSelect}
        onClose={() => setQuickLauncherOpen(false)}
      />
      <ToastCenter toasts={toasts} onDismiss={dismissToast} />
      <Taskbar
        windows={windows}
        onToggleWindow={toggleWindow}
        onMenuAction={openTarget}
        message={message}
        shelfStats={shelfStats}
        wallpaperName={activeWallpaper.name}
        streak={shelfStats.streak}
      />
    </main>
  )
}
