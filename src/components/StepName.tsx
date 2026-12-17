import { useId, useState, type FormEvent } from 'react'
import { LuArrowRight } from 'react-icons/lu'
import ChunkyButton from './ChunkyButton'
import type { SoundName } from '../lib/sound'

interface StepNameProps {
  initialName: string
  onSubmit: (name: string) => void
  onSound: (sound: SoundName) => void
}

export default function StepName({ initialName, onSubmit, onSound }: StepNameProps) {
  const [value, setValue] = useState(initialName)
  const [error, setError] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const inputId = useId()
  const errorId = useId()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = value.trim().replace(/\s+/g, ' ')
    if (!trimmed) {
      setError(true)
      setShakeKey((key) => key + 1)
      onSound('error')
      return
    }
    onSound('next')
    onSubmit(trimmed)
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="font-display text-[1.9rem] leading-[1.05] tracking-[-0.01em] sm:text-[2.15rem]">
        Who are we guessing?
      </h1>
      <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink/75 sm:text-base">
        Type a name. Nicknames count.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <label
          htmlFor={inputId}
          className="block font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-ink/75"
        >
          Their name
        </label>
        <div key={shakeKey} className={error ? 'animate-shake' : undefined}>
          <input
            id={inputId}
            name="subject-name"
            type="text"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              if (error) setError(false)
            }}
            placeholder="e.g. Jolly"
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            maxLength={40}
            autoFocus
            aria-invalid={error}
            aria-describedby={error ? errorId : undefined}
            className="mt-1.5 w-full rounded-[14px] border-[2.5px] border-ink bg-cream px-4 py-3 text-lg font-bold text-ink outline-none transition-shadow duration-150 placeholder:font-semibold placeholder:text-ink/35 focus:shadow-[0_4px_0_0_#177A4A]"
          />
        </div>
        <div className="mt-1.5 min-h-5" aria-live="polite">
          {error ? (
            <p id={errorId} className="text-sm font-bold text-[#B3321F]">
              A name first! Even the cosmos needs a hint.
            </p>
          ) : null}
        </div>

        <div className="mt-1 flex justify-end">
          <ChunkyButton type="submit" variant="primary" iconRight={<LuArrowRight size={19} strokeWidth={2.75} />}>
            Next
          </ChunkyButton>
        </div>
      </form>
    </div>
  )
}
