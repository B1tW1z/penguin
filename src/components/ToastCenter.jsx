export default function ToastCenter({ toasts, onDismiss }) {
  if (!toasts.length) return null

  return (
    <aside className="pointer-events-none absolute right-3 top-3 z-[200] flex w-80 max-w-[90vw] flex-col gap-2">
      {toasts.map((toast) => (
        <article key={toast.id} className={`toast ${toast.type || 'info'}`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{toast.title || 'PenguinOS'}</p>
              <p className="mt-1 text-xs text-zinc-100">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="pointer-events-auto border border-zinc-700 px-1 text-[10px] text-zinc-300 hover:border-zinc-500"
            >
              X
            </button>
          </div>
        </article>
      ))}
    </aside>
  )
}
