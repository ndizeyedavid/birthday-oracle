import { useLayoutEffect, useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { LuCalendarDays } from 'react-icons/lu'
import { themeForMonth } from '../lib/predictor'
import MonthMotif from './MonthMotif'

interface CalendarPageProps {
  monthIndex: number
  monthName: string
  day: number
  weekday: string
  headingRef: RefObject<HTMLHeadingElement | null>
  reducedMotion: boolean
}

export default function CalendarPage({
  monthIndex,
  monthName,
  day,
  weekday,
  headingRef,
  reducedMotion,
}: CalendarPageProps) {
  const pageRef = useRef<HTMLDivElement>(null)
  const theme = themeForMonth(monthIndex)

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page || reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        page,
        { rotationX: -92, y: -10, opacity: 0.25 },
        {
          rotationX: 0,
          y: 0,
          opacity: 1,
          duration: 0.8,
          delay: 0.08,
          ease: 'back.out(1.4)',
          transformOrigin: 'top center',
          transformPerspective: 700,
          clearProps: 'transform,opacity',
        },
      )
    }, pageRef)
    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <h2
      ref={headingRef}
      tabIndex={-1}
      aria-label={`${monthName} ${day}`}
      className="relative w-[190px] shrink-0 outline-none sm:w-[200px]"
    >
      {/* Binder rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-3 z-20 flex justify-center gap-16"
      >
        <span className="block h-7 w-3.5 rounded-full border-[2.5px] border-ink bg-leaf" />
        <span className="block h-7 w-3.5 rounded-full border-[2.5px] border-ink bg-leaf" />
      </div>

      <div
        ref={pageRef}
        className="relative rounded-[18px] border-[3px] border-ink bg-cream shadow-[5px_5px_0_0_#2A1608]"
      >
        <div
          className="flex items-center justify-between gap-2 rounded-t-[13px] border-b-[3px] border-ink px-3 py-2.5"
          style={{ backgroundColor: theme.accent, color: theme.accentText }}
        >
          <MonthMotif motif={theme.motif} className="h-4 w-4 shrink-0 opacity-90" />
          <span className="block font-mono text-[12px] font-bold uppercase tracking-[0.22em]">
            {monthName}
          </span>
          <MonthMotif motif={theme.motif} className="h-4 w-4 shrink-0 opacity-90" />
        </div>
        <div className="flex flex-col items-center px-3 pb-3.5 pt-2">
          <span className="block font-display text-[6.4rem] leading-[0.9] tracking-[-0.02em] text-ink sm:text-[7rem]">
            {day}
          </span>
          <span className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink/70">
            <LuCalendarDays size={12} strokeWidth={2.5} aria-hidden="true" />
            {weekday}
          </span>
        </div>
      </div>
    </h2>
  )
}
