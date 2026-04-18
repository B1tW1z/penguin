import CoverImage from './CoverImage'

export default function BookCard({ book, onOpen, onContextMenu, glitchy = false, index = 0, userMeta }) {
  const meta = userMeta || { read: false, rating: 0 }
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(book)}
      onKeyDown={(e) => e.key === 'Enter' && onOpen(book)}
      onContextMenu={(e) => onContextMenu(e, book)}
      className={`book-card group cursor-pointer ${glitchy ? 'book-glitch' : ''}`}
      style={{ animationDelay: `${index * 26}ms` }}
    >
      <div className="book-cover-frame">
        <CoverImage book={book} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        <div className="pointer-events-none absolute left-1 top-1 flex gap-1">
          {meta.read && <span className="bg-emerald-600 px-1 text-[9px] uppercase tracking-wide text-black">Read</span>}
          {meta.rating > 0 && <span className="bg-[#f26419] px-1 text-[9px] text-black">{'★'.repeat(meta.rating)}</span>}
        </div>
      </div>
      <div className="mt-2 px-1">
        <h3 className="line-clamp-2 font-serif text-sm leading-tight text-zinc-100">{book.title}</h3>
        <p className="mt-1 truncate text-[10px] uppercase tracking-wide text-zinc-400">{book.author}</p>
      </div>
    </article>
  )
}
