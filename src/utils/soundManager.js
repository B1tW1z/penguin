export function createSoundManager() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  const state = {
    context: Ctx ? new Ctx() : null,
    enabled: true,
  }

  const pulse = (frequency, duration, type = 'square', volume = 0.02, sweep = 0) => {
    if (!state.enabled || !state.context) return
    const now = state.context.currentTime
    const oscillator = state.context.createOscillator()
    const gain = state.context.createGain()

    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, now)
    if (sweep) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(60, frequency + sweep), now + duration)
    }

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    oscillator.connect(gain)
    gain.connect(state.context.destination)
    oscillator.start(now)
    oscillator.stop(now + duration + 0.02)
  }

  const resume = async () => {
    if (!state.context) return
    if (state.context.state === 'suspended') {
      try {
        await state.context.resume()
      } catch {
        state.enabled = false
      }
    }
  }

  return {
    resume,
    setEnabled: (enabled) => {
      state.enabled = Boolean(enabled)
    },
    isEnabled: () => state.enabled,
    click: () => pulse(520, 0.04, 'square', 0.013, -90),
    open: () => {
      pulse(390, 0.06, 'triangle', 0.015, 70)
      setTimeout(() => pulse(630, 0.05, 'triangle', 0.012, 40), 40)
    },
    error: () => {
      pulse(170, 0.1, 'sawtooth', 0.018, -25)
      setTimeout(() => pulse(120, 0.08, 'sawtooth', 0.014, -30), 95)
    },
    startup: () => {
      pulse(262, 0.11, 'triangle', 0.018, 30)
      setTimeout(() => pulse(392, 0.12, 'triangle', 0.017, 30), 90)
      setTimeout(() => pulse(523, 0.16, 'triangle', 0.016, 35), 210)
    },
  }
}
