import { useCallback, useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { LuAward, LuRefreshCw, LuUserRound } from 'react-icons/lu'
import CalendarPage from './CalendarPage'
import CertificateModal from './CertificateModal'
import ChunkyButton from './ChunkyButton'
import {
  ConfidenceGauge,
  DiagramCard,
  MoonDiagram,
  NumerologyDiagram,
  ZodiacWheel,
} from './RevealDiagrams'
import type { Prediction } from '../lib/predictor'

interface RevealProps {
  prediction: Prediction
  salt: number
  reducedMotion: boolean
  onReroll: () => void
  onReset: () => void
}

export default function Reveal({ prediction, salt, reducedMotion, onReroll, onReset }: RevealProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [certOpen, setCertOpen] = useState(false)
  const closeCertificate = useCallback(() => setCertOpen(false), [])
  const isReroll = salt > 0

  // Focus the date so keyboard / screen-reader users land on the result.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  // Confetti burst on every fresh reveal.
  useEffect(() => {
    if (reducedMotion) return
    const colors = ['#FFD24A', '#FFF6E8', '#177A4A', '#2A1608', '#FF8A1E', '#E8503A']

    confetti({
      particleCount: isReroll ? 50 : 90,
      spread: isReroll ? 70 : 82,
      origin: { y: 0.58 },
      colors,
      startVelocity: 42,
      scalar: 1.05,
      ticks: 200,
      disableForReducedMotion: true,
    })

    const leftTimer = window.setTimeout(() => {
      confetti({
        particleCount: isReroll ? 26 : 48,
        angle: 60,
        spread: 58,
        origin: { x: 0.02, y: 0.72 },
        colors,
        disableForReducedMotion: true,
      })
    }, 170)

    const rightTimer = window.setTimeout(() => {
      confetti({
        particleCount: isReroll ? 26 : 48,
        angle: 120,
        spread: 58,
        origin: { x: 0.98, y: 0.72 },
        colors,
        disableForReducedMotion: true,
      })
    }, 250)

    return () => {
      window.clearTimeout(leftTimer)
      window.clearTimeout(rightTimer)
    }
  }, [isReroll, reducedMotion])

  const { name, monthIndex, monthName, day, weekday, zodiac, numerology, moon, confidence, confidenceLabel } =
    prediction

  return (
    <div>
      <p className="mb-3 text-center font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink/70">
        {name}&apos;s birthday forecast
      </p>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
        <CalendarPage
          monthIndex={monthIndex}
          monthName={monthName}
          day={day}
          weekday={weekday}
          headingRef={headingRef}
          reducedMotion={reducedMotion}
        />

        <div className="grid w-full flex-1 grid-cols-2 gap-2.5">
          <DiagramCard label="Zodiac" index={0}>
            <ZodiacWheel zodiac={zodiac} reducedMotion={reducedMotion} />
          </DiagramCard>
          <DiagramCard label="Numerology" index={1}>
            <NumerologyDiagram numerology={numerology} name={name} reducedMotion={reducedMotion} />
          </DiagramCard>
          <DiagramCard label="Moon" index={2}>
            <MoonDiagram moon={moon} reducedMotion={reducedMotion} />
          </DiagramCard>
          <DiagramCard label="Confidence" index={3}>
            <ConfidenceGauge
              confidence={confidence}
              label={confidenceLabel}
              reducedMotion={reducedMotion}
            />
          </DiagramCard>
        </div>
      </div>

      <div className="mt-5 flex flex-col-reverse items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        <ChunkyButton
          variant="secondary"
          onClick={onReset}
          iconLeft={<LuUserRound size={18} strokeWidth={2.5} />}
        >
          New person
        </ChunkyButton>
        <ChunkyButton
          variant="secondary"
          onClick={() => setCertOpen(true)}
          iconLeft={<LuAward size={18} strokeWidth={2.5} />}
        >
          Certificate
        </ChunkyButton>
        <ChunkyButton onClick={onReroll} iconLeft={<LuRefreshCw size={18} strokeWidth={2.75} />}>
          Guess again
        </ChunkyButton>
      </div>

      {certOpen ? (
        <CertificateModal prediction={prediction} onClose={closeCertificate} />
      ) : null}
    </div>
  )
}
