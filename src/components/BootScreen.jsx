import { useEffect, useMemo, useState } from 'react'

const bootLines = [
  'Mounting little-black volumes...',
  'Indexing marginal notes...',
  'Calibrating mood engine...',
  'Syncing review ledger...',
  'Warming graph clusters...',
  'Bootstrapping desk shell...',
]

export default function BootScreen({ onComplete }) {
  const [progress, setProgress] = useState(1)
  const [line, setLine] = useState(bootLines[0])
  const [seconds, setSeconds] = useState(0)
  const [phase, setPhase] = useState('Initializing')

  const tip = useMemo(() => {
    const tips = [
      'Tip: press Ctrl+K for quick search once desktop is loaded.',
      'Tip: press Ctrl+Space to open the command launcher.',
      'Tip: mark books read to improve recommendations and graph coloring.',
      'Tip: Review Desk.exe is the fastest way to log many books.',
    ]
    return tips[Math.floor(Math.random() * tips.length)]
  }, [])

  useEffect(() => {
    const startedAt = Date.now()

    const timer = setInterval(() => {
      const elapsed = Date.now() - startedAt
      const t = Math.min(1, elapsed / 3400)
      const eased = 1 - Math.pow(1 - t, 3)
      const jitter = Math.random() * 1.8
      setProgress(Math.min(100, Math.floor(eased * 100 + jitter)))
      setSeconds(Math.floor(elapsed / 1000))

      const lineIndex = Math.min(bootLines.length - 1, Math.floor(t * bootLines.length))
      setLine(bootLines[lineIndex])

      if (t < 0.2) setPhase('Initializing')
      else if (t < 0.45) setPhase('Loading Services')
      else if (t < 0.72) setPhase('Applying Theme')
      else setPhase('Finalizing')
    }, 90)

    const done = setTimeout(() => {
      clearInterval(timer)
      setProgress(100)
      onComplete()
    }, 3600)

    return () => {
      clearInterval(timer)
      clearTimeout(done)
    }
  }, [onComplete])

  return (
    <section className="relative flex h-full w-full items-center justify-center bg-black text-zinc-200">
      <div className="w-[620px] max-w-[92vw] space-y-4 border border-zinc-800 bg-zinc-950/90 p-5 shadow-[4px_4px_0_#000]">
        <div className="flex items-center justify-between">
          <p className="font-display text-3xl tracking-wide">PenguinOS 95 is starting...</p>
          <p className="text-[10px] uppercase tracking-[0.24em] text-zinc-500">{phase}</p>
        </div>

        <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-3">
          <div className="boot-penguin h-20 w-16" />
          <div className="space-y-2">
            <div className="bevel-panel p-2">
              <div className="inset-panel h-5 bg-zinc-950 p-[2px]">
                <div className="h-full bg-zinc-100 transition-all duration-150" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{line}</p>
            <p className="text-[11px] text-zinc-400">{tip}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-[10px] uppercase tracking-[0.16em] text-zinc-500">
          <div className="inset-panel p-2">Elapsed {seconds}s</div>
          <div className="inset-panel p-2">Kernel: LitShell 9.5</div>
          <div className="inset-panel p-2">Modules: {Math.min(96, 12 + seconds * 24)}</div>
        </div>
      </div>
      <div className="crt-lines" />
    </section>
  )
}
