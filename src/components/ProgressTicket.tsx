import { LuCheck } from 'react-icons/lu'

const STEPS = ['Name', 'Month', 'Forecast'] as const

interface ProgressTicketProps {
  /** 0 = name, 1 = month, 2 = forecast in progress, 3 = all done */
  current: number
}

export default function ProgressTicket({ current }: ProgressTicketProps) {
  return (
    <ol className="mb-3 flex items-center gap-1.5 sm:gap-2" aria-label="Progress">
      {STEPS.map((label, index) => {
        const state = index < current ? 'done' : index === current ? 'active' : 'todo'
        return (
          <li
            key={label}
            className={`flex items-center gap-1.5 sm:gap-2 ${index === STEPS.length - 1 ? '' : 'flex-1'}`}
            aria-current={state === 'active' ? 'step' : undefined}
          >
            <span
              className={`inline-flex items-center gap-1 rounded-full border-2 px-2 py-1 font-mono text-[10px] font-bold uppercase leading-none tracking-[0.12em] whitespace-nowrap sm:px-2.5 sm:text-[11px] ${
                state === 'done'
                  ? 'border-ink bg-leaf text-paper'
                  : state === 'active'
                    ? 'border-ink bg-ink text-paper'
                    : 'border-dashed border-ink/35 text-ink/55'
              }`}
            >
              {state === 'done' ? (
                <LuCheck size={11} strokeWidth={3.5} aria-hidden="true" />
              ) : (
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              )}
              {label}
              {state === 'done' ? <span className="sr-only">(done)</span> : null}
            </span>
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden="true"
                className={`h-0 min-w-2 flex-1 border-t-2 ${
                  state === 'done' ? 'border-solid border-leaf' : 'border-dashed border-ink/25'
                }`}
              />
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
