import { useEffect, useMemo, useState } from 'react'
import BootScreen from './components/BootScreen'
import WindowManager from './components/WindowManager'
import { createSoundManager } from './utils/soundManager'

export default function App() {
  const sound = useMemo(() => createSoundManager(), [])
  const [booted, setBooted] = useState(false)
  const [crashed, setCrashed] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('penguinos95.systemPrefs')
      if (!raw) return
      const prefs = JSON.parse(raw)
      if (prefs?.soundEnabled === false) sound.setEnabled(false)
    } catch {
      // Keep defaults if stored prefs are unavailable.
    }
  }, [sound])

  if (!booted) {
    return (
      <BootScreen
        onComplete={() => {
          setBooted(true)
          sound.startup()
        }}
      />
    )
  }

  if (crashed) {
    return (
      <section className="flex h-full w-full items-center justify-center bg-[#040812] text-zinc-200">
        <div className="space-y-3 p-6 text-center">
          <h1 className="font-display text-4xl">Fatal literary error</h1>
          <p className="text-sm">PenguinOS 95 encountered too many open metaphors.</p>
          <button
            type="button"
            className="bevel-button px-4 py-2"
            onClick={() => {
              sound.startup()
              setCrashed(false)
            }}
          >
            Reboot System
          </button>
        </div>
      </section>
    )
  }

  return <WindowManager sound={sound} onCrash={() => setCrashed(true)} />
}
