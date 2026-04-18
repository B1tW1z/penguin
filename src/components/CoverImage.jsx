import { useMemo, useState } from 'react'

function fallbackCover(book) {
  const esc = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')

  const title = esc(book?.title || 'Untitled')
  const author = esc(book?.author || 'Unknown')
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 450'>
    <rect width='300' height='450' fill='#000'/>
    <rect width='300' height='26' fill='#f26419'/>
    <text x='24' y='92' fill='#f4f4f4' font-family='Georgia,serif' font-size='23'>PENGUIN</text>
    <text x='24' y='124' fill='#f4f4f4' font-family='Georgia,serif' font-size='23'>LITTLE BLACK</text>
    <foreignObject x='24' y='172' width='252' height='168'>
      <div xmlns='http://www.w3.org/1999/xhtml' style='color:#fff;font-size:23px;line-height:1.16;font-family:Georgia,serif;'>${title}</div>
    </foreignObject>
    <foreignObject x='24' y='362' width='252' height='56'>
      <div xmlns='http://www.w3.org/1999/xhtml' style='color:#a9a9a9;font-size:16px;font-family:Arial,sans-serif;'>${author}</div>
    </foreignObject>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export default function CoverImage({ book, className = '', loading = 'lazy' }) {
  const fallback = useMemo(() => fallbackCover(book), [book])
  const [src, setSrc] = useState(book?.cover || fallback)

  return (
    <img
      src={src}
      alt={`${book?.title || 'Book'} cover`}
      loading={loading}
      onError={() => setSrc(fallback)}
      className={className}
      draggable={false}
    />
  )
}
