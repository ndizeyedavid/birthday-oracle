import { useState } from 'react'
import { LuArrowLeft, LuCalendarDays, LuCheck } from 'react-icons/lu'
import ChunkyButton from './ChunkyButton'
import { MONTHS } from '../lib/predictor'
import type { SoundName } from '../lib/sound'

interface StepMonthProps {
  name: string
  onBack: () => void
  onConfirm: (monthIndex: number) => void
  onSound: (sound: SoundName) => void
}

export default function StepMonth({ name, onBack, onConfirm, onSound }: StepMonthProps) {
  const [selected, setSelected] = useState<number | null>(null)

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="font-display text-[1.9rem] leading-[1.05] tracking-[-0.01em] sm:text-[2.15rem]">
        When was {name} born?
      </h1>
      <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink/75 sm:text-base">
        Pick the month. We&apos;ll handle the detective work.
      </p>

      <div className="mt-3.5 grid grid-cols-3 gap-2" role="group" aria-label="Birth month">
        {MONTHS.map((month) => {
          const isSelected = selected === month.index
          return (
            <button
              key={month.name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setSelected(month.index)
                onSound('select')
              }}
              className={`relative rounded-[12px] border-2 px-2 pb-2 pt-1.5 text-center text-sm font-bold leading-none transition-[transform,background-color,border-color,box-shadow] duration-100 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-base ${
                isSelected
                  ? 'border-ink bg-sunbeam shadow-[0_3px_0_0_#D49E1A] active:translate-y-[3px] active:shadow-none'
                  : 'border-ink/15 bg-cream shadow-[0_3px_0_0_#DFCDB2] hover:border-ink/50 hover:bg-white active:translate-y-[3px] active:shadow-none'
              }`}
            >
              <span
                className={`mb-0.5 block font-mono text-[9px] font-bold leading-none ${
                  isSelected ? 'text-ink/70' : 'text-ink/45'
                }`}
                aria-hidden="true"
              >
                {String(month.index + 1).padStart(2, '0')}
              </span>
              {month.name}
              {isSelected ? (
                <span
                  className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-ink text-paper"
                  aria-hidden="true"
                >
                  <LuCheck size={10} strokeWidth={3.5} />
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <ChunkyButton
          variant="ghost"
          onClick={() => {
            onSound('back')
            onBack()
          }}
          iconLeft={<LuArrowLeft size={18} strokeWidth={2.75} />}
        >
          Back
        </ChunkyButton>
        <ChunkyButton
          variant="primary"
          disabled={selected === null}
          onClick={() => {
            if (selected === null) return
            onSound('next')
            onConfirm(selected)
          }}
          iconRight={<LuCalendarDays size={18} strokeWidth={2.5} />}
        >
          Predict the date
        </ChunkyButton>
      </div>
    </div>
  )
}
