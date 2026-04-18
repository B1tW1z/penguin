import CoverImage from './CoverImage'

export default function BookDetail({ book, userMeta, onToggleRead, onRate, onReview }) {
  if (!book) return <p className="text-sm text-zinc-400">No file selected.</p>
  const meta = userMeta || { read: false, rating: 0, review: '' }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
      <div className="book-cover-frame mx-auto w-[220px] lg:mx-0">
        <CoverImage book={book} loading="eager" className="h-full w-full object-cover" />
      </div>
      <div className="space-y-3">
        <h3 className="font-serif text-4xl leading-tight text-zinc-100">{book.title}</h3>
        <p className="text-sm uppercase tracking-widest text-zinc-400">{book.author}</p>
        <p className="text-sm leading-relaxed text-zinc-200">{book.description}</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="inset-panel p-2">ISBN: {book.isbn}</div>
          <div className="inset-panel p-2">Year: {book.year}</div>
          <div className="inset-panel p-2">Intensity: {book.intensity}/10</div>
          <div className="inset-panel p-2">Weirdness: {book.weirdness}/10</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {book.moods.map((mood) => (
            <span key={mood} className="border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300">
              {mood}
            </span>
          ))}
        </div>
        <div className="space-y-2 border border-zinc-800 bg-zinc-950/80 p-2">
          <div className="flex items-center gap-2">
            <button type="button" className="bevel-button px-2 py-1 text-xs" onClick={() => onToggleRead(book.id)}>
              {meta.read ? 'Mark Unread' : 'Mark Read'}
            </button>
            <span className={`text-xs ${meta.read ? 'text-emerald-400' : 'text-zinc-500'}`}>{meta.read ? 'Read' : 'Unread'}</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <span className="mr-1 text-zinc-400">Your Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={`h-6 w-6 border text-[11px] ${star <= meta.rating ? 'border-[#f26419] text-[#f26419]' : 'border-zinc-700 text-zinc-500'}`}
                onClick={() => onRate(book.id, star)}
              >
                ★
              </button>
            ))}
          </div>
          <div className="inset-panel p-1">
            <textarea
              value={meta.review}
              onChange={(e) => onReview(book.id, e.target.value)}
              rows={3}
              placeholder="Write your mini review..."
              className="w-full resize-none bg-transparent p-1 text-xs text-zinc-200 outline-none placeholder:text-zinc-500"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
