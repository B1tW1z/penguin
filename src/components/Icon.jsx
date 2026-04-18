import { useEffect, useRef, useState } from 'react'

export default function Icon({ icon: Glyph, label, onOpen, onContextMenu, tooltip, delay = 0 }) {
  const [selected, setSelected] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const clearSelection = (event) => {
      if (!ref.current) return
      if (!ref.current.contains(event.target)) setSelected(false)
    }
    window.addEventListener('click', clearSelection)
    return () => window.removeEventListener('click', clearSelection)
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      title={tooltip || label}
      onClick={() => setSelected(true)}
      onDoubleClick={onOpen}
      onContextMenu={(e) => onContextMenu(e)}
      className={`desktop-icon group relative flex w-[102px] flex-col items-center gap-1 p-2 text-center text-[11px] transition ${
        selected ? 'desktop-icon-selected' : ''
      }`}
      style={{ animationDelay: `${120 + delay * 55}ms` }}
    >
      <span className="icon-glyph-wrap transition duration-150 group-hover:-translate-y-[1px]">
        <Glyph size={20} strokeWidth={1.75} />
      </span>
      <span className="font-body text-zinc-200">{label}</span>
    </button>
  )
}
