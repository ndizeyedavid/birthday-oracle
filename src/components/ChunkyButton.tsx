import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

interface ChunkyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  iconLeft?: ReactNode
  iconRight?: ReactNode
}

const BASE =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[14px] px-4 py-2.5 text-base font-extrabold leading-none tracking-[-0.01em] transition-[transform,box-shadow,background-color] duration-100 focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-ink sm:px-5'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-leaf text-white shadow-[0_5px_0_0_#0B4A2C] hover:bg-[#1C8F58] active:translate-y-[5px] active:shadow-none disabled:translate-y-[5px] disabled:bg-leaf disabled:opacity-45 disabled:shadow-none disabled:hover:bg-leaf',
  secondary:
    'bg-tan text-ink shadow-[0_5px_0_0_#D3BB98] hover:bg-[#F8EBD9] active:translate-y-[5px] active:shadow-none',
  ghost:
    'bg-transparent px-3 text-ink/75 hover:bg-ink/10 hover:text-ink active:translate-y-[1px]',
}

export default function ChunkyButton({
  variant = 'primary',
  iconLeft,
  iconRight,
  className = '',
  type = 'button',
  children,
  ...rest
}: ChunkyButtonProps) {
  return (
    <button type={type} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...rest}>
      {iconLeft ? (
        <span className="shrink-0" aria-hidden="true">
          {iconLeft}
        </span>
      ) : null}
      {children}
      {iconRight ? (
        <span className="shrink-0" aria-hidden="true">
          {iconRight}
        </span>
      ) : null}
    </button>
  )
}
