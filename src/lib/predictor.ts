export interface MonthInfo {
  index: number
  name: string
  short: string
}

export const MONTHS: MonthInfo[] = [
  { index: 0, name: 'January', short: 'Jan' },
  { index: 1, name: 'February', short: 'Feb' },
  { index: 2, name: 'March', short: 'Mar' },
  { index: 3, name: 'April', short: 'Apr' },
  { index: 4, name: 'May', short: 'May' },
  { index: 5, name: 'June', short: 'Jun' },
  { index: 6, name: 'July', short: 'Jul' },
  { index: 7, name: 'August', short: 'Aug' },
  { index: 8, name: 'September', short: 'Sep' },
  { index: 9, name: 'October', short: 'Oct' },
  { index: 10, name: 'November', short: 'Nov' },
  { index: 11, name: 'December', short: 'Dec' },
]

export type MonthMotifKey =
  | 'snow'
  | 'hearts'
  | 'sprout'
  | 'rain'
  | 'flower'
  | 'sun'
  | 'slice'
  | 'icecream'
  | 'pencil'
  | 'pumpkin'
  | 'leaf'
  | 'gift'

export interface MonthTheme {
  accent: string
  accentText: string
  stage: string
  doodle: string
  motif: MonthMotifKey
}

export const MONTH_THEMES: MonthTheme[] = [
  { accent: '#1F6B9E', accentText: '#FFF6E8', stage: '#DCEFFB', doodle: '#ABD8F2', motif: 'snow' },
  { accent: '#B83255', accentText: '#FFF6E8', stage: '#FFE0E4', doodle: '#FFB8C3', motif: 'hearts' },
  { accent: '#1B7550', accentText: '#FFF6E8', stage: '#DDF3E4', doodle: '#AEE3C2', motif: 'sprout' },
  { accent: '#2E66A8', accentText: '#FFF6E8', stage: '#DAEBFB', doodle: '#AFD2F3', motif: 'rain' },
  { accent: '#B23A7A', accentText: '#FFF6E8', stage: '#FDE0EE', doodle: '#F8BBD9', motif: 'flower' },
  { accent: '#FFC93C', accentText: '#2A1608', stage: '#FFF0C2', doodle: '#FFDE7E', motif: 'sun' },
  { accent: '#BF3F24', accentText: '#FFF6E8', stage: '#FFE1D4', doodle: '#FFC0A8', motif: 'slice' },
  { accent: '#A85514', accentText: '#FFF6E8', stage: '#FFE7CC', doodle: '#FFCE9E', motif: 'icecream' },
  { accent: '#9A4F1D', accentText: '#FFF6E8', stage: '#FAE6D2', doodle: '#EEC7A2', motif: 'pencil' },
  { accent: '#B84A1B', accentText: '#FFF6E8', stage: '#FFE2CC', doodle: '#FFBF94', motif: 'pumpkin' },
  { accent: '#7E4426', accentText: '#FFF6E8', stage: '#F5E3D2', doodle: '#E5C4A5', motif: 'leaf' },
  { accent: '#177A4A', accentText: '#FFF6E8', stage: '#DDF4E7', doodle: '#B0E4CB', motif: 'gift' },
]

export function themeForMonth(index: number): MonthTheme {
  return MONTH_THEMES[index] ?? MONTH_THEMES[0]
}

export interface ZodiacInfo {
  name: string
  symbol: string
  line: string
  /** Position on the classic wheel: 0 = Aries ... 11 = Pisces */
  wheelIndex: number
}

export interface NumerologyInfo {
  number: number
  sum: number
  title: string
  line: string
}

export interface MoonInfo {
  phase: string
  illumination: number
  /** Position in the lunar cycle, 0 = new moon, 0.5 = full moon */
  fraction: number
  waxing: boolean
  line: string
}

export interface Prediction {
  name: string
  monthIndex: number
  monthName: string
  day: number
  year: number
  weekday: string
  zodiac: ZodiacInfo
  numerology: NumerologyInfo
  moon: MoonInfo
  confidence: number
  confidenceLabel: string
}

/* -------------------------------------------------------------------------- */
/*  Deterministic hash (cyrb53)                                               */
/* -------------------------------------------------------------------------- */

function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed
  let h2 = 0x41c6ce57 ^ seed
  for (let i = 0, ch: number; i < str.length; i++) {
    ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507)
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return 4294967296 * (2097151 & h2) + (h1 >>> 0)
}

/** Deterministic float in [0, 1) from a string. */
function unit(str: string): number {
  return cyrb53(str) / 9007199254740992
}

/* -------------------------------------------------------------------------- */
/*  Zodiac                                                                    */
/* -------------------------------------------------------------------------- */

// Last day of each month's "first" sign (index = month).
const ZODIAC_CUTOFFS: ReadonlyArray<readonly [number, number]> = [
  [0, 19], // Capricorn ends Jan 19
  [1, 18], // Aquarius ends Feb 18
  [2, 20], // Pisces ends Mar 20
  [3, 19], // Aries ends Apr 19
  [4, 20], // Taurus ends May 20
  [5, 20], // Gemini ends Jun 20
  [6, 22], // Cancer ends Jul 22
  [7, 22], // Leo ends Aug 22
  [8, 22], // Virgo ends Sep 22
  [9, 22], // Libra ends Oct 22
  [10, 21], // Scorpio ends Nov 21
  [11, 21], // Sagittarius ends Dec 21
]

const ZODIAC_SIGNS: ZodiacInfo[] = [
  {
    name: 'Capricorn',
    symbol: '♑',
    line: 'Stubborn, stylish, secretly soft.',
    wheelIndex: 9,
  },
  {
    name: 'Aquarius',
    symbol: '♒',
    line: 'Collects weird facts and even weirder friends.',
    wheelIndex: 10,
  },
  {
    name: 'Pisces',
    symbol: '♓',
    line: 'Cries at adverts, then turns it into art.',
    wheelIndex: 11,
  },
  {
    name: 'Aries',
    symbol: '♈',
    line: 'Walks fast, decides faster, apologises never.',
    wheelIndex: 0,
  },
  {
    name: 'Taurus',
    symbol: '♉',
    line: 'Will not be rushed. Especially not at snack time.',
    wheelIndex: 1,
  },
  {
    name: 'Gemini',
    symbol: '♊',
    line: 'Two opinions, both very loud.',
    wheelIndex: 2,
  },
  {
    name: 'Cancer',
    symbol: '♋',
    line: 'Remembers your birthday before you do.',
    wheelIndex: 3,
  },
  { name: 'Leo', symbol: '♌', line: 'Arrives. The room adjusts.', wheelIndex: 4 },
  {
    name: 'Virgo',
    symbol: '♍',
    line: 'Has a Plan B, a Plan C, and a colour-coded backup.',
    wheelIndex: 5,
  },
  {
    name: 'Libra',
    symbol: '♎',
    line: "Says 'I'm fine with either' and means neither.",
    wheelIndex: 6,
  },
  {
    name: 'Scorpio',
    symbol: '♏',
    line: 'Knows what you did last summer. Forgive? Maybe.',
    wheelIndex: 7,
  },
  {
    name: 'Sagittarius',
    symbol: '♐',
    line: 'Chronically curious, impossibly fun, allergic to sitting still.',
    wheelIndex: 8,
  },
]

function zodiacFor(monthIndex: number, day: number): ZodiacInfo {
  const [cutoffMonth, cutoffDay] = ZODIAC_CUTOFFS[monthIndex]
  const index = day <= cutoffDay ? cutoffMonth : cutoffMonth + 1
  // Dec 22+ wraps back to Capricorn (index 12 -> 0).
  return ZODIAC_SIGNS[index % ZODIAC_SIGNS.length]
}

/* -------------------------------------------------------------------------- */
/*  Numerology                                                                */
/* -------------------------------------------------------------------------- */

const NUMEROLOGY_PROFILES: Record<number, { title: string; line: string }> = {
  1: { title: 'The Starter', line: 'Sees a blank page and gets excited. Unhinged behaviour.' },
  2: { title: 'The Diplomat', line: 'Can settle a group-chat war with one meme.' },
  3: { title: 'The Sparkler', line: 'Loud laugh, louder ideas. Quiet for exactly four minutes.' },
  4: { title: 'The Anchor', line: 'Keeps the group project alive. Twice.' },
  5: { title: 'The Plot Twist', line: 'Allergic to routine. Will move cities for a better meal.' },
  6: { title: 'The Caretaker', line: 'Feeds everyone, remembers everything, sleeps late.' },
  7: { title: 'The Cosy Overthinker', line: 'Has read the manual. Also has three theories about it.' },
  8: { title: 'The Big Boss', line: "Makes plans, makes moves, makes it everyone's problem." },
  9: { title: 'The Old Soul', line: 'Gives great advice and never takes it.' },
  11: { title: 'The Frequency', line: "Tuned to a station nobody else can hear. It's fire." },
  22: { title: 'The Architect', line: 'Builds castles in the sky, then actually ships them.' },
  33: { title: "The Group's Group Chat", line: 'Emotional support on legs. Tip generously.' },
}

function numerologyFor(name: string, seedKey: string): NumerologyInfo {
  const letters = name.toLowerCase().replace(/[^a-z]/g, '')
  let sum = 0
  for (const ch of letters) sum += ch.charCodeAt(0) - 96

  let number: number
  if (sum === 0) {
    // Name with no Latin letters (emoji, non-Latin script, etc). Still give a number.
    number = 1 + Math.floor(unit(`${seedKey}|numerology`) * 9)
  } else {
    number = sum
    while (number > 9 && number !== 11 && number !== 22 && number !== 33) {
      number = String(number)
        .split('')
        .reduce((acc, digit) => acc + Number(digit), 0)
    }
  }

  const profile = NUMEROLOGY_PROFILES[number] ?? NUMEROLOGY_PROFILES[1]
  return { number, sum: sum === 0 ? number : sum, title: profile.title, line: profile.line }
}

/* -------------------------------------------------------------------------- */
/*  Moon phase                                                                */
/* -------------------------------------------------------------------------- */

const SYNODIC_MONTH = 29.530588853
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)

const MOON_PHASES: { name: string; line: string }[] = [
  { name: 'New Moon', line: 'Main character energy is loading. Give it a minute.' },
  { name: 'Waxing Crescent', line: 'Quietly plotting something great. Sus.' },
  { name: 'First Quarter', line: 'Halfway to the plot twist. Keep watching.' },
  { name: 'Waxing Gibbous', line: 'Almost famous. Stay ready.' },
  { name: 'Full Moon', line: "Peak chaos, peak charm. Everyone's watching." },
  { name: 'Waning Gibbous', line: 'Still glowing, just keeping it low-key.' },
  { name: 'Last Quarter', line: 'Letting go of drama, keeping the snacks.' },
  { name: 'Waning Crescent', line: 'Recharging for the next big entrance.' },
]

function moonFor(date: Date): MoonInfo {
  const days = (date.getTime() - KNOWN_NEW_MOON) / 86400000
  let age = days % SYNODIC_MONTH
  if (age < 0) age += SYNODIC_MONTH
  const fraction = age / SYNODIC_MONTH
  const index = Math.floor(fraction * 8 + 0.5) % 8
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * fraction)) / 2) * 100)
  const phase = MOON_PHASES[index]
  return {
    phase: phase.name,
    illumination,
    fraction,
    waxing: fraction < 0.5,
    line: phase.line,
  }
}

/* -------------------------------------------------------------------------- */
/*  Confidence                                                                */
/* -------------------------------------------------------------------------- */

const CONFIDENCE_LABELS: { min: number; label: string }[] = [
  { min: 93, label: 'Suspiciously specific' },
  { min: 87, label: 'Astronomically sure' },
  { min: 81, label: 'Cosmically confident' },
  { min: 0, label: 'Vibes say yes' },
]

/* -------------------------------------------------------------------------- */
/*  Main prediction                                                           */
/* -------------------------------------------------------------------------- */

export function predictBirthday(rawName: string, monthIndex: number, salt: number): Prediction {
  const name = rawName.trim().replace(/\s+/g, ' ')
  const key = `${name.toLowerCase()}|${monthIndex}|${salt}`

  const now = new Date()
  const daysInMonth = new Date(now.getFullYear(), monthIndex + 1, 0).getDate()
  const day = 1 + Math.floor(unit(`${key}|day`) * daysInMonth)

  // Next upcoming occurrence of this month/day (handles Feb 29 in non-leap years).
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let year = now.getFullYear()
  let date = new Date(year, monthIndex, day)
  if (date < startOfToday) {
    year += 1
    date = new Date(year, monthIndex, day)
  }
  let guard = 0
  while (date.getMonth() !== monthIndex && guard < 8) {
    year += 1
    date = new Date(year, monthIndex, day)
    guard += 1
  }

  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const confidence = 76 + Math.floor(unit(`${key}|confidence`) * 22)
  const confidenceLabel =
    CONFIDENCE_LABELS.find((entry) => confidence >= entry.min)?.label ?? 'Vibes say yes'

  return {
    name,
    monthIndex,
    monthName: MONTHS[monthIndex].name,
    day,
    year,
    weekday,
    zodiac: zodiacFor(monthIndex, day),
    numerology: numerologyFor(name, key),
    moon: moonFor(date),
    confidence,
    confidenceLabel,
  }
}
