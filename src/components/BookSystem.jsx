import { useEffect, useMemo, useRef, useState } from 'react'
import { BarChart3, BookOpen, File, Folder, MonitorCog, Search, Skull, Sparkles, Sunrise } from 'lucide-react'
import BookCard from './BookCard'
import BookDetail from './BookDetail'
import CoverImage from './CoverImage'

function randomBooks(books, count) {
  const copy = [...books]
  copy.sort(() => Math.random() - 0.5)
  return copy.slice(0, count)
}

function fakeSize(seed) {
  return `${80 + ((seed * 73) % 920)} KB`
}

function getGenres(books) {
  return Array.from(new Set(books.flatMap((book) => book.tags || []))).sort()
}

function folderEntries(path, books) {
  if (path === 'C:/') {
    return [
      { id: 'authors', type: 'folder', label: 'Authors', target: { type: 'folder', path: 'C:/Authors/' }, icon: Folder },
      { id: 'books', type: 'folder', label: 'Books', target: { type: 'folder', path: 'C:/Books/' }, icon: Folder },
      { id: 'system', type: 'folder', label: 'System', target: { type: 'folder', path: 'C:/System/' }, icon: Folder },
      { id: 'secrets', type: 'folder', label: 'Secrets', target: { type: 'folder', path: 'C:/Secrets/' }, icon: Skull },
    ]
  }

  if (path === 'C:/System/') {
    return [
      { id: 'search-exe', type: 'app', label: 'Search.exe', target: { type: 'search' }, icon: Search },
      { id: 'daily-exe', type: 'app', label: 'DailyIssue.exe', target: { type: 'daily' }, icon: File },
      { id: 'books-exe', type: 'app', label: 'Books.exe', target: { type: 'all-books' }, icon: BookOpen },
      { id: 'explorer-exe', type: 'app', label: 'Explorer.exe', target: { type: 'explorer' }, icon: Folder },
      { id: 'graph-exe', type: 'app', label: 'GraphView.exe', target: { type: 'graph' }, icon: File },
      { id: 'insights-exe', type: 'app', label: 'Insights.exe', target: { type: 'insights' }, icon: BarChart3 },
      { id: 'shelf-exe', type: 'app', label: 'MyShelf.exe', target: { type: 'my-shelf' }, icon: File },
      { id: 'reviews-exe', type: 'app', label: 'ReviewDesk.exe', target: { type: 'reviews' }, icon: File },
      { id: 'settings-exe', type: 'app', label: 'Settings.exe', target: { type: 'settings' }, icon: MonitorCog },
      { id: 'welcome-exe', type: 'app', label: 'Welcome.exe', target: { type: 'welcome' }, icon: Sunrise },
    ]
  }

  if (path === 'C:/Authors/') {
    return Array.from(new Set(books.map((book) => book.author))).slice(0, 16).map((author, idx) => ({
      id: `author-${idx}`,
      type: 'app',
      label: `${author}.lnk`,
      target: { type: 'authors', author },
      icon: File,
    }))
  }

  if (path === 'C:/Books/') {
    return books.slice(0, 24).map((book) => ({
      id: `book-${book.id}`,
      type: 'book',
      label: `${book.title}.txt`,
      book,
      target: { type: 'detail', book },
      icon: File,
    }))
  }

  if (path === 'C:/Secrets/') {
    return [
      {
        id: 'fatal-note',
        type: 'app',
        label: 'fatal_error.log',
        target: { type: 'properties', title: 'Fatal Literary Error', props: { title: 'Kernel Poem Fault', isbn: 'SYS-404', author: 'PenguinOS' } },
        icon: File,
      },
    ]
  }

  return []
}

function sortShelf(items, mode) {
  const list = [...items]

  if (mode === 'read-first') return list.sort((a, b) => Number(Boolean(b.meta?.read)) - Number(Boolean(a.meta?.read)))
  if (mode === 'unread-first') return list.sort((a, b) => Number(Boolean(a.meta?.read)) - Number(Boolean(b.meta?.read)))
  if (mode === 'rating-desc') return list.sort((a, b) => (b.meta?.rating || 0) - (a.meta?.rating || 0))
  if (mode === 'rating-asc') return list.sort((a, b) => (a.meta?.rating || 0) - (b.meta?.rating || 0))
  if (mode === 'reviewed') return list.sort((a, b) => Number(Boolean((b.meta?.review || '').trim())) - Number(Boolean((a.meta?.review || '').trim())))
  if (mode === 'recent') return list.sort((a, b) => (b.meta?.updatedAt || 0) - (a.meta?.updatedAt || 0))

  return list
}

function sortExploreRows(rows, mode) {
  const list = [...rows]
  if (mode === 'title') return list.sort((a, b) => a.book.title.localeCompare(b.book.title))
  if (mode === 'author') return list.sort((a, b) => a.book.author.localeCompare(b.book.author))
  if (mode === 'year-new') return list.sort((a, b) => b.book.year - a.book.year)
  if (mode === 'year-old') return list.sort((a, b) => a.book.year - b.book.year)
  if (mode === 'rating') return list.sort((a, b) => (b.meta.rating || 0) - (a.meta.rating || 0))
  if (mode === 'recent') return list.sort((a, b) => (b.meta.updatedAt || 0) - (a.meta.updatedAt || 0))
  return list
}

function readLocalState(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function buildGraphData(books, bookPersonal, layout = {}, limit = 56) {
  const subset = books.slice(0, limit)
  const tags = Array.from(new Set(subset.map((book) => (book.tags?.[0] || 'misc').toLowerCase()))).slice(0, 7)
  const centers = tags.map((tag, idx) => {
    const angle = (Math.PI * 2 * idx) / Math.max(1, tags.length)
    return { tag, x: 50 + Math.cos(angle) * 32, y: 50 + Math.sin(angle) * 28 }
  })

  const nodes = subset.map((book, idx) => {
    const tag = (book.tags?.[0] || 'misc').toLowerCase()
    const center = centers.find((c) => c.tag === tag) || { x: 50, y: 50 }
    const a = ((idx * 73) % 360) * (Math.PI / 180)
    const r = 8 + (idx % 9) * 1.4
    const x = Math.max(6, Math.min(94, center.x + Math.cos(a) * r))
    const y = Math.max(6, Math.min(94, center.y + Math.sin(a) * r))
    const override = layout[book.id]
    return {
      ...book,
      x: typeof override?.x === 'number' ? override.x : x,
      y: typeof override?.y === 'number' ? override.y : y,
      read: Boolean(bookPersonal[book.id]?.read),
      rating: bookPersonal[book.id]?.rating || 0,
    }
  })

  const edges = []
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i]
      const b = nodes[j]
      const sharedTag = (a.tags || []).some((tag) => (b.tags || []).includes(tag))
      if (a.author === b.author || sharedTag) {
        edges.push({ a: a.id, b: b.id, strong: a.author === b.author })
      }
      if (edges.length > 190) break
    }
    if (edges.length > 190) break
  }

  return { nodes, edges }
}

export default function BookSystem({
  win,
  books,
  wallpapers,
  systemPrefs,
  authorFilter,
  setAuthorFilter,
  selectedBook,
  setSelectedBook,
  bookPersonal,
  onToggleRead,
  onRate,
  onReview,
  onOpenTarget,
  onRequestProperties,
  onBookContext,
  onUpdateSystemPrefs,
  onCycleWallpaper,
  onResetPersonalData,
  onExportProfile,
  onImportProfile,
  onToast,
  shelfStats,
  recommendation,
}) {
  const [search, setSearch] = useState(() => readLocalState('penguinos95.search', ''))
  const [daily] = useState(() => randomBooks(books, 3))
  const [shelfSort, setShelfSort] = useState(() => readLocalState('penguinos95.shelfSort', 'read-first'))
  const [reviewQuery, setReviewQuery] = useState(() => readLocalState('penguinos95.reviewQuery', ''))
  const [exploreAuthor, setExploreAuthor] = useState(() => readLocalState('penguinos95.exploreAuthor', 'All'))
  const [exploreGenre, setExploreGenre] = useState(() => readLocalState('penguinos95.exploreGenre', 'All'))
  const [exploreQuery, setExploreQuery] = useState(() => readLocalState('penguinos95.exploreQuery', ''))
  const [exploreStatus, setExploreStatus] = useState(() => readLocalState('penguinos95.exploreStatus', 'all'))
  const [exploreSort, setExploreSort] = useState(() => readLocalState('penguinos95.exploreSort', 'title'))
  const [exploreView, setExploreView] = useState(() => readLocalState('penguinos95.exploreView', 'grid'))
  const [graphView, setGraphView] = useState(() => readLocalState('penguinos95.graphView', { scale: 1, x: 0, y: 0 }))
  const [graphLayout, setGraphLayout] = useState(() => readLocalState('penguinos95.graphLayout', {}))
  const [graphFocusId, setGraphFocusId] = useState(() => readLocalState('penguinos95.graphFocusId', null))
  const [graphTagFilter, setGraphTagFilter] = useState(() => readLocalState('penguinos95.graphTagFilter', 'All'))
  const [graphQuery, setGraphQuery] = useState(() => readLocalState('penguinos95.graphQuery', ''))
  const graphDragRef = useRef(null)
  const graphNodeDragRef = useRef(null)
  const graphCanvasRef = useRef(null)
  const profileImportRef = useRef(null)

  const authors = useMemo(() => ['All', ...Array.from(new Set(books.map((book) => book.author))).sort()], [books])
  const genres = useMemo(() => ['All', ...getGenres(books)], [books])

  const filteredBooks = useMemo(() => {
    if (!search.trim()) return books
    const q = search.toLowerCase()
    return books.filter(
      (book) =>
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.tags.join(' ').toLowerCase().includes(q) ||
        book.moods.join(' ').toLowerCase().includes(q),
    )
  }, [books, search])

  const shelfBooks = useMemo(() => {
    const rows = books.map((book) => ({ book, meta: bookPersonal[book.id] || { read: false, rating: 0, review: '' } }))
    return sortShelf(rows, shelfSort)
  }, [books, bookPersonal, shelfSort])

  const reviewRows = useMemo(() => {
    const q = reviewQuery.trim().toLowerCase()
    return books.filter((book) => {
      if (!q) return true
      return book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q)
    })
  }, [books, reviewQuery])

  const exploreRows = useMemo(() => {
    const rows = books.map((book) => ({
      book,
      meta: bookPersonal[book.id] || { read: false, rating: 0, review: '' },
    }))

    const filtered = rows.filter(({ book, meta }) => {
      if (exploreAuthor !== 'All' && book.author !== exploreAuthor) return false
      if (exploreGenre !== 'All' && !(book.tags || []).includes(exploreGenre)) return false
      if (exploreStatus === 'read' && !meta.read) return false
      if (exploreStatus === 'unread' && meta.read) return false
      if (exploreStatus === 'rated' && (meta.rating || 0) === 0) return false
      if (exploreStatus === 'reviewed' && !(meta.review || '').trim()) return false
      if (exploreQuery.trim()) {
        const q = exploreQuery.toLowerCase()
        const hay = `${book.title} ${book.author} ${(book.tags || []).join(' ')} ${(book.moods || []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return sortExploreRows(filtered, exploreSort)
  }, [bookPersonal, books, exploreAuthor, exploreGenre, exploreQuery, exploreSort, exploreStatus])

  const graphData = useMemo(() => buildGraphData(books, bookPersonal, graphLayout), [books, bookPersonal, graphLayout])
  const graphTags = useMemo(() => ['All', ...Array.from(new Set(graphData.nodes.flatMap((node) => node.tags || []))).sort()], [graphData.nodes])
  const graphVisibleNodes = useMemo(() => {
    return graphData.nodes.filter((node) => {
      if (graphTagFilter !== 'All' && !(node.tags || []).includes(graphTagFilter)) return false
      if (graphQuery.trim()) {
        const q = graphQuery.toLowerCase()
        const hay = `${node.title} ${node.author} ${(node.tags || []).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [graphData.nodes, graphTagFilter, graphQuery])
  const graphVisibleIdSet = useMemo(() => new Set(graphVisibleNodes.map((node) => node.id)), [graphVisibleNodes])
  const graphVisibleEdges = useMemo(
    () => graphData.edges.filter((edge) => graphVisibleIdSet.has(edge.a) && graphVisibleIdSet.has(edge.b)),
    [graphData.edges, graphVisibleIdSet],
  )
  const insights = useMemo(() => {
    const rows = books.map((book) => ({ book, meta: bookPersonal[book.id] || { read: false, rating: 0, review: '' } }))
    const readRows = rows.filter((row) => row.meta.read)
    const ratedRows = rows.filter((row) => (row.meta.rating || 0) > 0)

    const tagScores = {}
    const authorScores = {}
    const ratingBins = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 }

    rows.forEach(({ book, meta }) => {
      ;(book.tags || []).forEach((tag) => {
        if (!tagScores[tag]) tagScores[tag] = { read: 0, total: 0 }
        tagScores[tag].total += 1
        if (meta.read) tagScores[tag].read += 1
      })

      if (!authorScores[book.author]) authorScores[book.author] = { read: 0, total: 0 }
      authorScores[book.author].total += 1
      if (meta.read) authorScores[book.author].read += 1

      if ((meta.rating || 0) > 0) ratingBins[String(meta.rating)] += 1
    })

    const topTags = Object.entries(tagScores)
      .map(([name, stats]) => ({ name, percent: stats.total ? Math.round((stats.read / stats.total) * 100) : 0 }))
      .sort((a, b) => b.percent - a.percent)
      .slice(0, 8)

    const topAuthors = Object.entries(authorScores)
      .map(([name, stats]) => ({ name, percent: stats.total ? Math.round((stats.read / stats.total) * 100) : 0 }))
      .sort((a, b) => b.percent - a.percent)
      .slice(0, 8)

    const recentActivity = rows
      .filter((row) => row.meta.updatedAt)
      .sort((a, b) => (b.meta.updatedAt || 0) - (a.meta.updatedAt || 0))
      .slice(0, 8)

    return {
      readCount: readRows.length,
      ratedCount: ratedRows.length,
      reviewedCount: rows.filter((row) => (row.meta.review || '').trim()).length,
      avgRating: ratedRows.length
        ? (ratedRows.reduce((sum, row) => sum + (row.meta.rating || 0), 0) / ratedRows.length).toFixed(2)
        : '0.00',
      ratingBins,
      topTags,
      topAuthors,
      recentActivity,
    }
  }, [books, bookPersonal])
  const iconStyleOptions = ['classic', 'neon', 'minimal']
  const densityOptions = ['cozy', 'compact']

  const clampScale = (value) => Math.max(0.55, Math.min(2.8, value))

  const zoomGraph = (factor) => {
    setGraphView((curr) => ({ ...curr, scale: clampScale(curr.scale * factor) }))
  }

  const resetGraphView = () => {
    setGraphView({ scale: 1, x: 0, y: 0 })
  }

  const fitGraphView = () => {
    setGraphView({ scale: 0.9, x: 0, y: 0 })
  }

  const onGraphWheel = (event) => {
    event.preventDefault()
    const factor = event.deltaY < 0 ? 1.12 : 0.9
    zoomGraph(factor)
  }

  const onGraphPanStart = (event) => {
    if (event.button !== 0) return
    if (event.target.closest('.graph-node')) return
    graphDragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      baseX: graphView.x,
      baseY: graphView.y,
    }

    const onMove = (moveEvent) => {
      if (!graphDragRef.current) return
      const dx = moveEvent.clientX - graphDragRef.current.startX
      const dy = moveEvent.clientY - graphDragRef.current.startY
      setGraphView((curr) => ({ ...curr, x: graphDragRef.current.baseX + dx, y: graphDragRef.current.baseY + dy }))
    }

    const onUp = () => {
      graphDragRef.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const screenToGraph = (clientX, clientY) => {
    const rect = graphCanvasRef.current?.getBoundingClientRect()
    if (!rect) return { x: 50, y: 50 }
    const x = ((clientX - rect.left - graphView.x) / Math.max(0.1, graphView.scale) / rect.width) * 100
    const y = ((clientY - rect.top - graphView.y) / Math.max(0.1, graphView.scale) / rect.height) * 100
    return { x: Math.max(1, Math.min(99, x)), y: Math.max(1, Math.min(99, y)) }
  }

  const onGraphNodeDragStart = (node, event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    setGraphFocusId(node.id)
    graphNodeDragRef.current = { id: node.id }

    const onMove = (moveEvent) => {
      const world = screenToGraph(moveEvent.clientX, moveEvent.clientY)
      setGraphLayout((curr) => ({ ...curr, [node.id]: { x: world.x, y: world.y } }))
    }

    const onUp = () => {
      graphNodeDragRef.current = null
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  useEffect(() => {
    localStorage.setItem('penguinos95.search', JSON.stringify(search))
  }, [search])

  useEffect(() => {
    localStorage.setItem('penguinos95.shelfSort', JSON.stringify(shelfSort))
  }, [shelfSort])

  useEffect(() => {
    localStorage.setItem('penguinos95.reviewQuery', JSON.stringify(reviewQuery))
  }, [reviewQuery])

  useEffect(() => {
    localStorage.setItem('penguinos95.exploreAuthor', JSON.stringify(exploreAuthor))
    localStorage.setItem('penguinos95.exploreGenre', JSON.stringify(exploreGenre))
    localStorage.setItem('penguinos95.exploreQuery', JSON.stringify(exploreQuery))
    localStorage.setItem('penguinos95.exploreStatus', JSON.stringify(exploreStatus))
    localStorage.setItem('penguinos95.exploreSort', JSON.stringify(exploreSort))
    localStorage.setItem('penguinos95.exploreView', JSON.stringify(exploreView))
  }, [exploreAuthor, exploreGenre, exploreQuery, exploreSort, exploreStatus, exploreView])

  useEffect(() => {
    localStorage.setItem('penguinos95.graphView', JSON.stringify(graphView))
  }, [graphView])

  useEffect(() => {
    localStorage.setItem('penguinos95.graphLayout', JSON.stringify(graphLayout))
  }, [graphLayout])

  useEffect(() => {
    localStorage.setItem('penguinos95.graphFocusId', JSON.stringify(graphFocusId))
  }, [graphFocusId])

  useEffect(() => {
    localStorage.setItem('penguinos95.graphTagFilter', JSON.stringify(graphTagFilter))
    localStorage.setItem('penguinos95.graphQuery', JSON.stringify(graphQuery))
  }, [graphTagFilter, graphQuery])

  if (win.type === 'welcome') {
    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <p className="font-serif text-4xl text-zinc-100">Welcome to PenguinOS 95 Final Edition</p>
          <p className="text-sm text-zinc-400">
            Your reading OS is now fully personalized. Shortcuts: <span className="text-zinc-200">Ctrl+K</span> quick search,
            <span className="text-zinc-200"> Ctrl+,</span> settings, <span className="text-zinc-200">Ctrl+Shift+G</span> graph.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button type="button" className="bevel-button flex items-center gap-2 px-3 py-2 text-xs" onClick={() => onOpenTarget({ type: 'all-books' })}>
            <BookOpen size={14} /> Open Library
          </button>
          <button type="button" className="bevel-button flex items-center gap-2 px-3 py-2 text-xs" onClick={() => onOpenTarget({ type: 'my-shelf' })}>
            <Sparkles size={14} /> Open My Shelf
          </button>
          <button type="button" className="bevel-button flex items-center gap-2 px-3 py-2 text-xs" onClick={() => onOpenTarget({ type: 'graph' })}>
            <Folder size={14} /> Open Graph View
          </button>
          <button type="button" className="bevel-button flex items-center gap-2 px-3 py-2 text-xs" onClick={() => onOpenTarget({ type: 'settings' })}>
            <MonitorCog size={14} /> Personalize OS
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 text-xs">
          <div className="inset-panel p-2">Read: {shelfStats.read}/{shelfStats.total}</div>
          <div className="inset-panel p-2">Rated: {shelfStats.rated}</div>
          <div className="inset-panel p-2">Streak: {shelfStats.streak} day(s)</div>
          <div className="inset-panel p-2">Average: {shelfStats.averageRating}/5</div>
        </div>
        {recommendation && (
          <button
            type="button"
            className="bevel-button w-full px-3 py-2 text-left text-xs"
            onClick={() => {
              setSelectedBook(recommendation)
              onOpenTarget({ type: 'detail', book: recommendation })
            }}
          >
            Recommended Next: {recommendation.title} by {recommendation.author}
          </button>
        )}
        <div className="inset-panel p-2 text-xs">Achievements unlocked: {shelfStats.achievements.length}</div>
      </div>
    )
  }

  if (win.type === 'settings') {
    return (
      <div className="grid h-full grid-cols-1 gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <div className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Visual Profile</p>
            <div className="space-y-1">
              {iconStyleOptions.map((style) => (
                <button
                  key={style}
                  type="button"
                  className={`explorer-chip w-full text-left ${systemPrefs.iconStyle === style ? 'is-active' : ''}`}
                  onClick={() => onUpdateSystemPrefs({ iconStyle: style })}
                >
                  Icon Style: {style}
                </button>
              ))}
            </div>
          </div>

          <div className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Density</p>
            <div className="space-y-1">
              {densityOptions.map((style) => (
                <button
                  key={style}
                  type="button"
                  className={`explorer-chip w-full text-left ${systemPrefs.density === style ? 'is-active' : ''}`}
                  onClick={() => onUpdateSystemPrefs({ density: style })}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="explorer-panel p-2 space-y-1">
            <button
              type="button"
              className={`explorer-chip w-full text-left ${systemPrefs.wallpaperCycle ? 'is-active' : ''}`}
              onClick={() => onUpdateSystemPrefs({ wallpaperCycle: !systemPrefs.wallpaperCycle })}
            >
              Wallpaper Auto-Cycle: {systemPrefs.wallpaperCycle ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              className={`explorer-chip w-full text-left ${systemPrefs.showScanlines ? 'is-active' : ''}`}
              onClick={() => onUpdateSystemPrefs({ showScanlines: !systemPrefs.showScanlines })}
            >
              CRT Scanlines: {systemPrefs.showScanlines ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              className={`explorer-chip w-full text-left ${systemPrefs.soundEnabled ? 'is-active' : ''}`}
              onClick={() => onUpdateSystemPrefs({ soundEnabled: !systemPrefs.soundEnabled })}
            >
              System Sound: {systemPrefs.soundEnabled ? 'On' : 'Off'}
            </button>
            <label className="block border border-zinc-800 bg-zinc-950 p-2 text-xs text-zinc-300">
              Wallpaper Cycle: {systemPrefs.cycleSeconds}s
              <input
                type="range"
                min="10"
                max="90"
                step="5"
                value={systemPrefs.cycleSeconds}
                onChange={(e) => onUpdateSystemPrefs({ cycleSeconds: Number(e.target.value) })}
                className="mt-2 w-full accent-[var(--accent-color)]"
              />
            </label>
            <button type="button" className="explorer-chip w-full text-left" onClick={onCycleWallpaper}>
              Rotate Wallpaper Now
            </button>
            <button
              type="button"
              className="explorer-chip w-full text-left"
              onClick={() => {
                onResetPersonalData()
                onToast('Personal data reset complete.', 'warn', 'Settings')
              }}
            >
              Reset Shelf Data
            </button>
            <button type="button" className="explorer-chip w-full text-left" onClick={onExportProfile}>
              Export Full Profile
            </button>
            <button
              type="button"
              className="explorer-chip w-full text-left"
              onClick={() => profileImportRef.current?.click()}
            >
              Import Profile Backup
            </button>
            <input
              ref={profileImportRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) onImportProfile(file)
                event.target.value = ''
              }}
            />
          </div>
        </aside>

        <section className="space-y-3">
          <div className="explorer-head">
            <span>Wallpapers</span>
            <span>Active: {systemPrefs.wallpaperId}</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {wallpapers.map((wallpaper) => (
              <button
                key={wallpaper.id}
                type="button"
                onClick={() => onUpdateSystemPrefs({ wallpaperId: wallpaper.id })}
                className={`bevel-panel p-2 text-left transition hover:bg-zinc-900 ${systemPrefs.wallpaperId === wallpaper.id ? 'ring-1 ring-[var(--accent-color)]' : ''}`}
              >
                <div className="h-28 overflow-hidden border border-zinc-800 bg-black">
                  <img src={wallpaper.src} alt={wallpaper.name} className="h-full w-full object-cover" />
                </div>
                <p className="mt-2 text-xs text-zinc-200">{wallpaper.name}</p>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 text-xs">
            <div className="inset-panel p-2">Keyboard: Ctrl+K quick search</div>
            <div className="inset-panel p-2">Keyboard: Ctrl+Space launcher</div>
            <div className="inset-panel p-2">Keyboard: Ctrl+, settings</div>
            <div className="inset-panel p-2">Keyboard: Ctrl+Shift+G graph</div>
          </div>
        </section>
      </div>
    )
  }

  if (win.type === 'insights') {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-6 text-xs">
          <div className="inset-panel p-2">Read: {insights.readCount}/{books.length}</div>
          <div className="inset-panel p-2">Rated: {insights.ratedCount}</div>
          <div className="inset-panel p-2">Reviewed: {insights.reviewedCount}</div>
          <div className="inset-panel p-2">Avg Rating: {insights.avgRating}</div>
          <div className="inset-panel p-2">Streak: {shelfStats.streak}d</div>
          <div className="inset-panel p-2">Achievements: {shelfStats.achievements.length}</div>
        </div>

        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          <div className="inset-panel p-2 text-xs">
            Last Read:{' '}
            {shelfStats.lastRead ? new Date(shelfStats.lastRead).toLocaleString() : 'No completed reads yet'}
          </div>
          <div className="inset-panel flex flex-wrap gap-1 p-2 text-[10px] uppercase tracking-[0.12em] text-zinc-400">
            {shelfStats.achievements.length ? shelfStats.achievements.map((item) => <span key={item}>{item}</span>) : <span>No achievements yet</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <section className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Top Tag Completion</p>
            <div className="space-y-1">
              {insights.topTags.map((item) => (
                <div key={item.name} className="insight-row">
                  <span className="insight-label">{item.name}</span>
                  <div className="insight-bar-wrap">
                    <div className="insight-bar" style={{ width: `${item.percent}%` }} />
                  </div>
                  <span className="insight-value">{item.percent}%</span>
                </div>
              ))}
            </div>
          </section>

          <section className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Top Author Completion</p>
            <div className="space-y-1">
              {insights.topAuthors.map((item) => (
                <div key={item.name} className="insight-row">
                  <span className="insight-label">{item.name}</span>
                  <div className="insight-bar-wrap">
                    <div className="insight-bar alt" style={{ width: `${item.percent}%` }} />
                  </div>
                  <span className="insight-value">{item.percent}%</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <section className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Rating Distribution</p>
            <div className="space-y-1">
              {Object.entries(insights.ratingBins)
                .sort((a, b) => Number(a[0]) - Number(b[0]))
                .map(([rating, count]) => (
                  <div key={rating} className="insight-row">
                    <span className="insight-label">{rating}★</span>
                    <div className="insight-bar-wrap">
                      <div className="insight-bar" style={{ width: `${Math.min(100, count * 18)}%` }} />
                    </div>
                    <span className="insight-value">{count}</span>
                  </div>
                ))}
            </div>
          </section>

          <section className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Recent Activity</p>
            <div className="max-h-48 space-y-1 overflow-auto pr-1 text-xs">
              {insights.recentActivity.length ? (
                insights.recentActivity.map(({ book, meta }) => (
                  <button
                    key={book.id}
                    type="button"
                    className="w-full border border-zinc-800 bg-zinc-950 px-2 py-1 text-left hover:border-[var(--accent-color)]"
                    onClick={() => {
                      setSelectedBook(book)
                      onOpenTarget({ type: 'detail', book })
                    }}
                  >
                    <p className="truncate text-zinc-200">{book.title}</p>
                    <p className="text-[10px] text-zinc-500">{new Date(meta.updatedAt).toLocaleString()}</p>
                  </button>
                ))
              ) : (
                <p className="text-zinc-500">No activity yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    )
  }

  if (win.type === 'all-books') {
    return (
      <div className="shelf-grid">
        {books.map((book, idx) => (
          <BookCard
            key={book.id}
            index={idx}
            book={book}
            userMeta={bookPersonal[book.id]}
            glitchy={book.id % 13 === 0 || book.id % 17 === 0}
            onOpen={(item) => {
              setSelectedBook(item)
              onOpenTarget({ type: 'detail', book: item })
            }}
            onContextMenu={onBookContext}
          />
        ))}
      </div>
    )
  }

  if (win.type === 'my-shelf') {
    const readCount = shelfBooks.filter((item) => item.meta?.read).length
    const reviewedCount = shelfBooks.filter((item) => (item.meta?.review || '').trim()).length
    const ratedBooks = shelfBooks.filter((item) => (item.meta?.rating || 0) > 0)
    const avgRating = ratedBooks.length
      ? (ratedBooks.reduce((sum, x) => sum + (x.meta?.rating || 0), 0) / ratedBooks.length).toFixed(2)
      : '0.00'

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="inset-panel p-2 text-xs">Read: {readCount}/{books.length}</div>
          <div className="inset-panel p-2 text-xs">Reviewed: {reviewedCount}</div>
          <div className="inset-panel p-2 text-xs">Avg Rating: {avgRating} ({ratedBooks.length} rated)</div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-zinc-400">Sort:</span>
          {[
            ['read-first', 'Read First'],
            ['unread-first', 'Unread First'],
            ['rating-desc', 'Top Rated'],
            ['rating-asc', 'Low Rated'],
            ['reviewed', 'Reviewed'],
            ['recent', 'Recently Updated'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setShelfSort(value)}
              className={`bevel-button px-2 py-1 text-xs ${shelfSort === value ? 'bg-zinc-700 text-zinc-100' : 'bg-zinc-900 text-zinc-300'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="shelf-grid">
          {shelfBooks.map(({ book, meta }, idx) => (
            <BookCard
              key={book.id}
              index={idx}
              book={book}
              userMeta={meta}
              onOpen={(item) => {
                setSelectedBook(item)
                onOpenTarget({ type: 'detail', book: item })
              }}
              onContextMenu={onBookContext}
            />
          ))}
        </div>
      </div>
    )
  }

  if (win.type === 'reviews') {
    return (
      <div className="space-y-3">
        <div className="inset-panel p-2">
          <input
            value={reviewQuery}
            onChange={(e) => setReviewQuery(e.target.value)}
            placeholder="Find a book for reviewing..."
            className="w-full bg-transparent text-sm text-zinc-100 outline-none"
          />
        </div>
        <div className="max-h-[420px] space-y-2 overflow-auto pr-1">
          {reviewRows.map((book) => {
            const meta = bookPersonal[book.id] || { read: false, rating: 0, review: '' }
            return (
              <article key={book.id} className="bevel-panel grid grid-cols-1 gap-2 bg-zinc-900 p-2 md:grid-cols-[84px_minmax(0,1fr)]">
                <div className="book-cover-frame w-[84px]">
                  <CoverImage book={book} className="h-full w-full object-cover" />
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="font-serif text-sm text-zinc-100">{book.title}</p>
                    <p className="text-[10px] uppercase tracking-wide text-zinc-400">{book.author}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <button type="button" className="bevel-button px-2 py-1" onClick={() => onToggleRead(book.id)}>
                      {meta.read ? 'Unread' : 'Read'}
                    </button>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`h-5 w-5 border text-[10px] ${star <= (meta.rating || 0) ? 'border-[#f26419] text-[#f26419]' : 'border-zinc-700 text-zinc-500'}`}
                          onClick={() => onRate(book.id, star)}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="bevel-button px-2 py-1"
                      onClick={() => {
                        setSelectedBook(book)
                        onOpenTarget({ type: 'detail', book })
                      }}
                    >
                      Open
                    </button>
                  </div>
                  <div className="inset-panel p-1">
                    <textarea
                      rows={2}
                      value={meta.review || ''}
                      onChange={(e) => onReview(book.id, e.target.value)}
                      placeholder="Your review..."
                      className="w-full resize-none bg-transparent text-xs text-zinc-200 outline-none placeholder:text-zinc-500"
                    />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    )
  }

  if (win.type === 'explorer') {
    return (
      <div className="grid h-full grid-cols-1 gap-3 md:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <div className="inset-panel p-2">
            <input
              value={exploreQuery}
              onChange={(e) => setExploreQuery(e.target.value)}
              placeholder="Search inside explorer..."
              className="w-full bg-transparent text-sm text-zinc-100 outline-none"
            />
          </div>
          <div className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Status</p>
            <div className="grid grid-cols-2 gap-1">
              {[
                ['all', 'All'],
                ['read', 'Read'],
                ['unread', 'Unread'],
                ['rated', 'Rated'],
                ['reviewed', 'Reviewed'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setExploreStatus(value)}
                  className={`explorer-chip text-left ${exploreStatus === value ? 'is-active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Authors</p>
            <div className="max-h-44 space-y-1 overflow-auto pr-1">
              {authors.map((author) => (
                <button
                  key={author}
                  type="button"
                  onClick={() => setExploreAuthor(author)}
                  className={`explorer-chip w-full text-left ${exploreAuthor === author ? 'is-active' : ''}`}
                >
                  {author}
                </button>
              ))}
            </div>
          </div>
          <div className="explorer-panel p-2">
            <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-zinc-500">Genres (Tags)</p>
            <div className="max-h-44 space-y-1 overflow-auto pr-1">
              {genres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setExploreGenre(genre)}
                  className={`explorer-chip w-full text-left ${exploreGenre === genre ? 'is-active' : ''}`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        </aside>
        <section className="space-y-2">
          <div className="explorer-toolbar">
            <div className="flex flex-wrap items-center gap-1">
              {[
                ['title', 'Title'],
                ['author', 'Author'],
                ['year-new', 'Newest'],
                ['year-old', 'Oldest'],
                ['rating', 'Rating'],
                ['recent', 'Recent'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setExploreSort(value)}
                  className={`explorer-chip ${exploreSort === value ? 'is-active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setExploreView('grid')}
                className={`explorer-chip ${exploreView === 'grid' ? 'is-active' : ''}`}
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => setExploreView('list')}
                className={`explorer-chip ${exploreView === 'list' ? 'is-active' : ''}`}
              >
                List
              </button>
            </div>
          </div>
          <div className="explorer-head">
            <span>Showing {exploreRows.length} books</span>
            <span>{exploreAuthor === 'All' ? 'All authors' : exploreAuthor}</span>
            <span>{exploreGenre === 'All' ? 'All genres' : exploreGenre}</span>
            <span>Status: {exploreStatus}</span>
          </div>
          {exploreView === 'grid' ? (
            <div className="shelf-grid">
              {exploreRows.map(({ book, meta }, idx) => (
                <BookCard
                  key={book.id}
                  index={idx}
                  book={book}
                  userMeta={meta}
                  onOpen={(item) => {
                    setSelectedBook(item)
                    onOpenTarget({ type: 'detail', book: item })
                  }}
                  onContextMenu={onBookContext}
                />
              ))}
            </div>
          ) : (
            <div className="explorer-list">
              {exploreRows.map(({ book, meta }) => (
                <article
                  key={book.id}
                  className="explorer-list-row"
                  onContextMenu={(event) => onBookContext(event, book)}
                >
                  <button
                    type="button"
                    className="explorer-list-main"
                    onClick={() => {
                      setSelectedBook(book)
                      onOpenTarget({ type: 'detail', book })
                    }}
                  >
                    <div className="book-cover-frame h-[54px] w-[36px] shrink-0">
                      <CoverImage book={book} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm text-zinc-100">{book.title}</p>
                      <p className="text-[10px] uppercase tracking-wide text-zinc-500">{book.author} • {book.year}</p>
                      <p className="truncate text-[10px] text-zinc-500">Tags: {(book.tags || []).join(', ')}</p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                    <span>{meta.read ? 'Read' : 'Unread'}</span>
                    <span>{meta.rating ? `${meta.rating}★` : '0★'}</span>
                    <button
                      type="button"
                      className="bevel-button px-2 py-1 text-[10px]"
                      onClick={() => onRequestProperties({ ...book, title: book.title })}
                    >
                      Props
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    )
  }

  if (win.type === 'graph') {
    const nodeMap = new Map(graphVisibleNodes.map((n) => [n.id, n]))
    const focusedNode = graphVisibleNodes.find((node) => node.id === graphFocusId) || null
    return (
      <div className="space-y-2">
        <div className="explorer-head">
          <span>Graph nodes: {graphVisibleNodes.length}</span>
          <span>Links: {graphVisibleEdges.length}</span>
          <span>Tip: wheel zoom, drag background pan, drag nodes to curate layout</span>
        </div>
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="explorer-panel space-y-2 p-2">
            <div className="inset-panel p-1">
              <input
                value={graphQuery}
                onChange={(e) => setGraphQuery(e.target.value)}
                placeholder="Search nodes..."
                className="w-full bg-transparent p-1 text-xs text-zinc-100 outline-none"
              />
            </div>
            <div className="max-h-36 space-y-1 overflow-auto pr-1">
              {graphTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`explorer-chip w-full text-left ${graphTagFilter === tag ? 'is-active' : ''}`}
                  onClick={() => setGraphTagFilter(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
            <button type="button" className="bevel-button w-full px-2 py-1 text-xs" onClick={() => setGraphLayout({})}>
              Reset Node Layout
            </button>
            <div className="inset-panel p-2 text-xs">
              {focusedNode ? (
                <div className="space-y-1">
                  <p className="font-serif text-sm text-zinc-100">{focusedNode.title}</p>
                  <p className="text-[10px] uppercase tracking-wide text-zinc-400">{focusedNode.author}</p>
                  <p className="text-[10px] text-zinc-500">Tags: {(focusedNode.tags || []).join(', ') || 'none'}</p>
                  <button
                    type="button"
                    className="bevel-button mt-1 px-2 py-1 text-xs"
                    onClick={() => {
                      setSelectedBook(focusedNode)
                      onOpenTarget({ type: 'detail', book: focusedNode })
                    }}
                  >
                    Open Book
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-zinc-400">Select a node to inspect it.</p>
              )}
            </div>
          </aside>
          <div className="graph-canvas graph-canvas-grabbable" ref={graphCanvasRef} onWheel={onGraphWheel} onMouseDown={onGraphPanStart}>
            <div className="graph-toolbar">
              <button type="button" className="bevel-button h-6 w-6 p-0 text-xs" onClick={() => zoomGraph(1.12)}>+</button>
              <button type="button" className="bevel-button h-6 w-6 p-0 text-xs" onClick={() => zoomGraph(0.9)}>-</button>
              <button type="button" className="bevel-button px-2 py-0 text-[10px]" onClick={fitGraphView}>Fit</button>
              <button type="button" className="bevel-button px-2 py-0 text-[10px]" onClick={resetGraphView}>Reset</button>
              <span className="graph-zoom-label">{Math.round(graphView.scale * 100)}%</span>
            </div>
            <div
              className="graph-layer"
              style={{ transform: `translate(${graphView.x}px, ${graphView.y}px) scale(${graphView.scale})` }}
            >
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {graphVisibleEdges.map((edge, idx) => {
                  const a = nodeMap.get(edge.a)
                  const b = nodeMap.get(edge.b)
                  if (!a || !b) return null
                  const emphasize = graphFocusId && (edge.a === graphFocusId || edge.b === graphFocusId)
                  return (
                    <line
                      key={`${edge.a}-${edge.b}-${idx}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={edge.strong ? 'var(--accent-color)' : '#4b5563'}
                      strokeOpacity={emphasize ? 0.68 : edge.strong ? 0.45 : 0.2}
                      strokeWidth={emphasize ? 0.34 : edge.strong ? 0.26 : 0.14}
                    />
                  )
                })}
              </svg>
              {graphVisibleNodes.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  title={`${node.title} — ${node.author}`}
                  className={`graph-node ${node.read ? 'is-read' : ''} ${graphFocusId === node.id ? 'is-focused' : ''}`}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  onMouseDown={(event) => onGraphNodeDragStart(node, event)}
                  onClick={(event) => {
                    event.stopPropagation()
                    setGraphFocusId(node.id)
                  }}
                  onDoubleClick={(event) => {
                    event.stopPropagation()
                    setSelectedBook(node)
                    onOpenTarget({ type: 'detail', book: node })
                  }}
                >
                  {node.rating > 0 ? node.rating : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (win.type === 'authors') {
    const subset = authorFilter === 'All' ? books : books.filter((book) => book.author === authorFilter)

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {authors.map((author) => (
            <button
              key={author}
              type="button"
              className={`bevel-button px-2 py-1 text-xs ${authorFilter === author ? 'bg-zinc-700 text-zinc-100' : 'bg-zinc-900 text-zinc-300'}`}
              onClick={() => setAuthorFilter(author)}
            >
              {author}
            </button>
          ))}
        </div>
        <div className="shelf-grid">
          {subset.map((book, idx) => (
            <BookCard
              key={book.id}
              index={idx}
              book={book}
              userMeta={bookPersonal[book.id]}
              glitchy={book.id % 11 === 0}
              onOpen={(item) => {
                setSelectedBook(item)
                onOpenTarget({ type: 'detail', book: item })
              }}
              onContextMenu={onBookContext}
            />
          ))}
        </div>
      </div>
    )
  }

  if (win.type === 'detail') {
    const activeBook = selectedBook || win.data?.book
    return (
      <BookDetail
        book={activeBook}
        userMeta={bookPersonal[activeBook?.id]}
        onToggleRead={onToggleRead}
        onRate={onRate}
        onReview={onReview}
      />
    )
  }

  if (win.type === 'daily') {
    return (
      <div className="space-y-3">
        <p className="font-serif text-3xl">THE DAILY ISSUE</p>
        <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Machine-selected pocket classics</p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {daily.map((book) => (
            <article key={`daily-${book.id}`} className="bevel-panel bg-zinc-900 p-2">
              <div className="book-cover-frame">
                <CoverImage book={book} className="h-full w-full object-cover" />
              </div>
              <p className="mt-2 line-clamp-2 font-serif text-sm leading-tight">{book.title}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-zinc-400">{book.author}</p>
              <button
                type="button"
                className="bevel-button mt-2 px-2 py-1 text-xs"
                onClick={() => {
                  setSelectedBook(book)
                  onOpenTarget({ type: 'detail', book })
                }}
              >
                Read Dossier
              </button>
            </article>
          ))}
        </div>
      </div>
    )
  }

  if (win.type === 'search') {
    return (
      <div className="space-y-3">
        <div className="inset-panel p-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, authors, moods, tags..."
            className="w-full bg-transparent text-sm text-zinc-100 outline-none"
          />
        </div>
        <div className="shelf-grid">
          {filteredBooks.slice(0, 30).map((book, idx) => (
            <BookCard
              key={book.id}
              index={idx}
              book={book}
              userMeta={bookPersonal[book.id]}
              onOpen={(item) => {
                setSelectedBook(item)
                onOpenTarget({ type: 'detail', book: item })
              }}
              onContextMenu={onBookContext}
            />
          ))}
        </div>
      </div>
    )
  }

  if (win.type === 'folder') {
    const entries = folderEntries(win.data.path, books)
    return (
      <div>
        <p className="mb-3 text-xs text-zinc-400">Path: {win.data.path}</p>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onDoubleClick={() => onOpenTarget(entry.target)}
              className="bevel-panel flex items-center gap-2 p-2 text-left hover:bg-zinc-800"
            >
              <entry.icon size={16} />
              <span className="truncate text-xs">{entry.label}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (win.type === 'properties') {
    const props = win.data?.props || {}
    return (
      <div className="space-y-2 text-xs">
        <div className="inset-panel p-2">Title: {props.title || win.title}</div>
        <div className="inset-panel p-2">Author: {props.author || 'Unknown'}</div>
        <div className="inset-panel p-2">ISBN: {props.isbn || 'N/A'}</div>
        <div className="inset-panel p-2">Size: {fakeSize((props.title || '').length + (props.author || '').length)}</div>
      </div>
    )
  }

  if (win.type === 'desktop-properties') {
    return (
      <div className="space-y-2 text-xs">
        <div className="inset-panel p-2">System: PenguinOS 95 Literary Shell</div>
        <div className="inset-panel p-2">Root: C:/</div>
        <div className="inset-panel p-2">Library Index: 80 Little Black Classics</div>
        <button
          type="button"
          onClick={() => onRequestProperties({ title: 'Desktop Theme', author: 'Penguin System', isbn: 'DESK-095' })}
          className="bevel-button px-3 py-1"
        >
          Advanced Properties
        </button>
      </div>
    )
  }

  return <p className="text-xs text-zinc-400">Unknown system module.</p>
}
