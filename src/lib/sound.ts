export type SoundName =
  | 'tick'
  | 'select'
  | 'next'
  | 'back'
  | 'error'
  | 'reroll'
  | 'reveal'
  | 'toggle'
  | 'poke'
  | 'boing'

let audioCtx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    try {
      audioCtx = new AudioContext()
    } catch {
      return null
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

interface ToneOptions {
  freq: number
  endFreq?: number
  start?: number
  dur: number
  type?: OscillatorType
  gain?: number
}

function tone(ctx: AudioContext, options: ToneOptions): void {
  const { freq, endFreq, start = 0, dur, type = 'sine', gain = 0.06 } = options
  const t0 = ctx.currentTime + start
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), t0 + dur)
  }

  amp.gain.setValueAtTime(0.0001, t0)
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012)
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)

  osc.connect(amp).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.04)
}

/** Small synthesized UI sounds. No audio files, low gain, short envelopes. */
export function playSound(name: SoundName): void {
  const ctx = getContext()
  if (!ctx) return

  switch (name) {
    case 'tick':
      tone(ctx, { freq: 520, endFreq: 440, dur: 0.05, type: 'triangle', gain: 0.04 })
      break
    case 'select':
      tone(ctx, { freq: 440, endFreq: 660, dur: 0.1, type: 'sine', gain: 0.075 })
      break
    case 'next':
      tone(ctx, { freq: 392, start: 0, dur: 0.11, type: 'triangle', gain: 0.07 })
      tone(ctx, { freq: 587.33, start: 0.07, dur: 0.14, type: 'triangle', gain: 0.07 })
      break
    case 'back':
      tone(ctx, { freq: 392, start: 0, dur: 0.09, type: 'triangle', gain: 0.055 })
      tone(ctx, { freq: 294, start: 0.06, dur: 0.12, type: 'triangle', gain: 0.05 })
      break
    case 'error':
      tone(ctx, { freq: 190, endFreq: 140, start: 0, dur: 0.11, type: 'sine', gain: 0.07 })
      tone(ctx, { freq: 170, endFreq: 125, start: 0.09, dur: 0.12, type: 'sine', gain: 0.06 })
      break
    case 'reroll':
      tone(ctx, { freq: 523.25, start: 0, dur: 0.1, type: 'sine', gain: 0.055 })
      tone(ctx, { freq: 659.25, start: 0.055, dur: 0.11, type: 'sine', gain: 0.055 })
      tone(ctx, { freq: 987.77, start: 0.11, dur: 0.16, type: 'sine', gain: 0.055 })
      break
    case 'reveal':
      tone(ctx, { freq: 130.81, start: 0, dur: 0.35, type: 'sine', gain: 0.09 })
      tone(ctx, { freq: 523.25, start: 0, dur: 0.22, type: 'triangle', gain: 0.07 })
      tone(ctx, { freq: 659.25, start: 0.09, dur: 0.22, type: 'triangle', gain: 0.07 })
      tone(ctx, { freq: 783.99, start: 0.18, dur: 0.24, type: 'triangle', gain: 0.07 })
      tone(ctx, { freq: 1046.5, start: 0.27, dur: 0.42, type: 'triangle', gain: 0.075 })
      tone(ctx, { freq: 1567.98, start: 0.38, dur: 0.3, type: 'sine', gain: 0.035 })
      break
    case 'toggle':
      tone(ctx, { freq: 500, endFreq: 700, dur: 0.08, type: 'sine', gain: 0.06 })
      break
    case 'poke':
      tone(ctx, { freq: 620, endFreq: 880, dur: 0.08, type: 'triangle', gain: 0.075 })
      tone(ctx, { freq: 880, endFreq: 620, start: 0.07, dur: 0.09, type: 'sine', gain: 0.05 })
      break
    case 'boing':
      tone(ctx, { freq: 180, endFreq: 520, dur: 0.22, type: 'triangle', gain: 0.07 })
      tone(ctx, { freq: 520, endFreq: 300, start: 0.16, dur: 0.18, type: 'sine', gain: 0.045 })
      break
  }
}

interface JingleNote {
  freq: number
  beat: number
  beats: number
}

/** A tiny chiptune "Happy Birthday" for the big reveal. */
export function playBirthdayJingle(): void {
  const ctx = getContext()
  if (!ctx) return

  const beat = 0.31
  const G4 = 392.0
  const A4 = 440.0
  const B4 = 493.88
  const C5 = 523.25
  const D5 = 587.33
  const E5 = 659.25
  const F5 = 698.46
  const G5 = 783.99

  const melody: JingleNote[] = [
    { freq: G4, beat: 0, beats: 0.75 },
    { freq: G4, beat: 0.75, beats: 0.25 },
    { freq: A4, beat: 1, beats: 1 },
    { freq: G4, beat: 2, beats: 1 },
    { freq: C5, beat: 3, beats: 1 },
    { freq: B4, beat: 4, beats: 2 },

    { freq: G4, beat: 6, beats: 0.75 },
    { freq: G4, beat: 6.75, beats: 0.25 },
    { freq: A4, beat: 7, beats: 1 },
    { freq: G4, beat: 8, beats: 1 },
    { freq: D5, beat: 9, beats: 1 },
    { freq: C5, beat: 10, beats: 2 },

    { freq: G4, beat: 12, beats: 0.75 },
    { freq: G4, beat: 12.75, beats: 0.25 },
    { freq: G5, beat: 13, beats: 1 },
    { freq: E5, beat: 14, beats: 1 },
    { freq: C5, beat: 15, beats: 1 },
    { freq: B4, beat: 16, beats: 1 },
    { freq: A4, beat: 17, beats: 2 },

    { freq: F5, beat: 19, beats: 0.75 },
    { freq: F5, beat: 19.75, beats: 0.25 },
    { freq: E5, beat: 20, beats: 1 },
    { freq: C5, beat: 21, beats: 1 },
    { freq: D5, beat: 22, beats: 1 },
    { freq: C5, beat: 23, beats: 2.6 },
  ]

  for (const note of melody) {
    const start = note.beat * beat + 0.04
    const dur = note.beats * beat * 0.9
    // Warm triangle lead with a quiet sine octave on top for a toy-piano feel.
    tone(ctx, { freq: note.freq, start, dur, type: 'triangle', gain: 0.058 })
    tone(ctx, { freq: note.freq * 2, start, dur: dur * 0.8, type: 'sine', gain: 0.018 })
  }

  // Soft bass on each phrase.
  const bass: JingleNote[] = [
    { freq: 130.81, beat: 0, beats: 2 },
    { freq: 98.0, beat: 6, beats: 2 },
    { freq: 130.81, beat: 12, beats: 2 },
    { freq: 174.61, beat: 19, beats: 2 },
    { freq: 130.81, beat: 23, beats: 2.6 },
  ]
  for (const note of bass) {
    tone(ctx, {
      freq: note.freq,
      start: note.beat * beat + 0.04,
      dur: note.beats * beat * 0.85,
      type: 'sine',
      gain: 0.045,
    })
  }
}
