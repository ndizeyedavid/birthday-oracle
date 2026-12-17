<p align="center">
  <img src="docs/banner.svg" alt="Birthday Oracle: Cal the calendar mascot peeking over the Guess-o-Matic machine" width="100%" />
</p>

<p align="center">
  <a href="https://ndizeyedavid.github.io/birthday-oracle/"><img src="docs/badge-live.svg" alt="Live demo" /></a>
  <img src="docs/badge-science.svg" alt="Definitely science" />
  <img src="docs/badge-react.svg" alt="React + Vite + TypeScript" />
  <img src="docs/badge-gsap.svg" alt="Animated with GSAP" />
  <img src="docs/badge-cal.svg" alt="Cal approved" />
</p>

<p align="center">
  <strong>Enter a name. Pick a month. Let the machine guess.</strong><br />
  A playful, over-engineered birthday <em>date</em> predictor with a calendar mascot who takes his job way too seriously.
</p>

<p align="center">
  <a href="https://ndizeyedavid.github.io/birthday-oracle/"><strong>Try it live at ndizeyedavid.github.io/birthday-oracle</strong></a>
</p>

---

## What is this?

Birthday Oracle turns the very serious question of "when is their birthday?" into a tiny arcade machine.

You give it a name and a birth month. The **Guess-o-Matic** spins its gears, rolls its number reel, and confidently announces a date. Then it backs up that guess with diagrams: a zodiac wheel, a numerology number, the real moon phase for that date, and a confidence gauge that is 100% definitely scientific.

Spoiler: it is a deterministic guess, not magic. Great for laughs. Terrible for legal documents.

## How it works

<p align="center">
  <img src="docs/flow.svg" alt="Four steps: enter a name, pick a month, the Guess-o-Matic spins, the forecast is revealed" width="100%" />
</p>

1. **Name.** Type a name. Nicknames count.
2. **Month.** Pick from 12 chunky chips. Each month has its own little theme.
3. **The Guess-o-Matic.** Gears turn, the gauge sweeps, steam puffs, and the number reel slows down to land on your predicted day.
4. **Reveal.** Confetti, a flipping calendar page, four animated diagrams, a chiptune "Happy Birthday", and a certificate you can download.

**Guess again** re-rolls the guess with a new salt. The first result per name + month never changes, because the cosmos is consistent (and so is `cyrb53`).

### The evidence wall

| Diagram | What it shows | Is it real? |
| --- | --- | --- |
| **Zodiac wheel** | 12 ticks, one highlighted tick, and the sign glyph in the middle | Real date ranges, questionable personality reviews |
| **Numerology** | Letter tiles pop in, the sum counts up, then snaps to a single number | Real arithmetic, zero scientific meaning |
| **Moon** | The lit portion of the moon for the predicted date | Actually calculated from the lunar cycle |
| **Confidence gauge** | 76% to 97% with labels like "Suspiciously specific" | 100% made up |

### The certificate

Every forecast can become an **Official Birthday Forecast**: a 2400 x 1800 PNG drawn on a canvas in the browser. Big name, big calendar page (no year, nobody was born six minutes ago), four illustrated medallions for the evidence, Cal peeking over the corner, confetti, and a very official rubber stamp. Preview it, download it, or share it where the Web Share API is available.

## Meet Cal

<p align="center">
  <img src="docs/cal.svg" alt="Cal the calendar mascot, wearing a crown and asking to be poked" width="170" />
</p>

Cal is the calendar with opinions. He blinks when idle, tilts his head while you pick a month, thinks hard while the machine runs, and throws his little hands up when the forecast lands. He also reacts to every single poke.

| Poke | Reaction | What he says |
| --- | --- | --- |
| 1 | Squish | "Oof! Personal space, pal." |
| 2 | Spin | "Wheee! Again, again!" |
| 3 | Dizzy | "Too many birthdays. Room spinning." |
| 4 | Tongue | "Bleh. I know nothing. Probably." |
| 5 | Shy | "Stop it, my pages are going red." |
| 10th | **Royal unlock** | "Bow before Cal, Keeper of Birthdays." |

Poke him 10 times and the crown drops in with a confetti pop. It stays on forever (localStorage remembers), and the royal reaction joins the rotation. Poke count is saved too, so you can close the tab and come back to finish the job.

## Month themes

The Guess-o-Matic stage, its corner doodles, and the calendar page band restyle for every birth month.

| Month | Motif | Month | Motif |
| --- | --- | --- | --- |
| January | Snow | July | Watermelon slice |
| February | Hearts | August | Ice cream |
| March | Sprout | September | Pencil |
| April | Rain | October | Pumpkin |
| May | Flower | November | Leaf |
| June | Sun | December | Gifts |

## The Guess-o-Matic

The loading screen is a tiny flat-illustrated machine built in SVG and driven by one GSAP timeline:

- Two meshing gears, one spinning in each direction
- A crank that makes 720 degrees of pure effort
- A **MOJO** pressure gauge whose needle tracks progress
- Steam puffs floating out of the chimney
- A number reel that spins fast, slows down, and lands exactly on the predicted day
- Status lines: "Warming up the gears…", "Shaking the number jar…", "Measuring moon vibes…", "Asking the zodiac politely…", "Sealing the envelope…"

It runs for about 3.9 seconds. With `prefers-reduced-motion: reduce` it quietly shows the final state instead.

## Tech stack

| Piece | Tool |
| --- | --- |
| Framework | React 19 + TypeScript on Vite |
| Styling | Tailwind CSS v4 plus a little custom CSS for blobs, doodles, and keyframes |
| Motion | GSAP for Cal, the calendar flip, the machine, and the diagrams |
| Confetti | canvas-confetti |
| Icons | react-icons (Lucide set) |
| Fonts | Fontsource: Caprasimo, Figtree, Space Mono |
| Sound | Web Audio API, synthesized on the spot (no audio files) |
| Certificate | Canvas 2D, drawn in the browser |
| Memory | localStorage for the mute preference, poke count, and crown |
| Backend | None. Zero. The machine is self-contained. |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

No environment variables, no database, no secrets. Just orange.

Pushing to `main` runs `.github/workflows/deploy.yml`, builds the site, and deploys `dist` to **GitHub Pages** at [ndizeyedavid.github.io/birthday-oracle](https://ndizeyedavid.github.io/birthday-oracle/). The build uses a relative base path, so it works from any folder.

## Accessibility and polish

- `prefers-reduced-motion` is respected: short static loading, no confetti, no 3D flip, no spinning, diagrams render their final state, CSS keyframes stop moving.
- Real buttons and inputs with visible focus rings, labelled diagrams, an `aria-live` status line while the machine runs.
- The certificate dialog locks page scroll, focuses the close button, closes on Escape or backdrop click, and portals above everything else.
- The desktop layout fits in a 1338 x 568 viewport without scrolling.
- Mute toggle is persisted, and the birthday jingle follows it.

## Project map

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml       builds and deploys to GitHub Pages on every push
├── docs/                    README art, drawn as SVG
│   ├── banner.svg
│   ├── flow.svg
│   ├── cal.svg
│   └── badge-*.svg
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── BackgroundDecor.tsx    tangerine playground, blobs and doodles
│   │   ├── CalendarPage.tsx       flipping calendar on the reveal
│   │   ├── CertificateModal.tsx   certificate preview, download, share
│   │   ├── ChunkyButton.tsx       Duolingo-style buttons with colored lips
│   │   ├── LoadingLab.tsx         the Guess-o-Matic
│   │   ├── Mascot.tsx             Cal, his moods, pokes, and crown
│   │   ├── MonthMotif.tsx         12 hand-drawn month doodles
│   │   ├── ProgressTicket.tsx     Name, Month, Forecast stamps
│   │   ├── Reveal.tsx             confetti, buttons, layout
│   │   ├── RevealDiagrams.tsx     wheel, numerology, moon, gauge
│   │   ├── StepMonth.tsx          month picker
│   │   └── StepName.tsx           name form
│   ├── lib/
│   │   ├── certificate.ts         canvas certificate renderer
│   │   ├── predictor.ts           hash, zodiac, numerology, moon math
│   │   ├── sound.ts               synthesized sounds and the jingle
│   │   └── usePrefersReducedMotion.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
└── README.md
```

## The fine print

- Every prediction is deterministic: `cyrb53(name.toLowerCase() | month | salt)` picks a valid day for that month. Re-rolls bump the salt until a different day shows up.
- The zodiac dates and numerals are real maths applied to nonsense. The moon phase is genuinely calculated. The confidence meter is vibes.
- "Definitely science™" is not a real accreditation. Please do not cite this in a thesis.
- No calendars were harmed. Side effects may include cake.

## License

Playful [MIT](LICENSE). Fork it, remix it, ship it, show your friend. If the predicted birthday is wrong, blame the moon. Cal's fine print is included at no extra charge.

<p align="center">
  <img src="docs/badge-science.svg" alt="Definitely science" />
</p>
