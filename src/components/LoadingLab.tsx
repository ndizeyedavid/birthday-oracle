import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { MONTHS, themeForMonth } from '../lib/predictor'
import MonthMotif from './MonthMotif'

interface LoadingLabProps {
  monthIndex: number
  targetDay: number
  reducedMotion: boolean
  onDone: () => void
}

const STATUS_LINES = [
  'Warming up the gears…',
  'Shaking the number jar…',
  'Measuring moon vibes…',
  'Asking the zodiac politely…',
  'Sealing the envelope…',
] as const

function gearPath(cx: number, cy: number, outerR: number, rootR: number, teeth: number): string {
  const steps = teeth * 4
  const points: string[] = []
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2
    const r = Math.floor(i / 2) % 2 === 0 ? outerR : rootR
    points.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`)
  }
  return `M${points.join('L')}Z`
}

const GEAR_BIG = gearPath(152, 124, 24, 19, 8)
const GEAR_SMALL = gearPath(191, 124, 17, 13, 6)

export default function LoadingLab({ monthIndex, targetDay, reducedMotion, onDone }: LoadingLabProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const gearBigRef = useRef<SVGGElement>(null)
  const gearSmallRef = useRef<SVGGElement>(null)
  const crankRef = useRef<SVGGElement>(null)
  const needleRef = useRef<SVGGElement>(null)
  const reelRef = useRef<SVGTextElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const onDoneRef = useRef(onDone)
  const [statusIndex, setStatusIndex] = useState(0)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useLayoutEffect(() => {
    const daysInMonth = new Date(new Date().getFullYear(), monthIndex + 1, 0).getDate()
    const day = targetDay
    const duration = reducedMotion ? 1.1 : 3.9

    const setReel = (value: number) => {
      if (reelRef.current) reelRef.current.textContent = String(value).padStart(2, '0')
    }

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        setReel(day)
        if (pctRef.current) pctRef.current.textContent = '100%'
        needleRef.current?.setAttribute('transform', 'rotate(120 347 122)')
        const tl = gsap.timeline({ onComplete: () => onDoneRef.current() })
        tl.to({}, { duration }, 0)
        const segment = duration / STATUS_LINES.length
        STATUS_LINES.forEach((_, index) => {
          if (index === 0) return
          tl.call(() => setStatusIndex(index), [], index * segment)
        })
        return
      }

      const spinner = { progress: 0 }
      const spins = 30

      const tl = gsap.timeline({ onComplete: () => onDoneRef.current() })

      tl.to(
        spinner,
        {
          progress: 100,
          duration,
          ease: 'power1.inOut',
          onUpdate: () => {
            const p = spinner.progress / 100
            if (pctRef.current) pctRef.current.textContent = `${Math.round(spinner.progress)}%`

            // The reel spins fast and slows down to land on the predicted day.
            const raw = (1 - p) * spins
            const idx = Math.floor(raw * daysInMonth)
            setReel(((idx + day - 1) % daysInMonth) + 1)

            needleRef.current?.setAttribute('transform', `rotate(${(-120 + p * 240).toFixed(1)} 347 122)`)
          },
        },
        0,
      )

      if (gearBigRef.current) {
        tl.fromTo(
          gearBigRef.current,
          { rotation: 0, svgOrigin: '152 124' },
          { rotation: 520, duration, ease: 'none' },
          0,
        )
      }
      if (gearSmallRef.current) {
        tl.fromTo(
          gearSmallRef.current,
          { rotation: 0, svgOrigin: '191 124' },
          { rotation: -700, duration, ease: 'none' },
          0,
        )
      }
      if (crankRef.current) {
        tl.fromTo(
          crankRef.current,
          { rotation: 0, svgOrigin: '402 123.5' },
          { rotation: 720, duration, ease: 'none' },
          0,
        )
      }

      gsap.to('.machine-hum', {
        y: -2,
        duration: 0.17,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.fromTo(
        '.machine-puff',
        { y: 5, scale: 0.65, opacity: 0.9, transformOrigin: '50% 50%' },
        {
          y: -13,
          x: 3,
          scale: 1.3,
          opacity: 0,
          duration: 1.15,
          ease: 'power1.out',
          repeat: -1,
          stagger: 0.36,
        },
      )

      const segment = duration / STATUS_LINES.length
      STATUS_LINES.forEach((_, index) => {
        if (index === 0) return
        tl.call(() => setStatusIndex(index), [], index * segment)
      })
    }, rootRef)

    return () => ctx.revert()
  }, [monthIndex, targetDay, reducedMotion])

  const monthShort = MONTHS[monthIndex].short.toUpperCase()
  const theme = themeForMonth(monthIndex)

  return (
    <div ref={rootRef}>
      <div
        className="relative overflow-hidden rounded-[18px] border-[3px] border-ink"
        style={{ backgroundColor: theme.stage }}
      >
        {/* Month mascots in the stage corners */}
        <span
          className="float-2 pointer-events-none absolute left-5 top-4 z-10 w-9 sm:left-7 sm:top-5 sm:w-11"
          style={{ color: theme.doodle }}
          aria-hidden="true"
        >
          <MonthMotif motif={theme.motif} className="h-auto w-full" />
        </span>
        <span
          className="float-1 pointer-events-none absolute bottom-4 right-5 z-10 w-8 rotate-12 sm:bottom-5 sm:right-8 sm:w-10"
          style={{ color: theme.doodle }}
          aria-hidden="true"
        >
          <MonthMotif motif={theme.motif} className="h-auto w-full" />
        </span>

        <svg
          viewBox="0 0 580 240"
          className="block h-auto w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Stage doodles */}
          <circle cx="26" cy="238" r="84" fill={theme.doodle} />
          <circle cx="548" cy="14" r="46" fill={theme.doodle} />
          <path
            d="M34 128 V148 M24 138 H44"
            fill="none"
            stroke={theme.doodle}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M500 64 L510 52 L520 64 L530 52 L540 64"
            fill="none"
            stroke={theme.doodle}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* The Guess-o-Matic */}
          <g transform="translate(40 0)">
            <g className="machine-hum">
              {/* Drop shadow + body */}
              <rect x="120" y="68" width="264" height="146" rx="28" fill="#2A1608" />
              <rect x="112" y="58" width="264" height="146" rx="28" fill="#FFF6E8" stroke="#2A1608" strokeWidth="4.5" />

              {/* Rivets */}
              <circle cx="129" cy="75" r="3" fill="#2A1608" opacity="0.22" />
              <circle cx="359" cy="75" r="3" fill="#2A1608" opacity="0.22" />
              <circle cx="129" cy="187" r="3" fill="#2A1608" opacity="0.22" />
              <circle cx="359" cy="187" r="3" fill="#2A1608" opacity="0.22" />

              {/* Chimney */}
              <rect x="142" y="32" width="28" height="34" rx="7" fill="#177A4A" stroke="#2A1608" strokeWidth="4" />
              <rect x="135" y="25" width="42" height="13" rx="6.5" fill="#177A4A" stroke="#2A1608" strokeWidth="4" />

              {/* Label plate */}
              <text
                x="130"
                y="84"
                fontFamily="'Space Mono', monospace"
                fontWeight="700"
                fontSize="10"
                letterSpacing="1.4"
                fill="#2A1608"
                opacity="0.72"
              >
                GUESS-O-MATIC
              </text>

              {/* Gears */}
              <g ref={gearBigRef}>
                <path d={GEAR_BIG} fill="#E8503A" stroke="#2A1608" strokeWidth="4" strokeLinejoin="round" />
                <circle cx="152" cy="124" r="7.5" fill="#FFF6E8" stroke="#2A1608" strokeWidth="3.5" />
                <circle cx="152" cy="124" r="2.4" fill="#2A1608" />
              </g>
              <g ref={gearSmallRef}>
                <path d={GEAR_SMALL} fill="#177A4A" stroke="#2A1608" strokeWidth="4" strokeLinejoin="round" />
                <circle cx="191" cy="124" r="6" fill="#FFF6E8" stroke="#2A1608" strokeWidth="3.5" />
                <circle cx="191" cy="124" r="2" fill="#2A1608" />
              </g>

              {/* Month pill */}
              <rect x="242" y="67" width="60" height="21" rx="10.5" fill="#E8503A" stroke="#2A1608" strokeWidth="3.5" />
              <text
                x="272"
                y="81.5"
                textAnchor="middle"
                fontFamily="'Space Mono', monospace"
                fontWeight="700"
                fontSize="11"
                letterSpacing="2"
                fill="#FFF6E8"
              >
                {monthShort}
              </text>

              {/* Rolling number window */}
              <rect x="228" y="94" width="88" height="68" rx="13" fill="#2A1608" />
              <rect
                x="233.5"
                y="99.5"
                width="77"
                height="57"
                rx="9"
                fill="none"
                stroke="#FFD24A"
                strokeOpacity="0.22"
                strokeWidth="2"
              />
              <text
                ref={reelRef}
                x="272"
                y="146"
                textAnchor="middle"
                fontFamily="Caprasimo, serif"
                fontSize="46"
                letterSpacing="1"
                fill="#FFD24A"
              >
                07
              </text>

              {/* Output vent */}
              <rect x="242" y="172" width="60" height="16" rx="6" fill="#F3E3CB" stroke="#2A1608" strokeWidth="3.5" />
              <path
                d="M255 177 V183 M272 177 V183 M289 177 V183"
                stroke="#2A1608"
                strokeOpacity="0.35"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Gauge */}
              <circle cx="347" cy="122" r="20" fill="#FFD24A" stroke="#2A1608" strokeWidth="3.5" />
              <path
                d="M335 112 L338 109 M359 112 L356 109 M347 104 V107"
                stroke="#2A1608"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.5"
              />
              <g ref={needleRef} transform="rotate(-120 347 122)">
                <line x1="347" y1="122" x2="347" y2="107" stroke="#2A1608" strokeWidth="3.5" strokeLinecap="round" />
              </g>
              <circle cx="347" cy="122" r="4.5" fill="#FFF6E8" stroke="#2A1608" strokeWidth="3" />
              <circle cx="347" cy="122" r="1.7" fill="#2A1608" />
              <text
                x="347"
                y="160"
                textAnchor="middle"
                fontFamily="'Space Mono', monospace"
                fontWeight="700"
                fontSize="8.5"
                letterSpacing="1.6"
                fill="#2A1608"
                opacity="0.6"
              >
                MOJO
              </text>
              <circle cx="337" cy="176" r="3.4" fill="#177A4A" stroke="#2A1608" strokeWidth="2" />
              <circle cx="347" cy="176" r="3.4" fill="#E8503A" stroke="#2A1608" strokeWidth="2" />
              <circle cx="357" cy="176" r="3.4" fill="#2A1608" opacity="0.25" stroke="#2A1608" strokeWidth="2" />

              {/* Crank on the right */}
              <rect x="370" y="116" width="32" height="15" rx="6" fill="#177A4A" stroke="#2A1608" strokeWidth="4" />
              <g ref={crankRef}>
                <line x1="402" y1="123.5" x2="438" y2="123.5" stroke="#2A1608" strokeWidth="6" strokeLinecap="round" />
                <circle cx="438" cy="123.5" r="10" fill="#E8503A" stroke="#2A1608" strokeWidth="4" />
              </g>
              <circle cx="402" cy="123.5" r="7" fill="#FFD24A" stroke="#2A1608" strokeWidth="4" />
            </g>

            {/* Steam puffs */}
            <circle className="machine-puff" cx="156" cy="15" r="5" fill="#FFF6E8" stroke="#2A1608" strokeWidth="3" />
            <circle className="machine-puff" cx="145" cy="11" r="3.4" fill="#FFF6E8" stroke="#2A1608" strokeWidth="3" />
            <circle className="machine-puff" cx="165" cy="9" r="3" fill="#FFF6E8" stroke="#2A1608" strokeWidth="3" />
          </g>
        </svg>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-left text-[15px] font-bold leading-snug sm:text-base">
          {STATUS_LINES[statusIndex]}
        </p>
        <span ref={pctRef} className="shrink-0 font-mono text-sm font-bold tabular-nums" aria-hidden="true">
          0%
        </span>
      </div>
    </div>
  )
}
