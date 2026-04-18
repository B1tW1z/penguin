import { Minus, X } from 'lucide-react'

export default function Window({ win, active, onFocus, onClose, onMinimize, onDragStart, children }) {
  return (
    <section
      className={`window-frame absolute overflow-hidden bg-zinc-950 ${active ? 'window-active' : 'window-inactive'}`}
      style={{ left: win.x, top: win.y, width: win.width, height: win.height, zIndex: win.z }}
      onMouseDown={() => onFocus(win.id)}
    >
      <header
        className={`flex cursor-move items-center justify-between border-b px-2 py-1 ${
          active ? 'bg-[#1f1f1f] text-zinc-100' : 'bg-[#161616] text-zinc-400'
        }`}
        onMouseDown={(e) => onDragStart(win.id, e)}
      >
        <h2 className="truncate font-display text-sm tracking-wide">{win.title}</h2>
        <div className="flex items-center gap-1">
          <button type="button" className="bevel-button h-5 w-5 p-0" onClick={() => onMinimize(win.id)}>
            <Minus size={11} />
          </button>
          <button type="button" className="bevel-button h-5 w-5 p-0" onClick={() => onClose(win.id)}>
            <X size={11} />
          </button>
        </div>
      </header>
      <div className="h-[calc(100%-34px)] overflow-auto bg-zinc-950 p-3">{children}</div>
    </section>
  )
}
