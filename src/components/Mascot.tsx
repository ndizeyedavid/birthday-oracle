import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import confetti from 'canvas-confetti'
import type { SoundName } from '../lib/sound'

export type MascotMood = 'idle' | 'curious' | 'thinking' | 'celebrate'

type ReactionName = 'squish' | 'spin' | 'dizzy' | 'tongue' | 'shy' | 'royal'

interface ReactionDef {
  name: ReactionName
  line: string
  sound: SoundName
}

const STORAGE_KEY = 'birthday-oracle-cal-pokes'
const UNLOCK_AT = 10

const BASE_REACTIONS: ReactionDef[] = [
  { name: 'squish', line: 'Oof! Personal space, pal.', sound: 'poke' },
  { name: 'spin', line: 'Wheee! Again, again!', sound: 'boing' },
  { name: 'dizzy', line: 'Too many birthdays. Room spinning.', sound: 'poke' },
  { name: 'tongue', line: 'Bleh. I know nothing. Probably.', sound: 'poke' },
  { name: 'shy', line: 'Stop it, my pages are going red.', sound: 'poke' },
]

const ROYAL_REACTION: ReactionDef = {
  name: 'royal',
  line: 'Bow before Cal, Keeper of Birthdays.',
  sound: 'boing',
}

function readPokes(): number {
  try {
    const stored = Number(window.localStorage.getItem(STORAGE_KEY))
    return Number.isFinite(stored) && stored > 0 ? Math.floor(stored) : 0
  } catch {
    return 0
  }
}

function savePokes(count: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(count))
  } catch {
    // Storage can be blocked, pokes just won't persist.
  }
}

type Expression = MascotMood | ReactionName

interface MascotProps {
  mood: MascotMood
  reducedMotion?: boolean
  className?: string
  /** Auto speech bubble when this text changes (for example the zodiac quip on reveal). */
  announcement?: string | null
  /** Bump to replay the same announcement (for example after a re-roll). */
  announcementKey?: number
  onSound?: (sound: SoundName) => void
}

const ARMS: Record<MascotMood, { left: number; right: number }> = {
  idle: { left: 0, right: 0 },
  curious: { left: 0, right: -12 },
  thinking: { left: 0, right: 108 },
  celebrate: { left: 128, right: -128 },
}

const BROWS: Record<Expression, { left: string; right: string }> = {
  idle: { left: 'M63 74 Q72 69 81 73', right: 'M99 73 Q108 69 117 74' },
  curious: { left: 'M63 74 Q72 69 81 73', right: 'M99 69 Q108 61 117 66' },
  thinking: { left: 'M63 73 Q72 71 80 76', right: 'M100 76 Q108 71 117 73' },
  celebrate: { left: 'M62 71 Q72 64 82 69', right: 'M98 69 Q108 64 118 71' },
  squish: { left: 'M63 77 Q72 73 81 76', right: 'M99 76 Q108 73 117 77' },
  spin: { left: 'M62 71 Q72 64 82 69', right: 'M98 69 Q108 64 118 71' },
  dizzy: { left: 'M63 72 Q72 66 81 72', right: 'M99 72 Q108 66 117 72' },
  tongue: { left: 'M63 74 Q72 69 81 73', right: 'M99 68 Q108 60 117 65' },
  shy: { left: 'M64 73 Q72 68 80 71', right: 'M100 71 Q108 68 116 73' },
  royal: { left: 'M62 71 Q72 64 82 69', right: 'M98 69 Q108 64 118 71' },
}

const PILL_EYES: Expression[] = ['idle', 'curious', 'thinking', 'shy', 'tongue']

function ThoughtBubbles() {
  return (
    <g>
      <circle
        className="mascot-thought"
        style={{ opacity: 0 }}
        cx="150"
        cy="49"
        r="4.5"
        fill="#FFFDF8"
        stroke="#2A1608"
        strokeWidth="3"
      />
      <circle
        className="mascot-thought"
        style={{ opacity: 0 }}
        cx="160"
        cy="36"
        r="6.2"
        fill="#FFFDF8"
        stroke="#2A1608"
        strokeWidth="3"
      />
      <circle
        className="mascot-thought"
        style={{ opacity: 0 }}
        cx="171"
        cy="21"
        r="7.8"
        fill="#FFFDF8"
        stroke="#2A1608"
        strokeWidth="3"
      />
    </g>
  )
}

export default function Mascot({
  mood,
  reducedMotion = false,
  className = '',
  announcement = null,
  announcementKey = 0,
  onSound,
}: MascotProps) {
  const rootRef = useRef<SVGSVGElement>(null)
  const leftArmRef = useRef<SVGGElement>(null)
  const rightArmRef = useRef<SVGGElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const crownRef = useRef<SVGGElement>(null)
  const prevCrownedRef = useRef<boolean | null>(null)
  const cycleRef = useRef(0)
  const idRef = useRef(0)
  const reactionTimer = useRef<number | null>(null)
  const bubbleTimer = useRef<number | null>(null)

  const [pokes, setPokes] = useState<number>(readPokes)
  const [reaction, setReaction] = useState<{ name: ReactionName; id: number } | null>(null)
  const [bubble, setBubble] = useState<{ text: string; id: number } | null>(null)

  const crowned = pokes >= UNLOCK_AT
  const reactionActive = reaction !== null
  const expression: Expression = reaction ? reaction.name : mood

  const clearTimers = () => {
    if (reactionTimer.current !== null) {
      window.clearTimeout(reactionTimer.current)
      reactionTimer.current = null
    }
    if (bubbleTimer.current !== null) {
      window.clearTimeout(bubbleTimer.current)
      bubbleTimer.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (reactionTimer.current !== null) window.clearTimeout(reactionTimer.current)
      if (bubbleTimer.current !== null) window.clearTimeout(bubbleTimer.current)
    }
  }, [])

  // Announcement bubble (for example when the forecast lands).
  useEffect(() => {
    if (mood !== 'celebrate' || !announcement) return
    const id = ++idRef.current
    setBubble({ text: announcement, id })
    if (bubbleTimer.current !== null) window.clearTimeout(bubbleTimer.current)
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 3200)
  }, [announcement, announcementKey, mood])

  // Crown drop when Cal unlocks the royal title (skip on first mount if already crowned).
  useEffect(() => {
    if (prevCrownedRef.current === null) {
      prevCrownedRef.current = crowned
      return
    }
    const wasCrowned = prevCrownedRef.current
    prevCrownedRef.current = crowned
    const crown = crownRef.current
    if (!crowned || wasCrowned || !crown || reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        crown,
        { y: -26, rotation: -18, scale: 0.4, opacity: 0, transformOrigin: '50% 100%' },
        {
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.8,
          delay: 0.35,
          ease: 'elastic.out(1, 0.45)',
        },
      )
    }, crown)

    return () => ctx.revert()
  }, [crowned, reducedMotion])

  // Idle bob, blink and thinking bubbles.
  useEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const ctx = gsap.context(() => {
      gsap.to('.mascot-bob', {
        y: mood === 'celebrate' ? -9 : -5,
        duration: mood === 'celebrate' ? 0.5 : 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      if (!reactionActive && mood !== 'celebrate') {
        const eyes = gsap.utils.toArray<SVGElement>('.mascot-eye')
        if (eyes.length) {
          gsap
            .timeline({ repeat: -1, repeatDelay: 2.3 })
            .to(eyes, {
              scaleY: 0.12,
              duration: 0.07,
              ease: 'power2.in',
              transformOrigin: '50% 50%',
            })
            .to(eyes, {
              scaleY: 1,
              duration: 0.1,
              delay: 0.06,
              ease: 'power2.out',
              transformOrigin: '50% 50%',
            })
        }
      }

      if (mood === 'thinking' && !reactionActive) {
        gsap.to('.mascot-thought', {
          opacity: 1,
          scale: 1.12,
          duration: 0.55,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          stagger: { each: 0.2, from: 'start' },
          transformOrigin: '50% 50%',
        })
      }
    }, root)

    return () => ctx.revert()
  }, [mood, reducedMotion, reactionActive])

  // Arms pose per mood (kept separate so mood changes tween from the live pose).
  useEffect(() => {
    const left = leftArmRef.current
    const right = rightArmRef.current
    if (!left || !right) return
    const arms = ARMS[mood]

    if (reducedMotion) {
      gsap.set(left, { rotation: arms.left, svgOrigin: '42 110' })
      gsap.set(right, { rotation: arms.right, svgOrigin: '138 110' })
      return
    }

    gsap.to(left, {
      rotation: arms.left,
      svgOrigin: '42 110',
      duration: 0.45,
      ease: 'back.out(2)',
      overwrite: 'auto',
    })
    gsap.to(right, {
      rotation: arms.right,
      svgOrigin: '138 110',
      duration: 0.45,
      ease: 'back.out(2)',
      overwrite: 'auto',
    })
  }, [mood, reducedMotion])

  const playReaction = useCallback(
    (name: ReactionName) => {
      const root = rootRef.current
      if (!root || reducedMotion) return

      gsap.killTweensOf(root)
      gsap.set(root, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, clearProps: 'transform' })

      const cleanup = () => {
        gsap.set(root, { clearProps: 'transform' })
      }
      const bottomOrigin = '50% 100%'

      switch (name) {
        case 'squish': {
          gsap
            .timeline({ onComplete: cleanup })
            .to(root, {
              scaleX: 1.22,
              scaleY: 0.78,
              duration: 0.1,
              ease: 'power2.out',
              transformOrigin: bottomOrigin,
            })
            .to(root, {
              scaleX: 0.9,
              scaleY: 1.12,
              duration: 0.14,
              ease: 'power2.inOut',
              transformOrigin: bottomOrigin,
            })
            .to(root, {
              scaleX: 1,
              scaleY: 1,
              duration: 0.55,
              ease: 'elastic.out(1, 0.45)',
              transformOrigin: bottomOrigin,
            })
          break
        }
        case 'spin': {
          gsap
            .timeline({ onComplete: cleanup })
            .to(root, { y: -22, duration: 0.24, ease: 'power2.out' }, 0)
            .to(
              root,
              {
                rotation: 360,
                duration: 0.72,
                ease: 'back.out(1.4)',
                transformOrigin: '50% 65%',
              },
              0,
            )
            .to(root, { y: 0, duration: 0.42, ease: 'bounce.out' }, 0.24)
          break
        }
        case 'dizzy': {
          gsap
            .timeline({ onComplete: cleanup })
            .to(root, {
              keyframes: [
                { rotation: -12, x: -5 },
                { rotation: 12, x: 5 },
                { rotation: -8, x: -3 },
                { rotation: 8, x: 3 },
                { rotation: 0, x: 0 },
              ],
              duration: 1.05,
              ease: 'sine.inOut',
              transformOrigin: '50% 80%',
            })
          break
        }
        case 'tongue': {
          gsap
            .timeline({ onComplete: cleanup })
            .to(root, {
              scaleY: 0.82,
              scaleX: 1.12,
              duration: 0.1,
              ease: 'power2.out',
              transformOrigin: bottomOrigin,
            })
            .to(root, {
              scaleY: 1,
              scaleX: 1,
              duration: 0.55,
              ease: 'elastic.out(1, 0.4)',
              transformOrigin: bottomOrigin,
            })
          break
        }
        case 'shy': {
          gsap
            .timeline({ onComplete: cleanup })
            .to(root, {
              rotation: -6,
              x: -4,
              duration: 0.16,
              ease: 'sine.inOut',
              transformOrigin: bottomOrigin,
            })
            .to(root, { rotation: 6, x: 4, duration: 0.24, ease: 'sine.inOut' })
            .to(root, { rotation: 0, x: 0, duration: 0.3, ease: 'sine.inOut' })
          break
        }
        case 'royal': {
          gsap
            .timeline({ onComplete: cleanup })
            .to(root, { y: -28, duration: 0.26, ease: 'power2.out' }, 0)
            .to(
              root,
              {
                rotation: 360,
                duration: 0.72,
                ease: 'back.out(1.5)',
                transformOrigin: '50% 65%',
              },
              0,
            )
            .to(root, { y: 0, duration: 0.44, ease: 'bounce.out' }, 0.26)
          break
        }
      }
    },
    [reducedMotion],
  )

  const poke = () => {
    const nextCount = pokes + 1
    const unlocking = nextCount === UNLOCK_AT
    setPokes(nextCount)
    savePokes(nextCount)

    let def: ReactionDef
    if (unlocking) {
      def = ROYAL_REACTION
      cycleRef.current = 0
    } else if (nextCount > UNLOCK_AT) {
      const pool = [...BASE_REACTIONS, ROYAL_REACTION]
      def = pool[cycleRef.current % pool.length]
      cycleRef.current += 1
    } else {
      def = BASE_REACTIONS[cycleRef.current % BASE_REACTIONS.length]
      cycleRef.current += 1
    }

    const id = ++idRef.current
    clearTimers()
    setReaction({ name: def.name, id })
    setBubble({ text: def.line, id })
    onSound?.(def.sound)
    playReaction(def.name)

    if (unlocking && !reducedMotion) {
      const button = buttonRef.current
      if (button) {
        const rect = button.getBoundingClientRect()
        confetti({
          particleCount: 46,
          spread: 70,
          startVelocity: 30,
          scalar: 0.85,
          ticks: 170,
          origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          },
          colors: ['#FFD24A', '#FFF6E8', '#177A4A', '#2A1608', '#FF8A1E', '#E8503A'],
          disableForReducedMotion: true,
        })
      }
    }

    reactionTimer.current = window.setTimeout(() => {
      setReaction(null)
      reactionTimer.current = null
    }, 1250)
    bubbleTimer.current = window.setTimeout(() => {
      setBubble(null)
      bubbleTimer.current = null
    }, 2600)
  }

  const brows = BROWS[expression]
  const isHappyArcs = expression === 'celebrate' || expression === 'spin' || expression === 'royal'

  return (
    <div className={className}>
      {bubble ? (
        <div
          key={bubble.id}
          role="status"
          aria-live="polite"
          className="bubble-pop pointer-events-none absolute bottom-[62%] right-[82%] z-30 w-max max-w-[180px] sm:max-w-[210px]"
        >
          <div className="relative rounded-[14px] border-2 border-ink bg-paper px-3 py-2 text-[13px] font-bold leading-snug text-ink shadow-[0_3px_0_0_#D3BB98]">
            {bubble.text}
            <span
              className="absolute -right-[7px] bottom-2.5 size-3 rotate-45 border-r-2 border-t-2 border-ink bg-paper"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : null}

      <button
        ref={buttonRef}
        type="button"
        onClick={poke}
        aria-label={crowned ? 'Poke Cal, the crowned calendar mascot' : 'Poke Cal the calendar mascot'}
        title={crowned ? 'Poke Cal (royalty)' : 'Poke Cal'}
        className="block w-full cursor-pointer touch-manipulation rounded-[22px] outline-none transition-transform duration-100 active:scale-[0.97] focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <svg
          ref={rootRef}
          viewBox="0 0 180 170"
          className="block h-auto w-full"
          role="img"
          aria-label={
            mood === 'celebrate'
              ? 'Cal the calendar mascot cheering'
              : mood === 'thinking'
                ? 'Cal the calendar mascot thinking hard'
                : mood === 'curious'
                  ? 'Cal the calendar mascot looking curious'
                  : 'Cal the calendar mascot smiling'
          }
        >
          <g className="mascot-bob">
            {mood === 'thinking' && !reactionActive ? <ThoughtBubbles /> : null}

            {/* Arms */}
            <g ref={leftArmRef}>
              <path d="M42 110 Q28 118 22 132" fill="none" stroke="#2A1608" strokeWidth="6" strokeLinecap="round" />
              <circle cx="20" cy="136" r="8" fill="#FFD24A" stroke="#2A1608" strokeWidth="4" />
            </g>
            <g ref={rightArmRef}>
              <path d="M138 110 Q152 118 158 132" fill="none" stroke="#2A1608" strokeWidth="6" strokeLinecap="round" />
              <circle cx="160" cy="136" r="8" fill="#FFD24A" stroke="#2A1608" strokeWidth="4" />
            </g>

            {/* Binder rings */}
            <rect x="58" y="16" width="12" height="30" rx="6" fill="#177A4A" stroke="#2A1608" strokeWidth="4.5" />
            <rect x="110" y="16" width="12" height="30" rx="6" fill="#177A4A" stroke="#2A1608" strokeWidth="4.5" />

            {/* Royal crown, earned after enough pokes */}
            {crowned ? (
              <g ref={crownRef}>
                <path
                  d="M72 35 L70 12 L82 20 L90 8 L98 20 L110 12 L108 35 Z"
                  fill="#FFD24A"
                  stroke="#2A1608"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <circle cx="70" cy="12" r="2.8" fill="#E8503A" stroke="#2A1608" strokeWidth="2.2" />
                <circle cx="90" cy="8" r="3" fill="#E8503A" stroke="#2A1608" strokeWidth="2.2" />
                <circle cx="110" cy="12" r="2.8" fill="#E8503A" stroke="#2A1608" strokeWidth="2.2" />
                <circle cx="90" cy="27" r="2.8" fill="#177A4A" stroke="#2A1608" strokeWidth="1.8" />
              </g>
            ) : null}

            {/* Calendar body */}
            <rect x="38" y="34" width="104" height="112" rx="20" fill="#FFD24A" stroke="#2A1608" strokeWidth="5" />

            {/* Cheeks */}
            <circle
              cx="57"
              cy="104"
              r={expression === 'shy' ? 9 : 7}
              fill="#E8503A"
              opacity={expression === 'shy' ? 0.85 : 0.55}
            />
            <circle
              cx="123"
              cy="104"
              r={expression === 'shy' ? 9 : 7}
              fill="#E8503A"
              opacity={expression === 'shy' ? 0.85 : 0.55}
            />

            {/* Eyebrows */}
            <path d={brows.left} fill="none" stroke="#2A1608" strokeWidth="4.5" strokeLinecap="round" />
            <path d={brows.right} fill="none" stroke="#2A1608" strokeWidth="4.5" strokeLinecap="round" />

            {/* Eyes */}
            {isHappyArcs ? (
              <>
                <path d="M62 92 Q72 77 82 92" fill="none" stroke="#2A1608" strokeWidth="5.5" strokeLinecap="round" />
                <path d="M98 92 Q108 77 118 92" fill="none" stroke="#2A1608" strokeWidth="5.5" strokeLinecap="round" />
              </>
            ) : expression === 'squish' ? (
              <>
                <path
                  d="M64 83 L81 90 L64 97"
                  fill="none"
                  stroke="#2A1608"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M116 83 L99 90 L116 97"
                  fill="none"
                  stroke="#2A1608"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            ) : expression === 'dizzy' ? (
              <>
                <path d="M64 82 L80 98 M80 82 L64 98" fill="none" stroke="#2A1608" strokeWidth="5.5" strokeLinecap="round" />
                <path
                  d="M100 82 L116 98 M116 82 L100 98"
                  fill="none"
                  stroke="#2A1608"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
              </>
            ) : expression === 'tongue' ? (
              <>
                <rect className="mascot-eye" x="66" y="81" width="12" height="18" rx="6" fill="#2A1608" />
                <path d="M99 90 Q108 81 117 90" fill="none" stroke="#2A1608" strokeWidth="5.5" strokeLinecap="round" />
              </>
            ) : PILL_EYES.includes(expression) ? (
              <>
                <rect className="mascot-eye" x="66" y="81" width="12" height="18" rx="6" fill="#2A1608" />
                <rect className="mascot-eye" x="102" y="81" width="12" height="18" rx="6" fill="#2A1608" />
              </>
            ) : null}

            {/* Mouth */}
            {expression === 'idle' && (
              <path d="M79 110 Q90 120 101 110" fill="none" stroke="#2A1608" strokeWidth="5" strokeLinecap="round" />
            )}
            {expression === 'curious' && <ellipse cx="90" cy="115" rx="5" ry="6.5" fill="#2A1608" />}
            {expression === 'thinking' && (
              <path
                d="M79 113 Q84.5 108.5 90 113 Q95.5 117.5 101 112"
                fill="none"
                stroke="#2A1608"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            )}
            {isHappyArcs && (
              <>
                <path
                  d="M73 106 Q90 112 107 106 Q105 131 90 131 Q75 131 73 106 Z"
                  fill="#2A1608"
                  stroke="#2A1608"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M81 123 Q90 115 99 123 Q90 132 81 123 Z" fill="#E8503A" />
              </>
            )}
            {expression === 'squish' && <ellipse cx="90" cy="114" rx="5.5" ry="7" fill="#2A1608" />}
            {expression === 'dizzy' && (
              <path
                d="M78 114 Q84 107 90 114 Q96 121 102 114"
                fill="none"
                stroke="#2A1608"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            )}
            {expression === 'tongue' && (
              <>
                <path
                  d="M74 105 Q90 111 106 105 Q104 124 90 124 Q76 124 74 105 Z"
                  fill="#2A1608"
                  stroke="#2A1608"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path
                  d="M83 118 Q90 112 97 118 Q99 132 90 136 Q81 132 83 118 Z"
                  fill="#E8503A"
                  stroke="#2A1608"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </>
            )}
            {expression === 'shy' && (
              <path d="M83 114 Q90 120 97 114" fill="none" stroke="#2A1608" strokeWidth="5" strokeLinecap="round" />
            )}
          </g>
        </svg>
      </button>
    </div>
  )
}
