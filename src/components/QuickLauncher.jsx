import { useEffect, useMemo, useState } from 'react'

export default function QuickLauncher({ open, query, setQuery, results, recentLaunches = [], onSelect, onClose }) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (!open) return
    setActiveIndex(0)
  }, [open, query])

  const safeIndex = useMemo(() => {
    if (!results.length) return -1
    return Math.max(0, Math.min(activeIndex, results.length - 1))
  }, [activeIndex, results.length])

  if (!open) return null

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((curr) => (results.length ? Math.min(results.length - 1, curr + 1) : 0))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((curr) => Math.max(0, curr - 1))
      return
    }
    if (event.key === 'Enter' && safeIndex >= 0) {
      event.preventDefault()
      onSelect(results[safeIndex])
    }
  }

  return (
    <div className="absolute inset-0 z-[210] bg-black/45 backdrop-blur-[1px]" onClick={onClose} onKeyDown={onKeyDown}>
      <div className="mx-auto mt-20 w-[700px] max-w-[94vw]" onClick={(event) => event.stopPropagation()}>
        <section className="bevel-panel bg-zinc-950 p-2 shadow-[4px_4px_0_#000]">
          <div className="inset-panel p-2">
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Quick Launcher: apps, books, authors..."
              className="w-full bg-transparent text-sm text-zinc-100 outline-none"
            />
          </div>
          <div className="mt-1 flex items-center justify-between px-1 text-[10px] uppercase tracking-[0.14em] text-zinc-500">
            <span>{query.trim() ? `${results.length} matches` : 'Type to search'}</span>
            <span>Arrows + Enter</span>
          </div>
          {!query.trim() && recentLaunches.length > 0 && (
            <div className="mx-1 mt-2 rounded border border-zinc-900 bg-zinc-950 px-2 py-1 text-[10px] text-zinc-500">
              Recent: {recentLaunches.slice(0, 4).map((item) => item.label).join(' | ')}
            </div>
          )}
          <div className="mt-2 max-h-[360px] overflow-auto">
            {results.length ? (
              results.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => onSelect(item)}
                  className={`flex w-full items-start justify-between border-b border-zinc-900 px-3 py-2 text-left ${
                    index === safeIndex ? 'bg-zinc-900' : 'hover:bg-zinc-900'
                  }`}
                >
                  <div>
                    <p className="text-sm text-zinc-100">{item.label}</p>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">{item.kind}</p>
                  </div>
                  <span className="text-[10px] text-zinc-500">{index === safeIndex ? 'Selected' : 'Enter'}</span>
                </button>
              ))
            ) : (
              <p className="px-3 py-4 text-xs text-zinc-500">No matches found.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
