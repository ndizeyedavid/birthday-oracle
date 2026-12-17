import type { CSSProperties } from 'react'

interface ShapeProps {
  className?: string
  style?: CSSProperties
}

function Squiggle({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 88 24" fill="none" className={className} style={style} aria-hidden="true">
      <path
        d="M4 12 Q13 2 22 12 T40 12 T58 12 T76 12 T84 8"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Plus({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} style={style} aria-hidden="true">
      <path d="M14 4 V24 M4 14 H24" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  )
}

function Donut({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={style} aria-hidden="true">
      <circle cx="20" cy="20" r="12" stroke="currentColor" strokeWidth="7" />
    </svg>
  )
}

function Zigzag({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 76 22" fill="none" className={className} style={style} aria-hidden="true">
      <path
        d="M4 18 L14 4 L24 18 L34 4 L44 18 L54 4 L64 18 L72 7"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function DashRing({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} style={style} aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="2 11"
      />
    </svg>
  )
}

function Rainbow({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 120 64" fill="none" className={className} style={style} aria-hidden="true">
      <path d="M6 60 A54 54 0 0 1 114 60" stroke="#F2710C" strokeWidth="13" strokeLinecap="round" />
      <path d="M27 60 A33 33 0 0 1 93 60" stroke="#FFD24A" strokeWidth="11" strokeLinecap="round" />
      <path d="M45 60 A15 15 0 0 1 75 60" stroke="#FFF6E8" strokeWidth="9" strokeLinecap="round" />
    </svg>
  )
}

export default function BackgroundDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Flat deep-tangerine blobs */}
      <div className="blob blob-a absolute -left-40 -top-44 h-[30rem] w-[30rem] bg-tangerine-deep sm:h-[38rem] sm:w-[38rem]" />
      <div className="blob blob-b absolute -right-44 top-[30%] h-[24rem] w-[24rem] bg-tangerine-deep sm:h-[30rem] sm:w-[30rem]" />
      <div className="blob blob-c absolute -bottom-40 left-[5%] h-[22rem] w-[22rem] bg-tangerine-light sm:h-[28rem] sm:w-[28rem]" />

      {/* Flat ring rising out of the top-right corner */}
      <div className="float-3 absolute -right-24 -top-28 size-[22rem] rounded-full border-[44px] border-tangerine-deep/70 sm:size-[27rem] sm:border-[56px]" />
      <div className="float-1 absolute -bottom-36 -right-28 size-[20rem] rounded-full border-[40px] border-tangerine-light/70 sm:size-[25rem] sm:border-[50px]" />

      {/* Dotted texture */}
      <div className="bg-dots absolute inset-0" />

      {/* Scattered flat doodles */}
      <Squiggle
        className="float-1 absolute left-[3%] top-[24%] w-20 text-tangerine-deep sm:w-24"
        style={{ animationDelay: '-1.2s' }}
      />
      <Plus className="float-2 absolute left-[29%] top-[7%] w-5 text-ink/25 sm:w-6" />
      <DashRing className="spin-slow absolute right-[6%] top-[13%] w-12 text-paper/90 sm:w-16" />
      <Donut className="float-1 absolute left-[7%] top-[47%] w-9 text-paper/90 sm:w-12" />
      <Plus
        className="float-3 absolute right-[5%] top-[64%] w-6 text-tangerine-deep sm:w-8"
        style={{ animationDelay: '-0.8s' }}
      />
      <Rainbow
        className="float-2 absolute bottom-[5%] left-[3%] w-24 sm:w-32"
        style={{ animationDelay: '-2s' }}
      />
      <Zigzag
        className="float-3 absolute bottom-[13%] right-[5%] w-20 text-sunbeam sm:w-24"
        style={{ animationDelay: '-1.6s' }}
      />
      <Donut className="spin-slow absolute bottom-[24%] left-[13%] w-6 text-leaf sm:w-8" />
      <Plus className="float-2 absolute left-[19%] top-[14%] w-4 text-sunbeam sm:w-5" />
      <DashRing
        className="spin-slow absolute bottom-[6%] left-[34%] hidden w-10 text-ink/25 lg:block"
        style={{ animationDuration: '34s' }}
      />
      <Squiggle
        className="float-2 absolute right-[20%] top-[8%] hidden w-16 text-paper/80 lg:block"
        style={{ animationDelay: '-2.4s' }}
      />
      <Plus className="float-1 absolute bottom-[38%] right-[12%] w-4 text-paper/90 lg:block" />

      {/* Solid dots */}
      <div className="float-3 absolute left-[22%] top-[58%] size-3 rounded-full bg-sunbeam sm:size-4" />
      <div className="float-1 absolute right-[8%] top-[35%] size-4 rounded-full bg-tangerine-light sm:size-5" />
      <div className="float-2 absolute left-[4%] top-[74%] size-2.5 rounded-full bg-ink/25" />
      <div className="float-1 absolute right-[23%] bottom-[9%] size-3 rounded-full bg-ink/25" />
    </div>
  )
}
