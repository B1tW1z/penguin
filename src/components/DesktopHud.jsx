export default function DesktopHud({ shelfStats, recommendation, onOpenTarget }) {
  const progress = shelfStats.total ? Math.round((shelfStats.read / shelfStats.total) * 100) : 0

  return (
    <aside className="desktop-hud pointer-events-auto absolute right-4 top-4 z-[90] w-[292px] space-y-2 p-2">
      <div className="desktop-hud-title">Reader Signal</div>
      <div className="inset-panel p-2 text-xs">
        <div className="flex items-center justify-between text-zinc-300">
          <span>{shelfStats.read}/{shelfStats.total} read</span>
          <span>{progress}%</span>
        </div>
        <div className="mt-1 h-2 border border-zinc-800 bg-zinc-950">
          <div className="h-full bg-[var(--accent-color)] transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1 text-[10px] uppercase tracking-[0.12em] text-zinc-400">
        <div className="inset-panel p-1 text-center">{shelfStats.streak}d streak</div>
        <div className="inset-panel p-1 text-center">{shelfStats.reviewed} reviews</div>
        <div className="inset-panel p-1 text-center">{shelfStats.averageRating}/5 avg</div>
      </div>
      {recommendation && (
        <button
          type="button"
          className="bevel-button w-full px-2 py-1 text-left text-xs"
          onClick={() => onOpenTarget({ type: 'detail', book: recommendation })}
        >
          Next Pick: {recommendation.title}
        </button>
      )}
      <button type="button" className="bevel-button w-full px-2 py-1 text-xs" onClick={() => onOpenTarget({ type: 'insights' })}>
        Open Insights
      </button>
    </aside>
  )
}
