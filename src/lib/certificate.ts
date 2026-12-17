import type { Prediction } from './predictor'
import { themeForMonth } from './predictor'

const W = 1200
const H = 900
const SCALE = 2

const INK = '#2A1608'
const PAPER = '#FFF6E8'
const CREAM = '#FFFDF8'
const TANGERINE = '#FF8A1E'
const TANGERINE_DEEP = '#F2710C'
const TANGERINE_LIGHT = '#FF9D42'
const SUNBEAM = '#FFD24A'
const LEAF = '#177A4A'
const CORAL = '#E8503A'
const TAN = '#EAD8BD'

type Family = 'display' | 'body' | 'mono'

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function rrTop(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath()
  ctx.moveTo(x, y + h)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h)
  ctx.closePath()
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string): void {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
}

function ring(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  stroke: string,
  width: number,
): void {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.lineWidth = width
  ctx.strokeStyle = stroke
  ctx.stroke()
}

function spacing(ctx: CanvasRenderingContext2D, value: string): void {
  try {
    ;(ctx as unknown as { letterSpacing: string }).letterSpacing = value
  } catch {
    // Older canvas implementations ignore letterSpacing.
  }
}

function setFont(ctx: CanvasRenderingContext2D, size: number, family: Family, weight = 400): void {
  const stack =
    family === 'display'
      ? 'Caprasimo, Georgia, serif'
      : family === 'mono'
        ? '"Space Mono", monospace'
        : '"Figtree Variable", "Figtree", sans-serif'
  ctx.font = `${weight} ${size}px ${stack}`
}

function fitSize(
  ctx: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  family: Family,
  weight = 400,
): number {
  let size = startSize
  setFont(ctx, size, family, weight)
  while (ctx.measureText(value).width > maxWidth && size > minSize) {
    size -= 2
    setFont(ctx, size, family, weight)
  }
  return size
}

function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  options: {
    size: number
    family: Family
    weight?: number
    color?: string
    align?: CanvasTextAlign
    spacing?: string
  },
): void {
  ctx.save()
  setFont(ctx, options.size, options.family, options.weight ?? 400)
  ctx.fillStyle = options.color ?? INK
  ctx.textAlign = options.align ?? 'center'
  ctx.textBaseline = 'alphabetic'
  if (options.spacing) spacing(ctx, options.spacing)
  ctx.fillText(value, x, y)
  ctx.restore()
}

/* -------------------------------------------------------------------------- */
/*  Cal                                                                       */
/* -------------------------------------------------------------------------- */

function drawCal(ctx: CanvasRenderingContext2D, cx: number, topY: number, s: number): void {
  ctx.save()
  ctx.translate(cx - 90 * s, topY - 34 * s)
  ctx.scale(s, s)

  // Arms
  ctx.strokeStyle = INK
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(42, 110)
  ctx.quadraticCurveTo(28, 118, 22, 132)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(138, 110)
  ctx.quadraticCurveTo(152, 118, 158, 132)
  ctx.stroke()
  ;[
    [20, 136],
    [160, 136],
  ].forEach(([x, y]) => {
    circle(ctx, x, y, 8, SUNBEAM)
    ctx.lineWidth = 4
    ctx.strokeStyle = INK
    ctx.beginPath()
    ctx.arc(x, y, 8, 0, Math.PI * 2)
    ctx.stroke()
  })

  // Binder rings
  ;[
    [58, 16],
    [110, 16],
  ].forEach(([x, y]) => {
    rr(ctx, x, y, 12, 30, 6)
    ctx.fillStyle = LEAF
    ctx.fill()
    ctx.lineWidth = 4.5
    ctx.strokeStyle = INK
    ctx.stroke()
  })

  // Body
  rr(ctx, 38, 34, 104, 112, 20)
  ctx.fillStyle = SUNBEAM
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = INK
  ctx.lineJoin = 'round'
  ctx.stroke()

  // Cheeks
  ctx.globalAlpha = 0.55
  circle(ctx, 57, 104, 7, CORAL)
  circle(ctx, 123, 104, 7, CORAL)
  ctx.globalAlpha = 1

  // Brows
  ctx.strokeStyle = INK
  ctx.lineWidth = 4.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(63, 74)
  ctx.quadraticCurveTo(72, 69, 81, 73)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(99, 73)
  ctx.quadraticCurveTo(108, 69, 117, 74)
  ctx.stroke()

  // Eyes
  rr(ctx, 66, 81, 12, 18, 6)
  ctx.fillStyle = INK
  ctx.fill()
  rr(ctx, 102, 81, 12, 18, 6)
  ctx.fill()

  // Smile
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.strokeStyle = INK
  ctx.beginPath()
  ctx.moveTo(79, 110)
  ctx.quadraticCurveTo(90, 120, 101, 110)
  ctx.stroke()

  ctx.restore()
}

/* -------------------------------------------------------------------------- */
/*  Art tiles                                                                 */
/* -------------------------------------------------------------------------- */

/** SVG-style path for the moon's lit region, drawn around (0, 0). */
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

function drawMedallion(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  circle(ctx, cx + 6, cy + 6, r, INK)
  circle(ctx, cx, cy, r, CREAM)
  ring(ctx, cx, cy, r, INK, 5)
}

function drawZodiacTile(ctx: CanvasRenderingContext2D, cx: number, cy: number, prediction: Prediction): void {
  const radius = 36
  drawMedallion(ctx, cx, cy, 58)

  ring(ctx, cx, cy, radius, INK, 3.5)

  ctx.save()
  ctx.strokeStyle = INK
  ctx.globalAlpha = 0.35
  ctx.lineWidth = 2.6
  ctx.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const angle = ((-90 + i * 30) * Math.PI) / 180
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(angle) * 29, cy + Math.sin(angle) * 29)
    ctx.lineTo(cx + Math.cos(angle) * 33, cy + Math.sin(angle) * 33)
    ctx.stroke()
  }
  ctx.restore()

  const activeAngle = ((-90 + prediction.zodiac.wheelIndex * 30) * Math.PI) / 180
  const dotX = cx + Math.cos(activeAngle) * 30
  const dotY = cy + Math.sin(activeAngle) * 30
  circle(ctx, dotX, dotY, 6.8, SUNBEAM)
  ring(ctx, dotX, dotY, 6.8, INK, 2.5)

  ctx.save()
  ctx.font = '700 34px "Segoe UI Symbol", "Figtree Variable", sans-serif'
  ctx.fillStyle = INK
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(prediction.zodiac.symbol, cx, cy + 2)
  ctx.restore()
}

function drawNumerologyTile(ctx: CanvasRenderingContext2D, cx: number, cy: number, prediction: Prediction): void {
  drawMedallion(ctx, cx, cy, 58)

  circle(ctx, cx, cy, 37, SUNBEAM)
  ring(ctx, cx, cy, 37, INK, 4)

  const value = String(prediction.numerology.number)
  const size = fitSize(ctx, value, 58, 54, 26, 'display')
  text(ctx, value, cx, cy + size * 0.34, { size, family: 'display', color: INK })
}

function drawMoonTile(ctx: CanvasRenderingContext2D, cx: number, cy: number, prediction: Prediction): void {
  drawMedallion(ctx, cx, cy, 58)

  ctx.save()
  ctx.strokeStyle = INK
  ctx.globalAlpha = 0.25
  ctx.lineWidth = 2.5
  ctx.setLineDash([2, 7])
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy, 43, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  circle(ctx, cx, cy, 31, INK)

  const moon = new Path2D(moonLitPath(prediction.moon.fraction, 31))
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = SUNBEAM
  ctx.fill(moon)
  ctx.restore()
}

function drawConfidenceTile(ctx: CanvasRenderingContext2D, cx: number, cy: number, prediction: Prediction): void {
  drawMedallion(ctx, cx, cy, 58)

  const gaugeX = cx
  const gaugeY = cy + 18
  const radius = 33

  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineWidth = 12
  ctx.strokeStyle = TAN
  ctx.beginPath()
  ctx.arc(gaugeX, gaugeY, radius, Math.PI, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = LEAF
  ctx.beginPath()
  ctx.arc(gaugeX, gaugeY, radius, Math.PI, Math.PI + Math.PI * (prediction.confidence / 100))
  ctx.stroke()
  ctx.restore()

  const value = `${prediction.confidence}%`
  const size = fitSize(ctx, value, 54, 27, 18, 'display')
  text(ctx, value, cx, cy + 14, { size, family: 'display', color: INK })
}

function drawMedallionLabel(ctx: CanvasRenderingContext2D, label: string, x: number, y: number): void {
  text(ctx, label, x, y, {
    size: 12.5,
    family: 'mono',
    weight: 700,
    color: 'rgba(42, 22, 8, 0.6)',
    spacing: '2.4px',
  })
}

/* -------------------------------------------------------------------------- */
/*  Background                                                                */
/* -------------------------------------------------------------------------- */

function drawBackground(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = TANGERINE
  ctx.fillRect(0, 0, W, H)

  // Dotted texture
  ctx.fillStyle = 'rgba(42, 22, 8, 0.13)'
  for (let y = 12; y < H; y += 30) {
    for (let x = 14; x < W; x += 30) {
      ctx.beginPath()
      ctx.arc(x, y, 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Flat blobs
  circle(ctx, -20, 20, 300, TANGERINE_DEEP)
  circle(ctx, 1230, 640, 290, TANGERINE_DEEP)
  circle(ctx, 90, 930, 250, TANGERINE_LIGHT)
  circle(ctx, 1130, -30, 190, TANGERINE_LIGHT)

  // Corner squiggle
  ctx.strokeStyle = LEAF
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(140, 24)
  ctx.quadraticCurveTo(156, 6, 172, 24)
  ctx.quadraticCurveTo(188, 42, 204, 24)
  ctx.quadraticCurveTo(220, 6, 236, 24)
  ctx.stroke()

  // Plus signs
  ctx.strokeStyle = SUNBEAM
  ctx.lineWidth = 6
  ;[
    [1052, 22],
    [262, 880],
  ].forEach(([x, y]) => {
    ctx.beginPath()
    ctx.moveTo(x - 10, y)
    ctx.lineTo(x + 10, y)
    ctx.moveTo(x, y - 10)
    ctx.lineTo(x, y + 10)
    ctx.stroke()
  })

  // Dashed ring peeking in the top-right strip
  ctx.save()
  ctx.strokeStyle = PAPER
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.setLineDash([2, 13])
  ctx.beginPath()
  ctx.arc(1140, 20, 44, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  // Confetti pieces
  const colors = [SUNBEAM, PAPER, LEAF, INK, CORAL]
  const pieces: [number, number, number, number][] = [
    [180, 878, 14, -0.4],
    [880, 880, 16, 0.5],
    [1010, 866, 12, -0.2],
    [480, 22, 14, 0.3],
    [720, 852, 12, 0.8],
  ]
  pieces.forEach(([x, y, size, rot], index) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.fillStyle = colors[index % colors.length]
    ctx.fillRect(-size / 2, -size / 4, size, size / 2)
    ctx.restore()
  })
}

function drawCardDoodles(ctx: CanvasRenderingContext2D): void {
  // Little squiggle, top-left corner of the card
  ctx.save()
  ctx.strokeStyle = 'rgba(42, 22, 8, 0.28)'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(142, 122)
  ctx.quadraticCurveTo(152, 108, 162, 122)
  ctx.quadraticCurveTo(172, 136, 182, 122)
  ctx.stroke()
  ctx.restore()

  // Donut + dots, bottom-left corner of the card
  ring(ctx, 168, 800, 13, CORAL, 6)
  circle(ctx, 206, 786, 5, SUNBEAM)
  circle(ctx, 198, 824, 4, LEAF)
  ctx.save()
  ctx.globalAlpha = 0.3
  circle(ctx, 144, 772, 4, INK)
  ctx.restore()
}

async function ensureFonts(): Promise<void> {
  try {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await Promise.all([
        document.fonts.load('400 64px Caprasimo'),
        document.fonts.load('600 24px "Figtree Variable"'),
        document.fonts.load('700 24px "Figtree Variable"'),
        document.fonts.load('800 24px "Figtree Variable"'),
        document.fonts.load('400 20px "Space Mono"'),
        document.fonts.load('700 20px "Space Mono"'),
      ])
      await document.fonts.ready
    }
  } catch {
    // Fall back to system fonts if loading fails.
  }
}

/* -------------------------------------------------------------------------- */
/*  Certificate                                                               */
/* -------------------------------------------------------------------------- */

export async function generateCertificateImage(prediction: Prediction): Promise<string> {
  await ensureFonts()

  const canvas = document.createElement('canvas')
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not supported in this browser')
  ctx.scale(SCALE, SCALE)

  drawBackground(ctx)

  // Card with hard offset shadow
  rr(ctx, 104, 64, 1020, 800, 44)
  ctx.fillStyle = INK
  ctx.fill()
  rr(ctx, 90, 50, 1020, 800, 44)
  ctx.fillStyle = PAPER
  ctx.fill()
  ctx.lineWidth = 7
  ctx.strokeStyle = INK
  ctx.stroke()

  drawCardDoodles(ctx)

  // Cal peeks over the top-right corner
  drawCal(ctx, 984, 20, 0.86)

  // Brand line
  text(ctx, 'BIRTHDAY ORACLE · DEFINITELY SCIENCE™', 600, 114, {
    size: 16.5,
    family: 'mono',
    weight: 700,
    color: 'rgba(42, 22, 8, 0.64)',
    spacing: '3.5px',
  })

  // Name dominates the top half
  const nameSize = fitSize(ctx, prediction.name, 730, 82, 36, 'display')
  text(ctx, prediction.name, 600, 222, { size: nameSize, family: 'display', color: INK })

  // Caption with decorative lines
  const caption = 'OFFICIAL BIRTHDAY FORECAST'
  text(ctx, caption, 600, 268, {
    size: 13.5,
    family: 'mono',
    weight: 700,
    color: 'rgba(42, 22, 8, 0.58)',
    spacing: '4px',
  })
  ctx.save()
  ctx.strokeStyle = 'rgba(42, 22, 8, 0.28)'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(336, 263)
  ctx.lineTo(398, 263)
  ctx.moveTo(802, 263)
  ctx.lineTo(864, 263)
  ctx.stroke()
  ctx.restore()
  circle(ctx, 322, 263, 5.5, CORAL)
  circle(ctx, 878, 263, 5.5, LEAF)

  // Big calendar page
  const theme = themeForMonth(prediction.monthIndex)
  const px = 450
  const py = 296
  const pw = 300
  const ph = 244

  rr(ctx, px + 8, py + 8, pw, ph, 26)
  ctx.fillStyle = INK
  ctx.fill()

  rr(ctx, px, py, pw, ph, 26)
  ctx.fillStyle = CREAM
  ctx.fill()

  ctx.save()
  rr(ctx, px, py, pw, ph, 26)
  ctx.clip()
  rrTop(ctx, px, py, pw, 58, 26)
  ctx.fillStyle = theme.accent
  ctx.fill()
  ctx.restore()

  rr(ctx, px, py, pw, ph, 26)
  ctx.lineWidth = 6.5
  ctx.strokeStyle = INK
  ctx.stroke()

  // Binder rings
  ;[px + 84, px + pw - 84].forEach((x) => {
    rr(ctx, x - 7, py - 17, 14, 32, 7)
    ctx.fillStyle = LEAF
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = INK
    ctx.stroke()
  })

  // Month band text with tiny dots either side
  text(ctx, prediction.monthName.toUpperCase(), 600, py + 40, {
    size: 23,
    family: 'mono',
    weight: 700,
    color: theme.accentText,
    spacing: '5.5px',
  })
  circle(ctx, px + 42, py + 31, 4, theme.accentText)
  circle(ctx, px + pw - 42, py + 31, 4, theme.accentText)

  // Giant day number
  const dayText = String(prediction.day)
  const daySize = fitSize(ctx, dayText, 244, 124, 60, 'display')
  text(ctx, dayText, 600, py + 184, { size: daySize, family: 'display', color: INK })

  // Weekday only, no year
  text(ctx, prediction.weekday.toUpperCase(), 600, py + 220, {
    size: 15,
    family: 'mono',
    weight: 700,
    color: 'rgba(42, 22, 8, 0.66)',
    spacing: '2.6px',
  })

  // Four illustrated medallions instead of text chips
  const tileY = 628
  const tileXs = [264, 488, 712, 936]
  drawZodiacTile(ctx, tileXs[0], tileY, prediction)
  drawNumerologyTile(ctx, tileXs[1], tileY, prediction)
  drawMoonTile(ctx, tileXs[2], tileY, prediction)
  drawConfidenceTile(ctx, tileXs[3], tileY, prediction)

  drawMedallionLabel(ctx, 'ZODIAC', tileXs[0], tileY + 84)
  drawMedallionLabel(ctx, 'NUMEROLOGY', tileXs[1], tileY + 84)
  drawMedallionLabel(ctx, 'MOON', tileXs[2], tileY + 84)
  drawMedallionLabel(ctx, 'CONFIDENCE', tileXs[3], tileY + 84)

  // Rubber stamp
  ctx.save()
  ctx.translate(980, 774)
  ctx.rotate(-0.16)
  rr(ctx, -103, -31, 206, 62, 13)
  ctx.fillStyle = 'rgba(23, 122, 74, 0.08)'
  ctx.fill()
  ctx.lineWidth = 4.5
  ctx.strokeStyle = LEAF
  ctx.stroke()
  rr(ctx, -95, -23, 190, 46, 8)
  ctx.lineWidth = 1.8
  ctx.strokeStyle = 'rgba(23, 122, 74, 0.7)'
  ctx.stroke()
  text(ctx, 'ORACLE VERIFIED', 0, -1, {
    size: 17,
    family: 'mono',
    weight: 700,
    color: LEAF,
    spacing: '1.4px',
  })
  text(ctx, 'DEFINITELY SCIENCE™', 0, 15, {
    size: 9,
    family: 'mono',
    weight: 700,
    color: 'rgba(23, 122, 74, 0.85)',
    spacing: '1.6px',
  })
  ctx.restore()

  // Tiny footer quip
  text(ctx, 'Side effects may include cake.', 600, 824, {
    size: 17,
    family: 'body',
    weight: 600,
    color: 'rgba(42, 22, 8, 0.55)',
  })

  return canvas.toDataURL('image/png')
}
