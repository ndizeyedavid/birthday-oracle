import { useLayoutEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import type { MoonInfo, NumerologyInfo, ZodiacInfo } from '../lib/predictor'

/* -------------------------------------------------------------------------- */
/*  Shared card shell                                                         */
/* -------------------------------------------------------------------------- */

interface DiagramCardProps {
  label: string
  index: number
  children: ReactNode
}

export function DiagramCard({ label, index, children }: DiagramCardProps) {
  return (
    <div
      className="reveal-card flex flex-col rounded-[16px] border-2 border-ink bg-cream px-2.5 pb-2.5 pt-2 shadow-[0_3px_0_0_#2A1608] sm:px-3"
      style={{ animationDelay: `${120 + index * 70}ms` }}
    >
      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-ink/60 sm:text-[9.5px]">
        {label}
      </span>
      <div className="flex flex-1 flex-col items-center justify-center gap-1 pt-1">{children}</div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Zodiac wheel                                                              */
/* -------------------------------------------------------------------------- */

const wheelAngle = (index: number) => ((-90 + index * 30) * Math.PI) / 180

export function ZodiacWheel({
  zodiac,
  reducedMotion,
}: {
  zodiac: ZodiacInfo
  reducedMotion: boolean
}) {
  const rootRef = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.wheel-spin',
        { rotation: -150, svgOrigin: '60 60' },
        { rotation: 0, svgOrigin: '60 60', duration: 0.85, delay: 0.3, ease: 'back.out(1.5)' },
      )
      gsap.fromTo(
        '.wheel-glyph',
        { scale: 0.3, opacity: 0, transformOrigin: '50% 50%' },
        { scale: 1, opacity: 1, duration: 0.5, delay: 0.55, ease: 'back.out(2.2)' },
      )
      gsap.fromTo(
        '.wheel-dot',
        { attr: { r: 0 } },
        { attr: { r: 5.5 }, duration: 0.45, delay: 0.75, ease: 'back.out(2.5)' },
      )
    }, rootRef)
    return () => ctx.revert()
  }, [reducedMotion])

  const activeAngle = wheelAngle(zodiac.wheelIndex)
  const dotX = 60 + Math.cos(activeAngle) * 44
  const dotY = 60 + Math.sin(activeAngle) * 44

  return (
    <>
      <svg
        ref={rootRef}
        viewBox="0 0 120 120"
        className="h-auto w-[62px] sm:w-[68px]"
        aria-hidden="true"
      >
        <g className="wheel-spin">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#2A1608" strokeWidth="3" />
          {Array.from({ length: 12 }, (_, index) => {
            const angle = wheelAngle(index)
            const x1 = 60 + Math.cos(angle) * 44
            const y1 = 60 + Math.sin(angle) * 44
            const x2 = 60 + Math.cos(angle) * 49
            const y2 = 60 + Math.sin(angle) * 49
            return (
              <line
                key={index}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke="#2A1608"
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.35"
              />
            )
          })}
          <circle
            className="wheel-dot"
            cx={dotX.toFixed(1)}
            cy={dotY.toFixed(1)}
            r="5.5"
            fill="#FFD24A"
            stroke="#2A1608"
            strokeWidth="2.5"
          />
        </g>
        <text
          className="wheel-glyph"
          x="60"
          y="71"
          textAnchor="middle"
          fontSize="32"
          fontWeight="700"
          fill="#2A1608"
        >
          {zodiac.symbol}
        </text>
      </svg>
      <p className="text-[13.5px] font-extrabold leading-none sm:text-[15px]">{zodiac.name}</p>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/*  Numerology                                                                */
/* -------------------------------------------------------------------------- */

export function NumerologyDiagram({
  numerology,
  name,
  reducedMotion,
}: {
  numerology: NumerologyInfo
  name: string
  reducedMotion: boolean
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const { number, sum, title } = numerology

  const clean = name.toUpperCase().replace(/[^A-Z]/g, '')
  const tiles =
    clean.length > 6 ? [...clean.slice(0, 5).split(''), '…'] : clean.length > 0 ? clean.split('') : ['?']

  useLayoutEffect(() => {
    const numEl = numRef.current
    if (reducedMotion || !rootRef.current || !numEl) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 })
      tl.fromTo(
        '.num-tile',
        { scale: 0, opacity: 0, transformOrigin: '50% 50%' },
        { scale: 1, opacity: 1, duration: 0.32, stagger: 0.045, ease: 'back.out(2.2)' },
      )
      const counter = { v: 0 }
      tl.to(
        counter,
        {
          v: sum,
          duration: 0.5,
          ease: 'power1.out',
          onUpdate: () => {
            numEl.textContent = String(Math.round(counter.v))
          },
        },
        0.18,
      )
      tl.call(() => {
        numEl.textContent = String(number)
      })
      tl.fromTo(
        numEl,
        { scale: 1.45, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.42, ease: 'back.out(2)' },
      )
    }, rootRef)

    return () => {
      ctx.revert()
      numEl.textContent = String(number)
    }
  }, [reducedMotion, sum, number])

  return (
    <div ref={rootRef} className="flex flex-col items-center">
      <span className="sr-only">
        {title}, number {number}
      </span>
      <div aria-hidden="true" className="flex flex-col items-center">
        <div className="flex gap-1">
          {tiles.map((char, index) => (
            <span
              key={`${char}-${index}`}
              className="num-tile grid size-5 place-items-center rounded-[6px] border-2 border-ink bg-sunbeam font-mono text-[10px] font-bold leading-none"
            >
              {char}
            </span>
          ))}
        </div>
        <span
          ref={numRef}
          className="mt-1.5 block font-display text-[2rem] leading-none tracking-[-0.01em]"
        >
          {number}
        </span>
        <p className="mt-1 max-w-full text-center text-[12px] font-extrabold leading-[1.15]">
          {title}
        </p>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Moon phase                                                                */
/* -------------------------------------------------------------------------- */

/** SVG path for the illuminated part of a moon of radius r, drawn around (0, 0). */
function moonLitPath(fraction: number, r: number): string {
  const f = Math.min(0.9995, Math.max(0.0005, fraction))
  const litOnRight = f < 0.5
  const phaseAngle = f < 0.5 ? 2 * Math.PI * f : 2 * Math.PI * (1 - f)
  const cos = Math.cos(phaseAngle)
  const bulgeRight = cos > 0
  const rx = Math.max(0.01, Math.abs(cos) * r)
  const outerSweep = litOnRight ? 1 : 0
  const innerSweep = litOnRight ? (bulgeRight ? 0 : 1) : bulgeRight ? 1 : 0
  return `M 0 ${-r} A ${r} ${r} 0 0 ${outerSweep} 0 ${r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} 0 ${-r} Z`
}

export function MoonDiagram({
  moon,
  reducedMotion,
}: {
  moon: MoonInfo
  reducedMotion: boolean
}) {
  const pathRef = useRef<SVGPathElement>(null)
  const litPctRef = useRef<HTMLParagraphElement>(null)
  const startFraction = Math.min(0.02, moon.fraction)

  useLayoutEffect(() => {
    const pathEl = pathRef.current
    if (!pathEl) return

    const apply = (fraction: number) => {
      pathEl.setAttribute('d', moonLitPath(fraction, 21))
      if (litPctRef.current) {
        const lit = (1 - Math.cos(2 * Math.PI * fraction)) / 2
        litPctRef.current.textContent = `${Math.round(lit * 100)}% lit`
      }
    }

    if (reducedMotion) {
      apply(moon.fraction)
      return
    }

    const state = { f: startFraction }
    apply(state.f)

    const ctx = gsap.context(() => {
      gsap.to(state, {
        f: Math.max(startFraction, moon.fraction),
        duration: 1.0,
        delay: 0.35,
        ease: 'power2.out',
        onUpdate: () => apply(state.f),
        onComplete: () => apply(moon.fraction),
      })
    }, pathEl)

    return () => ctx.revert()
  }, [moon.fraction, reducedMotion, startFraction])

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="-36 -36 72 72"
        className="h-[56px] w-[56px] sm:h-[62px] sm:w-[62px]"
        role="img"
        aria-label={`Moon phase: ${moon.phase}, ${moon.illumination} percent lit`}
      >
        <circle
          cx="0"
          cy="0"
          r="30"
          fill="none"
          stroke="#2A1608"
          strokeOpacity="0.22"
          strokeWidth="2.5"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
        <circle cx="0" cy="0" r="21" fill="#2A1608" />
        <path ref={pathRef} d={moonLitPath(startFraction, 21)} fill="#FFD24A" />
      </svg>
      <p className="mt-1 text-center text-[12.5px] font-extrabold leading-none sm:text-[13.5px]">
        {moon.phase}
      </p>
      <p
        ref={litPctRef}
        className="mt-1 font-mono text-[10px] font-bold uppercase tracking-wide text-ink/60"
      >
        {moon.illumination}% lit
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Confidence gauge                                                          */
/* -------------------------------------------------------------------------- */

const GAUGE_LENGTH = Math.PI * 44

export function ConfidenceGauge({
  confidence,
  label,
  reducedMotion,
}: {
  confidence: number
  label: string
  reducedMotion: boolean
}) {
  const arcRef = useRef<SVGPathElement>(null)
  const pctRef = useRef<SVGTextElement>(null)

  useLayoutEffect(() => {
    const arc = arcRef.current
    const pct = pctRef.current
    if (!arc || !pct) return

    const finalOffset = GAUGE_LENGTH * (1 - confidence / 100)

    if (reducedMotion) {
      arc.style.strokeDashoffset = `${finalOffset}`
      pct.textContent = `${confidence}%`
      return
    }

    arc.style.strokeDashoffset = `${GAUGE_LENGTH}`
    pct.textContent = '0%'

    const counter = { v: 0 }
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        v: confidence,
        duration: 1.0,
        delay: 0.35,
        ease: 'power2.out',
        onUpdate: () => {
          const p = counter.v / 100
          arc.style.strokeDashoffset = `${GAUGE_LENGTH * (1 - p)}`
          pct.textContent = `${Math.round(counter.v)}%`
        },
        onComplete: () => {
          arc.style.strokeDashoffset = `${finalOffset}`
          pct.textContent = `${confidence}%`
        },
      })
    }, arc)

    return () => {
      ctx.revert()
      arc.style.strokeDashoffset = `${finalOffset}`
      pct.textContent = `${confidence}%`
    }
  }, [confidence, reducedMotion])

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 120 70"
        className="h-auto w-[98px] sm:w-[108px]"
        role="img"
        aria-label={`Oracle confidence: ${confidence} percent, ${label}`}
      >
        <path
          d="M 16 62 A 44 44 0 0 1 104 62"
          fill="none"
          stroke="#EAD8BD"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          ref={arcRef}
          d="M 16 62 A 44 44 0 0 1 104 62"
          fill="none"
          stroke="#177A4A"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={GAUGE_LENGTH}
          strokeDashoffset={GAUGE_LENGTH}
        />
        <text
          ref={pctRef}
          x="60"
          y="57"
          textAnchor="middle"
          fontFamily="Caprasimo, serif"
          fontSize="27"
          fill="#2A1608"
        >
          {confidence}%
        </text>
      </svg>
      <p className="mt-0.5 text-center text-[12.5px] font-extrabold leading-tight sm:text-[13.5px]">
        {label}
      </p>
    </div>
  )
}
