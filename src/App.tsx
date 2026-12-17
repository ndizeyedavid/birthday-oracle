import { useCallback, useEffect, useMemo, useState } from 'react'
import { LuVolume2, LuVolumeX } from 'react-icons/lu'
import BackgroundDecor from './components/BackgroundDecor'
import LoadingLab from './components/LoadingLab'
import Mascot, { type MascotMood } from './components/Mascot'
import ProgressTicket from './components/ProgressTicket'
import Reveal from './components/Reveal'
import StepMonth from './components/StepMonth'
import StepName from './components/StepName'
import { predictBirthday } from './lib/predictor'
import { playBirthdayJingle, playSound, type SoundName } from './lib/sound'
import { usePrefersReducedMotion } from './lib/usePrefersReducedMotion'

type Step = 'name' | 'month' | 'loading' | 'result'

const SOUND_KEY = 'birthday-oracle-sound'

const TICKET_INDEX: Record<Step, number> = { name: 0, month: 1, loading: 2, result: 3 }

const MOOD: Record<Step, MascotMood> = {
  name: 'idle',
  month: 'curious',
  loading: 'thinking',
  result: 'celebrate',
}

export default function App() {
  const [step, setStep] = useState<Step>('name')
  const [name, setName] = useState('')
  const [month, setMonth] = useState<number | null>(null)
  const [salt, setSalt] = useState(0)
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SOUND_KEY) !== 'off'
    } catch {
      return true
    }
  })
  const reducedMotion = usePrefersReducedMotion()

  const sound = useCallback(
    (effect: SoundName) => {
      if (soundOn) playSound(effect)
    },
    [soundOn],
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off')
    } catch {
      // Storage can be blocked, sound preference just won't persist.
    }
  }, [soundOn])

  const prediction = useMemo(
    () => (month === null ? null : predictBirthday(name, month, salt)),
    [name, month, salt],
  )

  // Bring the new step back into view.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [step, reducedMotion])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    if (next) playSound('toggle')
  }

  const handleNameSubmit = (submittedName: string) => {
    setName(submittedName)
    setStep('month')
  }

  const handleMonthConfirm = (monthIndex: number) => {
    setMonth(monthIndex)
    setStep('loading')
  }

  const handleLoadingDone = useCallback(() => {
    setStep('result')
    sound('reveal')
    if (soundOn) {
      window.setTimeout(() => playBirthdayJingle(), 750)
    }
  }, [sound, soundOn])

  const handleReroll = () => {
    if (month === null || !prediction) return
    sound('reroll')
    // Bump the salt until the stars pick a different day (within reason).
    let nextSalt = salt + 1
    let guard = 0
    while (guard < 8 && predictBirthday(name, month, nextSalt).day === prediction.day) {
      nextSalt += 1
      guard += 1
    }
    setSalt(nextSalt)
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  const handleReset = () => {
    sound('back')
    setStep('name')
    setName('')
    setMonth(null)
    setSalt(0)
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden">
      <BackgroundDecor />

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? 'Mute sound effects' : 'Turn sound effects on'}
        title={soundOn ? 'Mute sound effects' : 'Turn sound effects on'}
        className="absolute right-4 top-4 z-30 grid size-11 place-items-center rounded-[13px] bg-paper text-ink shadow-[0_3px_0_0_#D3BB98] transition-[transform,box-shadow,background-color] duration-100 hover:bg-cream active:translate-y-[3px] active:shadow-none focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-ink sm:right-6 sm:top-6"
      >
        {soundOn ? (
          <LuVolume2 size={20} strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <LuVolumeX size={20} strokeWidth={2.5} aria-hidden="true" />
        )}
      </button>

      <main className="relative z-10 flex flex-1 flex-col items-center px-4 pb-1 pt-[64px] sm:px-6 sm:pt-1">
        <div className="relative my-auto w-full max-w-2xl pt-[84px] sm:pt-[90px]">
          <Mascot
            mood={MOOD[step]}
            reducedMotion={reducedMotion}
            onSound={sound}
            announcement={step === 'result' && prediction ? prediction.zodiac.line : null}
            announcementKey={salt}
            className="absolute right-1 top-0 z-20 w-28 sm:-right-5 sm:w-32"
          />

          <section className="relative z-10 rounded-[24px] border-[3px] border-ink bg-paper px-5 py-5 shadow-[6px_6px_0_0_#2A1608] sm:rounded-[26px] sm:px-8 sm:py-4 sm:shadow-[9px_9px_0_0_#2A1608]">
            <ProgressTicket current={TICKET_INDEX[step]} />

            <div key={step} className="step-enter">
              {step === 'name' && (
                <StepName initialName={name} onSubmit={handleNameSubmit} onSound={sound} />
              )}
              {step === 'month' && (
                <StepMonth
                  name={name}
                  onBack={() => setStep('name')}
                  onConfirm={handleMonthConfirm}
                  onSound={sound}
                />
              )}
              {step === 'loading' && month !== null && prediction !== null && (
                <LoadingLab
                  monthIndex={month}
                  targetDay={prediction.day}
                  reducedMotion={reducedMotion}
                  onDone={handleLoadingDone}
                />
              )}
              {step === 'result' && prediction !== null && (
                <Reveal
                  key={salt}
                  prediction={prediction}
                  salt={salt}
                  reducedMotion={reducedMotion}
                  onReroll={handleReroll}
                  onReset={handleReset}
                />
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 px-4 pb-2.5 text-center font-mono text-[9px] font-bold uppercase tracking-[0.13em] text-ink/75 sm:text-[10px] sm:tracking-[0.18em]">
        Definitely science™ · Results may vary wildly
      </footer>
    </div>
  )
}
