export default function ContextMenu({ menu, onClose }) {
  if (!menu) return null

  return (
    <>
      <div className="absolute inset-0 z-[120]" onClick={onClose} onContextMenu={(e) => e.preventDefault()} />
      <ul
        className="bevel-panel absolute z-[121] min-w-[170px] bg-zinc-900 p-1 text-xs"
        style={{ left: menu.x, top: menu.y }}
      >
        {menu.items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              disabled={item.disabled}
              onClick={() => {
                item.onClick()
                onClose()
              }}
              className="w-full px-3 py-1 text-left hover:bg-zinc-700 disabled:text-zinc-500"
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
